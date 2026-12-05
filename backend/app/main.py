"""FastAPI application entrypoint."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging_config import get_logger, setup_logging
from app.database.init_db import init_db
from app.middleware import RequestLoggingMiddleware, register_exception_handlers
from app.routers import api_router

setup_logging()
logger = get_logger(__name__)

DESCRIPTION = """
**Mini Wiki** is an internal knowledge base portal.

* JWT authentication - click **Authorize** and paste the `access_token` from `/api/auth/login`.
* Roles: **ADMIN**, **EDITOR**, **VIEWER** (role based access control).
* Articles support categories, tags, soft delete, automatic version history and version comparison.

<<<<<<< HEAD
Demo accounts: `narasimha.admin@miniwiki.com / Admin@123`, `sonal.editor@miniwiki.com / Editor@123`, `tharun.viewer@miniwiki.com / Viewer@123`
=======
Demo accounts: `admin@miniwiki.io / Admin@123`, `editor@miniwiki.io / Editor@123`, `viewer@miniwiki.io / Viewer@123`
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
"""

OPENAPI_TAGS = [
    {"name": "Authentication", "description": "Register, login and current user"},
    {"name": "Users", "description": "User management (Admin)"},
    {"name": "Categories", "description": "Knowledge categories"},
    {"name": "Articles", "description": "Articles, search, versions and comparison"},
    {"name": "Tags", "description": "Tag catalogue"},
<<<<<<< HEAD
    {"name": "Collections", "description": "Named groupings of articles"},
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
    {"name": "Dashboard", "description": "Statistics"},
    {"name": "AI", "description": "Optional AI features (enabled with AI_ENABLED and ANTHROPIC_API_KEY)"},
    {"name": "Health", "description": "Service health"},
]


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    logger.info("Starting %s v%s", settings.APP_NAME, settings.APP_VERSION)
    init_db()
    yield
    logger.info("Shutting down %s", settings.APP_NAME)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=DESCRIPTION,
    openapi_tags=OPENAPI_TAGS,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_PREFIX}/openapi.json",
    lifespan=lifespan,
    debug=settings.DEBUG,
)

register_exception_handlers(app)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-Process-Time"],
)

app.include_router(api_router, prefix=settings.API_PREFIX)


@app.get("/", tags=["Health"], summary="Service information")
def root() -> dict[str, str]:
    return {"name": settings.APP_NAME, "version": settings.APP_VERSION, "docs": "/docs"}


@app.get(f"{settings.API_PREFIX}/health", tags=["Health"], summary="Health check")
def health() -> dict[str, str]:
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
<<<<<<< HEAD


=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
