from fastapi import APIRouter

<<<<<<< HEAD
from app.routers import ai, articles, auth, categories, collections, dashboard, tags, users
=======
from app.routers import ai, articles, auth, categories, dashboard, tags, users
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(categories.router)
api_router.include_router(articles.router)
api_router.include_router(tags.router)
<<<<<<< HEAD
api_router.include_router(collections.router)
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
api_router.include_router(dashboard.router)
api_router.include_router(ai.router)

__all__ = ["api_router"]
