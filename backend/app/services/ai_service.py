"""AI features: change summaries, tag/category suggestions, Ask the Wiki and writing help.

All article access goes through ``ArticleService`` so the caller's existing permissions apply
(viewers only ever reach published articles).
"""

import re
from html import escape

from sqlalchemy import update
from sqlalchemy.orm import Session

from app.ai import prompts
from app.ai.provider import AIProvider
from app.core.exceptions import AIDisabledException, AIServiceException
from app.core.logging_config import get_logger
from app.database.session import SessionLocal
from app.models.article import Article, ArticleVersion
from app.models.user import User
from app.repositories.article_repository import ArticleFilter
from app.repositories.category_repository import CategoryRepository
from app.repositories.tag_repository import TagRepository
from app.schemas.ai import (
    AnswerOutput,
    AskOut,
    AskSource,
    ChangeSummaryOutput,
    MetadataOutput,
    MetadataSuggestionOut,
    TagSuggestion,
    WriteOut,
    WriteRequest,
    WritingOutput,
)
from app.schemas.category import CategoryBrief
from app.services.article_service import ArticleService
from app.utils.diff import compute_line_diff
from app.utils.text import is_valid_tag, normalize_tag

logger = get_logger(__name__)

# Prompt size limits (characters). Inputs above these are cut with an explicit marker.
MAX_DIFF_CHARS = 30_000
MAX_DRAFT_CHARS = 30_000
MAX_ARTICLE_CHARS = 12_000
MAX_SUGGESTED_TAGS = 6
SUMMARY_MAX_LENGTH = 500

# Ask the Wiki retrieval
MAX_SEARCH_TERMS = 8
RESULTS_PER_TERM = 10
MAX_CONTEXT_ARTICLES = 5
NO_MATCH_ANSWER = "I couldn't find any articles you have access to that cover this question."

_WORD = re.compile(r"[a-z0-9][a-z0-9.+#_-]*")
_STOPWORDS = frozenset(
    """a about after all also am an and any are as at be been before being but by can could did do does
    doing for from get got had has have how i if in into is it its just me my need of on or our should so
    some than that the their them then there these they this those to up us use used using was we were what
    when where which who whom why will with would you your please tell know explain find want""".split()
)


