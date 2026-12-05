"""SQLite / database initialisation."""

<<<<<<< HEAD
from sqlalchemy import func, inspect, select, text
=======
from sqlalchemy import func, select
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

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
<<<<<<< HEAD
    _apply_lightweight_migrations()
    logger.info("Database tables verified at %s", settings.database_url)


def _apply_lightweight_migrations() -> None:
    """Add columns introduced after the initial release to an existing SQLite file.

    This project has no migration framework (Alembic). ``create_all`` only creates tables that are
    missing, it never alters existing ones, so new nullable columns are added here with a guarded
    ``ALTER TABLE`` instead of requiring users to delete their database.
    """
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return
    existing_columns = {column["name"] for column in inspector.get_columns("users")}
    with engine.begin() as connection:
        if "last_login_at" not in existing_columns:
            connection.execute(text("ALTER TABLE users ADD COLUMN last_login_at DATETIME"))
            logger.info("Migrated users table: added last_login_at column")
        if "employee_id" not in existing_columns:
            connection.execute(text("ALTER TABLE users ADD COLUMN employee_id VARCHAR(50)"))
            logger.info("Migrated users table: added employee_id column")
        if "department" not in existing_columns:
            connection.execute(text("ALTER TABLE users ADD COLUMN department VARCHAR(100)"))
            logger.info("Migrated users table: added department column")


=======
    logger.info("Database tables verified at %s", settings.database_url)


>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
