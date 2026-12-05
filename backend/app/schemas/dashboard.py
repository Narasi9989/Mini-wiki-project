"""Dashboard schemas."""

from pydantic import BaseModel

from app.schemas.article import ArticleListItem
from app.schemas.common import UTCDateTime
from app.schemas.user import UserBrief


class CategoryStat(BaseModel):
    id: int
    name: str
    article_count: int


class ActivityItem(BaseModel):
    article_id: int
    article_title: str
    version_no: int
    change_summary: str | None
    updated_by: UserBrief
    updated_at: UTCDateTime


class DashboardStats(BaseModel):
    total_articles: int
    total_categories: int
    draft_articles: int
<<<<<<< HEAD
    in_review_articles: int
    published_articles: int
    needs_update_articles: int
=======
    published_articles: int
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
    archived_articles: int
    total_users: int
    total_tags: int
    total_versions: int
<<<<<<< HEAD
    contributors: int
    collections_count: int
    ai_usage_count: int
    knowledge_health_score: int
    stale_articles: int
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
    recent_updates: list[ArticleListItem]
    top_categories: list[CategoryStat]
    recent_activity: list[ActivityItem]
