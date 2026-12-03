"""Article business logic including automatic versioning and RBAC rules."""

from collections.abc import Callable

from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, NotFoundException
from app.core.logging_config import get_logger
from app.core.permissions import is_admin, is_contributor
from app.models.article import Article, ArticleVersion
from app.models.category import Category
from app.models.enums import ArticleStatus
from app.models.user import User
from app.repositories.article_repository import ArticleFilter, ArticleRepository
from app.repositories.category_repository import CategoryRepository
from app.repositories.tag_repository import TagRepository
from app.repositories.version_repository import VersionRepository
from app.schemas.article import ArticleCreate, ArticleListItem, ArticleOut, ArticleUpdate
from app.schemas.common import Page
from app.utils.time import utcnow

logger = get_logger(__name__)

# Called after an update has been committed with the saved version and the new title/content.
VersionSavedCallback = Callable[[ArticleVersion, str, str], None]


class ArticleService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.articles = ArticleRepository(db)
        self.categories = CategoryRepository(db)
        self.tags = TagRepository(db)
        self.versions = VersionRepository(db)

    # ------------------------------------------------------------------ helpers
    @staticmethod
    def visible_statuses(user: User) -> list[ArticleStatus] | None:
        """Viewers only ever see published articles."""
        return None if is_contributor(user.role) else [ArticleStatus.PUBLISHED]

    def get_visible_article(self, article_id: int, user: User) -> Article:
        article = self.articles.get_by_id(article_id)
        allowed = self.visible_statuses(user)
        if article is None or (allowed and article.status not in allowed):
            raise NotFoundException(f"Article {article_id} not found")
        return article

    @staticmethod
    def _ensure_status_allowed(status: ArticleStatus, user: User) -> None:
        if status == ArticleStatus.ARCHIVED and not is_admin(user.role):
            raise ForbiddenException("Only administrators can archive articles")

    def _resolve_category(self, category_id: int | None) -> Category | None:
        if category_id is None:
            return None
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundException(f"Category {category_id} not found")
        return category

    @staticmethod
    def _to_out(article: Article) -> ArticleOut:
        return ArticleOut.model_validate(article)

    # ------------------------------------------------------------------ queries
    def list_articles(
        self,
        filters: ArticleFilter,
        *,
        page: int,
        size: int,
        sort_by: str,
        sort_order: str,
        user: User,
    ) -> Page[ArticleListItem]:
        filters.allowed_statuses = self.visible_statuses(user)
        items, total = self.articles.find(filters, page=page, size=size, sort_by=sort_by, sort_order=sort_order)
        return Page[ArticleListItem](
            items=[ArticleListItem.model_validate(a) for a in items],
            total=total,
            page=page,
            size=size,
            pages=Page.total_pages(total, size),
        )

    def get_article(self, article_id: int, user: User) -> ArticleOut:
        return self._to_out(self.get_visible_article(article_id, user))

    # ------------------------------------------------------------------ commands
    def create_article(self, data: ArticleCreate, user: User) -> ArticleOut:
        self._ensure_status_allowed(data.status, user)
        category = self._resolve_category(data.category_id)
        article = Article(
            title=data.title,
            content=data.content,
            status=data.status,
            category=category,
            created_by=user.id,
            tags=self.tags.get_or_create_many(data.tags),
        )
        self.articles.add(article)
        self.db.commit()
        self.db.refresh(article)
        logger.info("Article %s created by user %s", article.id, user.id)
        return self._to_out(article)

    def update_article(
        self,
        article_id: int,
        data: ArticleUpdate,
        user: User,
        on_version_saved: VersionSavedCallback | None = None,
    ) -> ArticleOut:
        article = self.articles.get_by_id(article_id)
        if article is None:
            raise NotFoundException(f"Article {article_id} not found")
        if article.status == ArticleStatus.ARCHIVED and not is_admin(user.role):
            raise ForbiddenException("Archived articles can only be modified by administrators")

        previous_title = article.title
        previous_content = article.content
        changed: list[str] = []

        if data.title is not None and data.title != article.title:
            article.title = data.title
            changed.append("title")
        if data.content is not None and data.content != article.content:
            article.content = data.content
            changed.append("content")
        if data.status is not None and data.status != article.status:
            self._ensure_status_allowed(data.status, user)
            article.status = data.status
            changed.append(f"status → {data.status.value}")
        if "category_id" in data.model_fields_set and data.category_id != article.category_id:
            article.category = self._resolve_category(data.category_id)
            changed.append("category")
        if data.tags is not None and sorted(data.tags) != sorted(article.tag_names):
            article.tags = self.tags.get_or_create_many(data.tags)
            changed.append("tags")

        if not changed:
            return self._to_out(article)

        version = ArticleVersion(
            article_id=article.id,
            version_no=self.versions.next_version_no(article.id),
            title_snapshot=previous_title,
            content_snapshot=previous_content,
            updated_by=user.id,
            updated_at=utcnow(),
            change_summary=data.change_summary or f"Updated {', '.join(changed)}",
        )
        self.versions.add(version)
        article.updated_at = utcnow()
        self.db.commit()
        self.db.refresh(article)
        logger.info("Article %s updated by user %s (version %s saved)", article.id, user.id, version.version_no)
        if on_version_saved is not None:
            on_version_saved(version, article.title, article.content)
        return self._to_out(article)

    def soft_delete_article(self, article_id: int, user: User) -> None:
        article = self.articles.get_by_id(article_id)
        if article is None:
            raise NotFoundException(f"Article {article_id} not found")
        article.is_deleted = True
        article.updated_at = utcnow()
        self.db.commit()
        logger.info("Article %s soft deleted by user %s", article_id, user.id)
