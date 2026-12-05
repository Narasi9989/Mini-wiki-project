"""Enumerations shared by models and schemas."""

import enum


class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    EDITOR = "EDITOR"
    VIEWER = "VIEWER"


class ArticleStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    IN_REVIEW = "IN_REVIEW"
    PUBLISHED = "PUBLISHED"
    NEEDS_UPDATE = "NEEDS_UPDATE"
    ARCHIVED = "ARCHIVED"
