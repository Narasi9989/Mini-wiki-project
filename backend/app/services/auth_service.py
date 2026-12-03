"""Authentication business logic."""

from sqlalchemy.orm import Session

from app.auth.jwt_handler import create_access_token
from app.auth.password import hash_password, verify_password
from app.core.exceptions import ConflictException, UnauthorizedException
from app.core.logging_config import get_logger
from app.models.enums import UserRole
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.schemas.user import UserOut

logger = get_logger(__name__)


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def register(self, data: RegisterRequest) -> TokenResponse:
        email = data.email.lower()
        if self.users.get_by_email(email):
            raise ConflictException("An account with this email already exists")

        # Self registration always creates a VIEWER. Admins can promote users later.
        user = User(name=data.name, email=email, password_hash=hash_password(data.password), role=UserRole.VIEWER)
        self.users.add(user)
        self.db.commit()
        self.db.refresh(user)
        logger.info("New user registered: id=%s email=%s", user.id, user.email)
        return self._token_for(user)

    def login(self, data: LoginRequest) -> TokenResponse:
        user = self.users.get_by_email(data.email.lower())
        if user is None or not verify_password(data.password, user.password_hash):
            logger.warning("Failed login attempt for %s", data.email)
            raise UnauthorizedException("Invalid email or password")
        logger.info("User logged in: id=%s role=%s", user.id, user.role.value)
        return self._token_for(user)

    @staticmethod
    def _token_for(user: User) -> TokenResponse:
        token, expires_in = create_access_token(user.id, user.role.value)
        return TokenResponse(access_token=token, expires_in=expires_in, user=UserOut.model_validate(user))
