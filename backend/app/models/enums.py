"""Enumerations shared by models and schemas."""

import enum


class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    EDITOR = "EDITOR"
    VIEWER = "VIEWER"


class ArticleStatus(str, enum.Enum):
    DRAFT = "DRAFT"
<<<<<<< HEAD
    IN_REVIEW = "IN_REVIEW"
    PUBLISHED = "PUBLISHED"
    NEEDS_UPDATE = "NEEDS_UPDATE"
=======
    PUBLISHED = "PUBLISHED"
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
    ARCHIVED = "ARCHIVED"
