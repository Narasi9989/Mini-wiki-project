"""Collection schemas."""

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.article import ArticleListItem
from app.schemas.common import UTCDateTime
from app.schemas.user import UserBrief


class CollectionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150, examples=["Engineering Playbooks"])
    description: str | None = Field(default=None, max_length=2000)

    @field_validator("name")
    @classmethod
    def _name(cls, value: str) -> str:
        value = " ".join(value.split())
        if len(value) < 2:
            raise ValueError("Name must have at least 2 characters")
        return value


class CollectionUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = Field(default=None, max_length=2000)

    @field_validator("name")
    @classmethod
    def _name(cls, value: str | None) -> str | None:
        return " ".join(value.split()) if value is not None else value


class CollectionBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class CollectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    owner: UserBrief
    article_count: int = 0
    created_at: UTCDateTime
    updated_at: UTCDateTime


class CollectionDetailOut(CollectionOut):
    articles: list[ArticleListItem] = []
