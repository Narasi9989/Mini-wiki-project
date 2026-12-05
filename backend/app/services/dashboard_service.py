"""Dashboard aggregation logic."""

<<<<<<< HEAD
from datetime import timedelta

=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
from sqlalchemy.orm import Session

from app.models.enums import ArticleStatus
from app.models.user import User
<<<<<<< HEAD
from app.repositories.ai_log_repository import AIQueryLogRepository
from app.repositories.article_repository import ArticleRepository
from app.repositories.category_repository import CategoryRepository
from app.repositories.collection_repository import CollectionRepository
=======
from app.repositories.article_repository import ArticleRepository
from app.repositories.category_repository import CategoryRepository
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
from app.repositories.tag_repository import TagRepository
from app.repositories.user_repository import UserRepository
from app.repositories.version_repository import VersionRepository
from app.schemas.article import ArticleListItem
from app.schemas.dashboard import ActivityItem, CategoryStat, DashboardStats
from app.schemas.user import UserBrief
from app.services.article_service import ArticleService
<<<<<<< HEAD
from app.utils.time import utcnow

# An active (non-archived) article not touched in this many days counts toward the "stale" metric
# used for the Knowledge Health score.
STALE_AFTER_DAYS = 90
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804


class DashboardService:
    def __init__(self, db: Session) -> None:
        self.articles = ArticleRepository(db)
        self.categories = CategoryRepository(db)
        self.tags = TagRepository(db)
        self.users = UserRepository(db)
        self.versions = VersionRepository(db)
<<<<<<< HEAD
        self.collections = CollectionRepository(db)
        self.ai_logs = AIQueryLogRepository(db)
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

    def get_stats(self, user: User) -> DashboardStats:
        allowed = ArticleService.visible_statuses(user)
        by_status = self.articles.count_by_status()
        category_counts = self.categories.list_with_counts()
        top_categories = sorted(category_counts, key=lambda row: row[1], reverse=True)[:6]

<<<<<<< HEAD
        stale_articles = self.articles.count_stale(since=utcnow() - timedelta(days=STALE_AFTER_DAYS))
        total_active = self.articles.count_active()
        needs_update = by_status[ArticleStatus.NEEDS_UPDATE]
        # Real, data-driven score (no hardcoded/mock value): penalise stale content, articles
        # explicitly flagged as needing an update, and articles stuck in review.
        health_score = 100
        if total_active:
            health_score -= round((needs_update / total_active) * 40)
            health_score -= round((stale_articles / total_active) * 30)
            health_score -= round((by_status[ArticleStatus.IN_REVIEW] / total_active) * 10)
        health_score = max(0, min(100, health_score))

        return DashboardStats(
            total_articles=total_active,
            total_categories=self.categories.count(),
            draft_articles=by_status[ArticleStatus.DRAFT],
            in_review_articles=by_status[ArticleStatus.IN_REVIEW],
            published_articles=by_status[ArticleStatus.PUBLISHED],
            needs_update_articles=needs_update,
=======
        return DashboardStats(
            total_articles=self.articles.count_active(),
            total_categories=self.categories.count(),
            draft_articles=by_status[ArticleStatus.DRAFT],
            published_articles=by_status[ArticleStatus.PUBLISHED],
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
            archived_articles=by_status[ArticleStatus.ARCHIVED],
            total_users=self.users.count(),
            total_tags=self.tags.count(),
            total_versions=self.versions.count(),
<<<<<<< HEAD
            contributors=self.articles.count_contributors(),
            collections_count=self.collections.count(),
            ai_usage_count=self.ai_logs.count_since(days=30),
            knowledge_health_score=health_score,
            stale_articles=stale_articles,
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD

=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
