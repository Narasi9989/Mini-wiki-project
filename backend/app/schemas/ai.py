"""AI feature schemas: API requests/responses and the structured outputs requested from the model."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.schemas.category import CategoryBrief
<<<<<<< HEAD
from app.schemas.user import UserBrief
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

WritingAction = Literal["summarize", "improve", "draft"]


# --------------------------------------------------------------------- API requests
class SuggestMetadataRequest(BaseModel):
    title: str = Field(default="", max_length=200)
    content: str = Field(min_length=1, max_length=200_000)

    @field_validator("content")
    @classmethod
    def _content(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Write some content before asking for suggestions")
        return value


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500, examples=["How do I request VPN access?"])

    @field_validator("question")
    @classmethod
    def _question(cls, value: str) -> str:
        value = " ".join(value.split())
        if len(value) < 3:
            raise ValueError("Question must have at least 3 characters")
        return value


class WriteRequest(BaseModel):
    action: WritingAction
    text: str = Field(min_length=1, max_length=50_000)
    title: str | None = Field(default=None, max_length=200)

    @field_validator("text")
    @classmethod
    def _text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Text cannot be empty")
        return value


# --------------------------------------------------------------------- API responses
class AIStatusOut(BaseModel):
    enabled: bool


class TagSuggestion(BaseModel):
    name: str
    existing: bool


class MetadataSuggestionOut(BaseModel):
    tags: list[TagSuggestion]
    category: CategoryBrief | None
    reason: str


class AskSource(BaseModel):
    id: int
    title: str
    excerpt: str
<<<<<<< HEAD
    # Added for source transparency (Phase 8): which category/author backs each cited article.
    category: CategoryBrief | None = None
    author: UserBrief | None = None
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804


class AskOut(BaseModel):
    answered: bool
    answer: str
    sources: list[AskSource]
<<<<<<< HEAD
    # True when the answer came from a deterministic DB lookup or static app-knowledge answer
    # instead of the LLM (counts, category listings, "how does X work" questions).
    grounded_by: Literal["database", "application", "articles"] = "articles"
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804


class WriteOut(BaseModel):
    action: WritingAction
    text: str


# --------------------------------------------------------------------- model outputs
class ChangeSummaryOutput(BaseModel):
    summary: str


class MetadataOutput(BaseModel):
    tags: list[str]
    category: str | None
    reason: str


class AnswerOutput(BaseModel):
    answered: bool
    answer: str
    source_ids: list[int]


class WritingOutput(BaseModel):
    text: str
