"""Collection business logic (named groupings of articles)."""

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictException, ForbiddenException, NotFoundException
from app.core.permissions import is_admin
from app.models.collection import Collection
from app.models.user import User
from app.repositories.article_repository import ArticleRepository
from app.repositories.collection_repository import CollectionRepository
from app.schemas.article import ArticleListItem
from app.schemas.collection import CollectionCreate, CollectionDetailOut, CollectionOut, CollectionUpdate
from app.schemas.user import UserBrief


class CollectionService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.collections = CollectionRepository(db)
        self.articles = ArticleRepository(db)

    def _get_or_404(self, collection_id: int) -> Collection:
        collection = self.collections.get_by_id(collection_id)
        if collection is None:
            raise NotFoundException(f"Collection {collection_id} not found")
        return collection

    @staticmethod
    def _to_out(collection: Collection, article_count: int | None = None) -> CollectionOut:
        return CollectionOut(
            id=collection.id,
            name=collection.name,
            description=collection.description,
            owner=UserBrief.model_validate(collection.owner),
            article_count=article_count if article_count is not None else len(collection.articles),
            created_at=collection.created_at,
            updated_at=collection.updated_at,
        )

    def list_collections(self) -> list[CollectionOut]:
        return [self._to_out(c, count) for c, count in self.collections.list_with_counts()]

    def get_collection(self, collection_id: int) -> CollectionDetailOut:
        collection = self._get_or_404(collection_id)
        base = self._to_out(collection)
        return CollectionDetailOut(
            **base.model_dump(), articles=[ArticleListItem.model_validate(a) for a in collection.articles]
        )

    def create_collection(self, data: CollectionCreate, user: User) -> CollectionOut:
        if self.collections.get_by_name(data.name):
            raise ConflictException("A collection with this name already exists")
        collection = Collection(name=data.name, description=data.description, created_by=user.id)
        self.collections.add(collection)
        self.db.commit()
        self.db.refresh(collection)
        return self._to_out(collection, article_count=0)

    def update_collection(self, collection_id: int, data: CollectionUpdate, user: User) -> CollectionOut:
        collection = self._get_or_404(collection_id)
        self._ensure_can_manage(collection, user)
        if data.name is not None and data.name != collection.name:
            if self.collections.get_by_name(data.name):
                raise ConflictException("A collection with this name already exists")
            collection.name = data.name
        if data.description is not None:
            collection.description = data.description
        self.db.commit()
        self.db.refresh(collection)
        return self._to_out(collection)

    def delete_collection(self, collection_id: int, user: User) -> None:
        collection = self._get_or_404(collection_id)
        self._ensure_can_manage(collection, user)
        self.collections.delete(collection)
        self.db.commit()

    def add_article(self, collection_id: int, article_id: int, user: User) -> CollectionDetailOut:
        collection = self._get_or_404(collection_id)
        self._ensure_can_manage(collection, user)
        article = self.articles.get_by_id(article_id)
        if article is None:
            raise NotFoundException(f"Article {article_id} not found")
        self.collections.add_article(collection, article)
        self.db.commit()
        return self.get_collection(collection_id)

    def remove_article(self, collection_id: int, article_id: int, user: User) -> CollectionDetailOut:
        collection = self._get_or_404(collection_id)
        self._ensure_can_manage(collection, user)
        article = self.articles.get_by_id(article_id)
        if article is None:
            raise NotFoundException(f"Article {article_id} not found")
        self.collections.remove_article(collection, article)
        self.db.commit()
        return self.get_collection(collection_id)

    @staticmethod
    def _ensure_can_manage(collection: Collection, user: User) -> None:
        if collection.created_by != user.id and not is_admin(user.role):
            raise ForbiddenException("Only the collection's owner or an administrator can modify it")
