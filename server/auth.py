"""Password hashing and session token helpers."""

from __future__ import annotations

import asyncio
import datetime as dt
import hashlib
import hmac
import logging
import secrets
import threading

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from sqlalchemy import Engine, delete
from sqlalchemy.orm import Session as OrmSession, sessionmaker

from .db import make_session_factory
from .models import SessionToken, WorkspaceSnapshot

_log = logging.getLogger("astrophysics.auth.cleanup")

_hasher = PasswordHasher()

# How often the background sweeper runs (seconds). Tuned so that a single
# pass is cheap even on a busy database.
_CLEANUP_INTERVAL_SECONDS = 300
# Workspace snapshots older than this are purged. Keeps the table from
# growing without bound while still allowing history lookups.
_WORKSPACE_RETENTION_DAYS = 90




def hash_password(password: str) -> str:
    if not password or len(password) < 8:
        raise ValueError("password must be at least 8 characters")
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def new_session_token() -> tuple[str, str]:
    """Return (raw_token, token_hash). Only the hash is stored."""
    raw = secrets.token_urlsafe(32)
    return raw, hash_token(raw)


def hash_token(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def session_expiry(now: dt.datetime, hours: int) -> dt.datetime:
    return now + dt.timedelta(hours=hours)


def tokens_match(raw: str, token_hash: str) -> bool:
    return hmac.compare_digest(hash_token(raw), token_hash)
