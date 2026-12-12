"""FastAPI dependencies for database sessions and current-user auth."""

from __future__ import annotations

import datetime as dt
from collections.abc import Iterator

from fastapi import Cookie, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session as OrmSession

from .auth import hash_token
from .db import session_scope
from .models import SessionToken, User

SESSION_COOKIE = "astrolab_session"


def get_db(request: Request) -> Iterator[OrmSession]:
    factory = request.app.state.session_factory
    yield from session_scope(factory)


def get_current_user(
    request: Request,
    astrolab_session: str | None = Cookie(default=None),
    db: OrmSession = Depends(get_db),
) -> User:
    if not astrolab_session:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    settings = request.app.state.settings
    token_hash = hash_token(astrolab_session)
    now = dt.datetime.now(dt.UTC)
    row = db.execute(
        select(SessionToken).where(
            SessionToken.token_hash == token_hash,
            SessionToken.expires_at > now,
        )
    ).scalar_one_or_none()
    if row is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired session")
    user = db.get(User, row.user_id)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid session")
    request.state.session_token_hash = row.token_hash
    request.state.session_expires_at = row.expires_at
    request.state.session_lifetime_hours = settings.session_hours
    return user
