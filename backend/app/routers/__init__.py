from fastapi import APIRouter

from app.routers import ai, articles, auth, categories, collections, dashboard, tags, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(categories.router)
api_router.include_router(articles.router)
api_router.include_router(tags.router)
api_router.include_router(collections.router)
api_router.include_router(dashboard.router)
api_router.include_router(ai.router)

__all__ = ["api_router"]
