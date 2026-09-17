"""Account and session routes backed by the auth helpers and models."""

from __future__ import annotations

import datetime as dt
import re

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session as OrmSession

from . import auth
from .deps import SESSION_COOKIE, get_current_user, get_db
from .models import SessionToken, User
from .settings import Settings

auth_router = APIRouter(prefix="/api/auth", tags=["auth"])

health_router = APIRouter(tags=["health"])


@health_router.get("/health")
def read_health() -> dict[str, str]:
    return {"status": "ok"}


_EMAIL_RE = re.compile(
    r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
    r"(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$"
)


def _normalize_email(value: str) -> str:
    email = value.strip().lower()
    if not _EMAIL_RE.fullmatch(email) or len(email) > 255:
        raise ValueError("must be a valid email address")
    return email


class RegisterRequest(BaseModel):
    email: str
    password: str = Field(min_length=8, max_length=128)

    _validate_email = field_validator("email")(_normalize_email)


class LoginRequest(BaseModel):
    email: str
    password: str = Field(min_length=1, max_length=128)

    _validate_email = field_validator("email")(_normalize_email)


class UserResponse(BaseModel):
    email: str


def _set_session_cookie(response: Response, raw_token: str, settings: Settings) -> None:
    response.set_cookie(
        SESSION_COOKIE,
        raw_token,
        max_age=settings.session_hours * 3600,
        secure=settings.cookie_secure,
        httponly=True,
        samesite="lax",
        path="/",
    )


@auth_router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    body: RegisterRequest,
    request: Request,
    response: Response,
    db: OrmSession = Depends(get_db),
) -> UserResponse:
    settings: Settings = request.app.state.settings
    if not settings.registration_enabled:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Registration is disabled")
    if db.scalar(select(User).where(User.email == body.email)) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    user = User(email=body.email, password_hash=auth.hash_password(body.password))
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        raise HTTPException(
            status.HTTP_409_CONFLICT, "Email already registered"
        ) from None
    raw_token, token_hash = auth.new_session_token()
    db.add(
        SessionToken(
            token_hash=token_hash,
            user_id=user.id,
            expires_at=auth.session_expiry(
                dt.datetime.now(dt.UTC), settings.session_hours
            ),
        )
    )
    _set_session_cookie(response, raw_token, settings)
    return UserResponse(email=user.email)


@auth_router.post("/login")
def login(
    body: LoginRequest,
    request: Request,
    response: Response,
    db: OrmSession = Depends(get_db),
) -> UserResponse:
    settings: Settings = request.app.state.settings
    user = db.scalar(select(User).where(User.email == body.email))
    if user is None or not auth.verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid credentials")
    raw_token, token_hash = auth.new_session_token()
    db.add(
        SessionToken(
            token_hash=token_hash,
            user_id=user.id,
            expires_at=auth.session_expiry(
                dt.datetime.now(dt.UTC), settings.session_hours
            ),
        )
    )
    _set_session_cookie(response, raw_token, settings)
    return UserResponse(email=user.email)


@auth_router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    response: Response,
    user: User = Depends(get_current_user),
    db: OrmSession = Depends(get_db),
) -> None:
    token_hash: str = request.state.session_token_hash
    row = db.get(SessionToken, token_hash)
    if row is not None:
        db.delete(row)
    response.delete_cookie(SESSION_COOKIE, path="/")


@auth_router.get("/me")
def me(user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse(email=user.email)