def _clip(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    return text[:limit] + "\n[... truncated ...]"


def extract_search_terms(question: str) -> list[str]:
    """Keywords from a natural-language question, for the existing keyword search."""
    terms: list[str] = []
    for word in _WORD.findall(question.lower()):
        word = word.strip(".-_")
        if len(word) < 2 or word in _STOPWORDS or word in terms:
            continue
        terms.append(word)
    return terms[:MAX_SEARCH_TERMS]


def format_diff_for_prompt(old_title: str, old_content: str, new_title: str, new_content: str) -> str:
    parts: list[str] = []
    if old_title != new_title:
        parts.append(f"Title: {old_title!r} -> {new_title!r}")
    diff = compute_line_diff(old_content, new_content)
    changed = [("+ " if line.type == "added" else "- ") + line.text for line in diff.lines if line.type != "unchanged"]
    if changed:
        parts.append("Content lines removed (-) and added (+):\n" + "\n".join(changed))
    return _clip("\n\n".join(parts) or "No textual change.", MAX_DIFF_CHARS)


class AIService:
    def __init__(self, db: Session, provider: AIProvider | None) -> None:
        self.db = db
        self._provider = provider

    @property
    def provider(self) -> AIProvider:
        if self._provider is None:
            raise AIDisabledException("AI features are disabled on this server.")
        return self._provider

    @property
    def enabled(self) -> bool:
        return self._provider is not None

    # ------------------------------------------------------------ change summaries
    def summarize_change(self, old_title: str, old_content: str, new_title: str, new_content: str) -> str:
        diff = format_diff_for_prompt(old_title, old_content, new_title, new_content)
        result = self.provider.generate(
            system=prompts.CHANGE_SUMMARY_SYSTEM,
            prompt=f"<diff>\n{diff}\n</diff>",
            output=ChangeSummaryOutput,
            effort="low",
            max_tokens=2000,
        )
        summary = " ".join(result.summary.split())
        return summary[:SUMMARY_MAX_LENGTH]

    # ------------------------------------------------------------ tags & category
    def suggest_metadata(self, title: str, content: str) -> MetadataSuggestionOut:
        categories = [category for category, _count in CategoryRepository(self.db).list_with_counts()]
        existing_tags = [tag.name for tag, _count in TagRepository(self.db).list_with_counts(limit=200)]

        prompt = (
            f"Existing categories: {', '.join(c.name for c in categories) or '(none)'}\n"
            f"Existing tags: {', '.join(existing_tags) or '(none)'}\n\n"
            f"<draft>\nTitle: {title.strip() or '(untitled)'}\n\n{_clip(content, MAX_DRAFT_CHARS)}\n</draft>"
        )
        result = self.provider.generate(
            system=prompts.METADATA_SYSTEM, prompt=prompt, output=MetadataOutput, effort="low", max_tokens=2000
        )

        known_tags = set(existing_tags)
        tags: list[TagSuggestion] = []
        for raw in result.tags:
            name = normalize_tag(raw)
            if not is_valid_tag(name) or any(t.name == name for t in tags):
                continue
            tags.append(TagSuggestion(name=name, existing=name in known_tags))
            if len(tags) == MAX_SUGGESTED_TAGS:
                break

        # Only ever suggest a category that already exists (creating one is an admin action).
        wanted = (result.category or "").strip().lower()
        match = next((c for c in categories if c.name.lower() == wanted), None)
        return MetadataSuggestionOut(
            tags=tags,
            category=CategoryBrief.model_validate(match) if match else None,
            reason=" ".join(result.reason.split())[:300],
        )

    # ------------------------------------------------------------ Ask the Wiki
    def find_relevant_articles(self, question: str, user: User) -> list[Article]:
        """Rank articles from the existing keyword search, run once per question keyword as ``user``."""
        articles = ArticleService(self.db)
        scores: dict[int, int] = {}
        for term in extract_search_terms(question):
            page = articles.list_articles(
                ArticleFilter(keyword=term),
                page=1,
                size=RESULTS_PER_TERM,
                sort_by="updated_at",
                sort_order="desc",
                user=user,
            )
            for item in page.items:
                bonus = 2 if term in item.title.lower() else 0
                scores[item.id] = scores.get(item.id, 0) + 1 + bonus

        ranked = sorted(scores, key=lambda article_id: (-scores[article_id], -article_id))
        # Re-load each article through the permission-checked accessor before reading its content.
        return [articles.get_visible_article(article_id, user) for article_id in ranked[:MAX_CONTEXT_ARTICLES]]

    def ask(self, question: str, user: User) -> AskOut:
        provider = self.provider  # fail fast when disabled, before touching any content
        candidates = self.find_relevant_articles(question, user)
        if not candidates:
            return AskOut(answered=False, answer=NO_MATCH_ANSWER, sources=[])

        context = "\n\n".join(
            f'<article id="{a.id}" title="{escape(a.title)}">\n{_clip(a.content, MAX_ARTICLE_CHARS)}\n</article>'
            for a in candidates
        )
        result = provider.generate(
            system=prompts.ASK_SYSTEM,
            prompt=f"{context}\n\nQuestion: {question}",
            output=AnswerOutput,
            effort="medium",
            max_tokens=4000,
        )

        by_id = {a.id: a for a in candidates}
        # Keep only ids of articles we actually supplied (and the user can read).
        source_ids = list(dict.fromkeys(i for i in result.source_ids if i in by_id))
        answered = result.answered and bool(source_ids)
        sources = (
            [AskSource(id=i, title=by_id[i].title, excerpt=by_id[i].excerpt) for i in source_ids] if answered else []
        )
        answer = result.answer.strip() if result.answer.strip() else NO_MATCH_ANSWER
        logger.info("Ask the Wiki for user %s: %d candidates, answered=%s", user.id, len(candidates), answered)
        return AskOut(answered=answered, answer=answer, sources=sources)

    # ------------------------------------------------------------ writing help
    def write(self, data: WriteRequest) -> WriteOut:
        title = f"Article title: {data.title.strip()}\n" if data.title and data.title.strip() else ""
        result = self.provider.generate(
            system=prompts.WRITING_SYSTEM,
            prompt=f"{prompts.WRITING_TASKS[data.action]}\n\n{title}<text>\n{data.text}\n</text>",
            output=WritingOutput,
            effort="medium",
            max_tokens=16000,
        )
        text = result.text.strip()
        if not text:
            raise AIServiceException("The AI returned an empty result. Please try again.")
        return WriteOut(action=data.action, text=text)


def generate_change_summary(
    provider: AIProvider,
    version_id: int,
    default_summary: str,
    old_title: str,
    old_content: str,
    new_title: str,
    new_content: str,
) -> None:
    """Background task: replace a version's default summary with an AI one.

    Runs after the save has been committed. Any failure keeps the default summary, so saving an
    article never depends on the AI service.
    """
    db = SessionLocal()
    try:
        summary = AIService(db, provider).summarize_change(old_title, old_content, new_title, new_content)
        if not summary:
            return
        # Only overwrite the auto-generated default, never a summary someone typed meanwhile.
        db.execute(
            update(ArticleVersion)
            .where(ArticleVersion.id == version_id, ArticleVersion.change_summary == default_summary)
            .values(change_summary=summary)
        )
        db.commit()
    except AIServiceException as exc:  # already logged by the provider
        db.rollback()
        logger.warning("AI change summary skipped for version %s (%s); keeping default", version_id, exc.message)
    except Exception:  # noqa: BLE001 - a failed summary must never surface as an error
        db.rollback()
        logger.warning("AI change summary failed for version %s; keeping default", version_id, exc_info=True)
    finally:
        db.close()
