"""AI features: change summaries, tag/category suggestions, Ask the Wiki and writing help.

All article access goes through ``ArticleService`` so the caller's existing permissions apply
(viewers only ever reach published articles).
"""

import re
<<<<<<< HEAD
import time
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
from html import escape

from sqlalchemy import update
from sqlalchemy.orm import Session

<<<<<<< HEAD
from app.ai import intent, prompts
=======
from app.ai import prompts
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
from app.ai.provider import AIProvider
from app.core.exceptions import AIDisabledException, AIServiceException
from app.core.logging_config import get_logger
from app.database.session import SessionLocal
from app.models.article import Article, ArticleVersion
from app.models.user import User
<<<<<<< HEAD
from app.repositories.ai_log_repository import AIQueryLogRepository
from app.repositories.article_repository import ArticleFilter, ArticleRepository
from app.repositories.category_repository import CategoryRepository
from app.repositories.tag_repository import TagRepository
from app.repositories.user_repository import UserRepository
from app.repositories.version_repository import VersionRepository
=======
from app.repositories.article_repository import ArticleFilter
from app.repositories.category_repository import CategoryRepository
from app.repositories.tag_repository import TagRepository
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
from app.schemas.user import UserBrief
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
MAX_LISTED_ARTICLES = 20
NO_MATCH_ANSWER = "I could not find this information in the available wiki articles."

# Retrieval scoring priorities (Phase 3): title > category > tag > plain content match.
SCORE_TITLE_MATCH = 5
SCORE_CATEGORY_MATCH = 4
SCORE_TAG_MATCH = 3
SCORE_CONTENT_MATCH = 1
=======
NO_MATCH_ANSWER = "I couldn't find any articles you have access to that cover this question."
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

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
<<<<<<< HEAD
        self.usage_log = AIQueryLogRepository(db)
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

    @property
    def provider(self) -> AIProvider:
        if self._provider is None:
            raise AIDisabledException("AI features are disabled on this server.")
        return self._provider

    @property
    def enabled(self) -> bool:
        return self._provider is not None

<<<<<<< HEAD
    def _log_usage(self, user: User, feature: str) -> None:
        """Best-effort usage tracking for the dashboard's AI-usage widget; never blocks the feature."""
        try:
            self.usage_log.log(user.id, feature)
            self.db.commit()
        except Exception:  # noqa: BLE001
            self.db.rollback()
            logger.warning("Failed to record AI usage log (user=%s feature=%s)", user.id, feature, exc_info=True)

=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
    def suggest_metadata(self, title: str, content: str, user: User) -> MetadataSuggestionOut:
=======
    def suggest_metadata(self, title: str, content: str) -> MetadataSuggestionOut:
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
        self._log_usage(user, "suggest-metadata")
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
        return MetadataSuggestionOut(
            tags=tags,
            category=CategoryBrief.model_validate(match) if match else None,
            reason=" ".join(result.reason.split())[:300],
        )

    # ------------------------------------------------------------ Ask the Wiki
<<<<<<< HEAD
    @staticmethod
    def _to_ask_source(article: Article) -> AskSource:
        """Attach category/author to every cited source for transparency (Phase 8)."""
        return AskSource(
            id=article.id,
            title=article.title,
            excerpt=article.excerpt,
            category=CategoryBrief.model_validate(article.category) if article.category else None,
            author=UserBrief.model_validate(article.author),
        )

    @staticmethod
    def _score_match(term: str, item) -> int:
        """Weighted relevance for one matched keyword against one candidate (Phase 3 priorities)."""
        term_l = term.lower()
        if term_l in item.title.lower():
            return SCORE_TITLE_MATCH
        if item.category and term_l in item.category.name.lower():
            return SCORE_CATEGORY_MATCH
        if any(term_l in tag.lower() for tag in item.tags):
            return SCORE_TAG_MATCH
        return SCORE_CONTENT_MATCH

    def find_relevant_articles(self, question: str, user: User) -> list[tuple[Article, int]]:
        """Rank articles from the existing keyword search: title > category > tag > content match,
        with a small recency tie-breaker (Phase 3). Returns (article, score) pairs, most relevant first.
        """
        articles = ArticleService(self.db)
        scores: dict[int, int] = {}
        last_updated: dict[int, float] = {}
