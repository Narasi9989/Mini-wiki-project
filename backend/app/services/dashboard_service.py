"""Dashboard aggregation logic."""

from sqlalchemy.orm import Session

from app.models.enums import ArticleStatus
from app.models.user import User
from app.repositories.article_repository import ArticleRepository
from app.repositories.category_repository import CategoryRepository
from app.repositories.tag_repository import TagRepository
from app.repositories.user_repository import UserRepository
from app.repositories.version_repository import VersionRepository
from app.schemas.article import ArticleListItem
from app.schemas.dashboard import ActivityItem, CategoryStat, DashboardStats
from app.schemas.user import UserBrief
from app.services.article_service import ArticleService


class DashboardService:
    def __init__(self, db: Session) -> None:
        self.articles = ArticleRepository(db)
        self.categories = CategoryRepository(db)
        self.tags = TagRepository(db)
        self.users = UserRepository(db)
        self.versions = VersionRepository(db)

    def get_stats(self, user: User) -> DashboardStats:
        allowed = ArticleService.visible_statuses(user)
        by_status = self.articles.count_by_status()
        category_counts = self.categories.list_with_counts()
        top_categories = sorted(category_counts, key=lambda row: row[1], reverse=True)[:6]

        return DashboardStats(
            total_articles=self.articles.count_active(),
            total_categories=self.categories.count(),
            draft_articles=by_status[ArticleStatus.DRAFT],
            published_articles=by_status[ArticleStatus.PUBLISHED],
            archived_articles=by_status[ArticleStatus.ARCHIVED],
            total_users=self.users.count(),
            total_tags=self.tags.count(),
            total_versions=self.versions.count(),
            recent_updates=[
                ArticleListItem.model_validate(a) for a in self.articles.recent(limit=6, allowed_statuses=allowed)
            ],
            top_categories=[
                CategoryStat(id=category.id, name=category.name, article_count=count)
                for category, count in top_categories
            ],
            recent_activity=[
                ActivityItem(
                    article_id=v.article_id,
                    article_title=v.article.title,
                    version_no=v.version_no,
                    change_summary=v.change_summary,
                    updated_by=UserBrief.model_validate(v.editor),
                    updated_at=v.updated_at,
                )
                for v in self.versions.recent_activity(limit=8, allowed_statuses=allowed)
            ],
        )
