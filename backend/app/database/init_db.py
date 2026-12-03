"""SQLite / database initialisation."""

from sqlalchemy import func, select

from app.core.config import settings
from app.core.logging_config import get_logger
from app.database.base import Base
from app.database.session import SessionLocal, engine

# Import models so that they are registered on Base.metadata
from app import models  # noqa: F401
from app.models.user import User

logger = get_logger(__name__)


def create_tables() -> None:
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified at %s", settings.database_url)


def drop_tables() -> None:
    Base.metadata.drop_all(bind=engine)
    logger.warning("All database tables dropped")


def init_db() -> None:
    """Create tables and seed demo data when the database is empty."""
    create_tables()
    if not settings.SEED_ON_STARTUP:
        return
    with SessionLocal() as db:
        user_count = db.scalar(select(func.count(User.id))) or 0
    if user_count == 0:
        from app.utils.seed import seed_database

        logger.info("Empty database detected - seeding demo data")
        seed_database()