=======
    def find_relevant_articles(self, question: str, user: User) -> list[Article]:
        """Rank articles from the existing keyword search, run once per question keyword as ``user``."""
        articles = ArticleService(self.db)
        scores: dict[int, int] = {}
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
                scores[item.id] = scores.get(item.id, 0) + self._score_match(term, item)
                last_updated[item.id] = max(last_updated.get(item.id, 0), item.updated_at.timestamp())

        # Priority 5: among equally-scored articles, the most recently updated ranks first.
        ranked = sorted(scores, key=lambda article_id: (-scores[article_id], -last_updated[article_id]))
        top_ids = ranked[:MAX_CONTEXT_ARTICLES]
        # Re-load each article through the permission-checked accessor before reading its content.
        return [(articles.get_visible_article(article_id, user), scores[article_id]) for article_id in top_ids]

    def _deterministic_db_answer(self, question: str, user: User) -> AskOut | None:
        """Phase 4/5: counts and category/status article listings, computed from the database so
        numbers and titles are never guessed by the model.
        """
        categories = [c for c, _count in CategoryRepository(self.db).list_with_counts()] if intent.looks_like_db_question(question) else []
        db_intent = intent.detect_db_intent(question, categories)
        if db_intent is None:
            return None

        if db_intent.subject != "article":
            totals = {
                "category": lambda: CategoryRepository(self.db).count(),
                "user": lambda: UserRepository(self.db).count(),
                "tag": lambda: TagRepository(self.db).count(),
                "version": lambda: VersionRepository(self.db).count(),
            }
            total = totals[db_intent.subject]()
            noun = {"category": "categories", "user": "users", "tag": "tags", "version": "article versions"}[
                db_intent.subject
            ]
            logger.info("Ask the Wiki (user %s): deterministic DB count - %s=%d", user.id, noun, total)
            return AskOut(answered=True, answer=f"There are {total} {noun}.", sources=[], grounded_by="database")

        allowed = ArticleService.visible_statuses(user)
        filters = ArticleFilter(
            status=db_intent.status,
            category_id=db_intent.category.id if db_intent.category else None,
            allowed_statuses=allowed,
        )
        repo = ArticleRepository(self.db)
        total = repo.count_matching(filters)

        if db_intent.category and db_intent.status:
            scope_desc = f"{db_intent.status.value.title()} articles in {db_intent.category.name}"
        elif db_intent.category:
            scope_desc = f"articles in {db_intent.category.name}"
        elif db_intent.status:
            scope_desc = f"{db_intent.status.value.title()} articles"
        else:
            scope_desc = "articles"

        # Enumerate titles whenever the question names a category/status, or explicitly asks for a list -
        # matches the reported bug: "how many HR articles" should name them, not just guess a number.
        show_list = bool(db_intent.category or db_intent.status or db_intent.wants_list) and total > 0
        matches = repo.find_matching(filters, limit=MAX_LISTED_ARTICLES) if show_list else []

        if show_list:
            lines = "\n".join(f"{i + 1}. {a.title}" for i, a in enumerate(matches))
            answer = f"There are {total} {scope_desc}:\n\n{lines}"
        else:
            answer = f"There are {total} {scope_desc}."

        logger.info(
            "Ask the Wiki (user %s): deterministic DB count - %s total=%d category=%s status=%s",
            user.id,
            scope_desc,
            total,
            db_intent.category.name if db_intent.category else None,
            db_intent.status.value if db_intent.status else None,
        )
        return AskOut(
            answered=True,
            answer=answer,
            sources=[self._to_ask_source(a) for a in matches[:MAX_CONTEXT_ARTICLES]],
            grounded_by="database",
        )

    def ask(self, question: str, user: User) -> AskOut:
        started = time.perf_counter()
        provider = self.provider  # fail fast when disabled, before touching any content
        self._log_usage(user, "ask")

        # Phase 5: pure data questions never go through the LLM.
        db_answer = self._deterministic_db_answer(question, user)
        if db_answer is not None:
            logger.info("Ask the Wiki (user %s): answered from database in %.0fms", user.id, (time.perf_counter() - started) * 1000)
            return db_answer

        # Phase 6: questions about the application itself (roles, versioning, search, ...) are static facts.
        app_answer = intent.app_knowledge_answer(question)
        if app_answer is not None:
            logger.info("Ask the Wiki (user %s): answered from application knowledge in %.0fms", user.id, (time.perf_counter() - started) * 1000)
            return AskOut(answered=True, answer=app_answer, sources=[], grounded_by="application")

        scored = self.find_relevant_articles(question, user)
        candidates = [article for article, _score in scored]
        logger.info(
            "Ask the Wiki (user %s): question=%r retrieved=%s",
            user.id,
            question,
            [(a.id, a.title, score) for a, score in scored],
        )
        if not candidates:
            logger.info("Ask the Wiki (user %s): no relevant articles found", user.id)
