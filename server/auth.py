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

from sqlalchemy import Engine, delete, select
from sqlalchemy.orm import Session as OrmSession, sessionmaker

from .db import make_session_factory
from .models import SessionToken, WorkspaceSnapshot

_log = logging.getLogger("astrophysics.auth.cleanup")

_hasher = PasswordHasher()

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



# How often the background sweeper runs (seconds). Tuned so that a single
# pass is cheap even on a busy database.
_CLEANUP_INTERVAL_SECONDS = 300
# Workspace snapshots older than this are purged. Keeps the table from
# growing without bound while still allowing history lookups.
_WORKSPACE_RETENTION_DAYS = 90



def _purge_expired_sessions(factory: sessionmaker[OrmSession]) -> int:
    """Delete expired SessionToken rows. Returns number deleted."""
    now = dt.datetime.now(dt.UTC)
    with factory() as db:
        result = db.execute(delete(SessionToken).where(SessionToken.expires_at <= now))
        db.commit()
        return result.rowcount or 0


def _purge_old_snapshots(factory: sessionmaker[OrmSession]) -> int:
    """Delete workspace snapshots older than the retention window.

    Keeps the newest version per (user_id, slot) so the live state survives.
    Returns number of rows deleted.
    """
    cutoff = dt.datetime.now(dt.UTC) - dt.timedelta(days=_WORKSPACE_RETENTION_DAYS)
    with factory() as db:
        # Find the latest version for each user/slot pair
        latest = db.execute(
            select(
                WorkspaceSnapshot.user_id,
                WorkspaceSnapshot.slot,
                WorkspaceSnapshot.version.label("max_version"),
            )
            .group_by(
                WorkspaceSnapshot.user_id,
                WorkspaceSnapshot.slot,
            )
            .order_by(
                WorkspaceSnapshot.user_id,
                WorkspaceSnapshot.slot,
                WorkspaceSnapshot.version.desc(),
            )
        ).all()
        # Delete all snapshots older than cutoff, except the latest version
        # for each user/slot pair
        result = db.execute(
            delete(WorkspaceSnapshot).where(
                WorkspaceSnapshot.created_at < cutoff,
                ~(
                    WorkspaceSnapshot.user_id.in_(
                        [row.user_id for row in latest]
                    )
                    & WorkspaceSnapshot.slot.in_(
                        [row.slot for row in latest]
                    )
                    & WorkspaceSnapshot.version.in_(
                        [row.max_version for row in latest]
                    )
                ),
            )
        )
        db.commit()
        return result.rowcount or 0


def _cleanup_loop(engine: Engine) -> None:
    """Background task that periodically purges expired sessions and old snapshots."""
    factory = make_session_factory(engine)
    while True:
        try:
            sessions_deleted = _purge_expired_sessions(factory)
            snapshots_deleted = _purge_old_snapshots(factory)
            _log.info(
                "Cleanup: deleted %d sessions, %d snapshots",
                sessions_deleted,
                snapshots_deleted,
            )
        except Exception as e:
            _log.exception("Cleanup failed: %s", e)
        time.sleep(_CLEANUP_INTERVAL_SECONDS)


# Module-level handle for the background task.
_cleanup_thread: threading.Thread | None = None


def start_session_cleanup(engine: Engine) -> threading.Thread:
    """Start the background cleanup task. Call once at application startup."""
    global _cleanup_thread
    if _cleanup_thread is not None:
        raise RuntimeError("Cleanup task already running")
    _cleanup_thread = threading.Thread(
        target=_cleanup_loop,
        args=(engine,),
        daemon=True,
        name="session-cleanup",
    )
    _cleanup_thread.start()
    return _cleanup_thread


def stop_session_cleanup() -> None:
    """Stop the background cleanup task. Call on application shutdown."""
    global _cleanup_thread
    if _cleanup_thread is not None:
        _cleanup_thread.join(timeout=10)
        _cleanup_thread = None
