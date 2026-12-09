"""Password hashing and session token helpers."""

from __future__ import annotations

import datetime as dt
import hashlib
import hmac
import math
import secrets
import threading
import time
from collections import deque
from functools import lru_cache

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

_hasher = PasswordHasher()

_ARGON2_PERMITS = 2
_argon2_semaphore = threading.BoundedSemaphore(_ARGON2_PERMITS)


class Argon2Busy(RuntimeError):
    pass


def hash_password(password: str) -> str:
    if not password or len(password) < 8:
        raise ValueError("password must be at least 8 characters")
    if not _argon2_semaphore.acquire(blocking=False):
        raise Argon2Busy
    try:
        return _hasher.hash(password)
    finally:
        _argon2_semaphore.release()


def verify_password(password: str, password_hash: str) -> bool:
    if not _argon2_semaphore.acquire(blocking=False):
        raise Argon2Busy
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False
    finally:
        _argon2_semaphore.release()


@lru_cache(maxsize=1)
def _make_dummy_hash() -> str:
    return _hasher.hash("dummy-password-for-login-timing")


def dummy_password_hash() -> str:
    return _make_dummy_hash()


AUTH_IP_MAX_ATTEMPTS = 30
AUTH_IP_WINDOW_SECONDS = 60.0
AUTH_EMAIL_MAX_ATTEMPTS = 5
AUTH_EMAIL_WINDOW_SECONDS = 900.0


class AttemptLimiter:
    def __init__(
        self, max_attempts: int, window_seconds: float, max_keys: int = 10_000
    ) -> None:
        self._max_attempts = max_attempts
        self._window_seconds = window_seconds
        self._max_keys = max_keys
        self._events: dict[str, deque[float]] = {}
        self._evictions = 0
        self._lock = threading.Lock()

    @property
    def evictions(self) -> int:
        with self._lock:
            return self._evictions

    def _prune(self, key: str, now: float) -> deque[float] | None:
        events = self._events.get(key)
        if events is None:
            return None
        cutoff = now - self._window_seconds
        while events and events[0] <= cutoff:
            events.popleft()
        if not events:
            del self._events[key]
            return None
        return events

    def _prune_all(self, now: float) -> None:
        for key in list(self._events):
            self._prune(key, now)

    def _bucket(self, key: str, now: float) -> deque[float]:
        events = self._prune(key, now)
        if events is not None:
            del self._events[key]
        else:
            if len(self._events) >= self._max_keys:
                self._prune_all(now)
            while len(self._events) >= self._max_keys:
                del self._events[next(iter(self._events))]
                self._evictions += 1
            events = deque()
        self._events[key] = events
        return events

    def allowed(self, key: str, now: float | None = None) -> bool:
        with self._lock:
            moment = time.monotonic() if now is None else now
            events = self._prune(key, moment)
            return events is None or len(events) < self._max_attempts

    def record(self, key: str, now: float | None = None) -> None:
        moment = time.monotonic() if now is None else now
        with self._lock:
            self._bucket(key, moment).append(moment)

    def try_record(self, key: str, now: float | None = None) -> bool:
        moment = time.monotonic() if now is None else now
        with self._lock:
            events = self._bucket(key, moment)
            if len(events) >= self._max_attempts:
                return False
            events.append(moment)
            return True

    def undo_last(self, key: str) -> None:
        with self._lock:
            events = self._events.get(key)
            if events is None:
                return
            events.pop()
            if not events:
                del self._events[key]

    def clear(self, key: str) -> None:
        with self._lock:
            self._events.pop(key, None)

    def retry_after(self, key: str, now: float | None = None) -> int:
        moment = time.monotonic() if now is None else now
        with self._lock:
            events = self._prune(key, moment)
            if events is None:
                return 0
            return max(1, math.ceil(events[0] + self._window_seconds - moment))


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