=======
                bonus = 2 if term in item.title.lower() else 0
                scores[item.id] = scores.get(item.id, 0) + 1 + bonus

        ranked = sorted(scores, key=lambda article_id: (-scores[article_id], -article_id))
        # Re-load each article through the permission-checked accessor before reading its content.
        return [articles.get_visible_article(article_id, user) for article_id in ranked[:MAX_CONTEXT_ARTICLES]]

    def ask(self, question: str, user: User) -> AskOut:
        provider = self.provider  # fail fast when disabled, before touching any content
        candidates = self.find_relevant_articles(question, user)
        if not candidates:
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
            return AskOut(answered=False, answer=NO_MATCH_ANSWER, sources=[])

        context = "\n\n".join(
            f'<article id="{a.id}" title="{escape(a.title)}">\n{_clip(a.content, MAX_ARTICLE_CHARS)}\n</article>'
            for a in candidates
        )
<<<<<<< HEAD
        prompt = f"{context}\n\nQuestion: {question}"
        logger.debug("Ask the Wiki (user %s): prompt sent to model (%d chars)", user.id, len(prompt))
        result = provider.generate(
            system=prompts.ASK_SYSTEM,
            prompt=prompt,
=======
        result = provider.generate(
            system=prompts.ASK_SYSTEM,
            prompt=f"{context}\n\nQuestion: {question}",
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
            output=AnswerOutput,
            effort="medium",
            max_tokens=4000,
        )
<<<<<<< HEAD
        logger.debug("Ask the Wiki (user %s): raw model response=%r", user.id, result)

        by_article = {a.id: a for a in candidates}
        # Keep only ids of articles we actually supplied (and the user can read).
        source_ids = list(dict.fromkeys(i for i in result.source_ids if i in by_article))
        answered = result.answered and bool(source_ids)
        sources = [self._to_ask_source(by_article[i]) for i in source_ids] if answered else []
        answer = result.answer.strip() if result.answer.strip() else NO_MATCH_ANSWER
        elapsed_ms = (time.perf_counter() - started) * 1000
        logger.info(
            "Ask the Wiki (user %s): %d candidates, answered=%s, sources=%s, took %.0fms",
            user.id,
            len(candidates),
            answered,
            source_ids,
            elapsed_ms,
        )
        return AskOut(answered=answered, answer=answer, sources=sources, grounded_by="articles")

    # ------------------------------------------------------------ writing help
    def write(self, data: WriteRequest, user: User) -> WriteOut:
=======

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
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
        self._log_usage(user, f"write:{data.action}")
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
