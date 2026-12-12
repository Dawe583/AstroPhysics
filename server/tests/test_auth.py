import datetime as dt
import threading

import pytest
from fastapi.testclient import TestClient

from server import auth
from server.app import create_app
from server.db import make_session_factory
from server.models import SessionToken
from server.settings import Settings
from server.tests.conftest import make_client


def test_health_still_ok(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_registration_disabled_by_default():
    with make_client() as client:
        response = client.post(
            "/api/auth/register",
            json={"email": "a@example.com", "password": "longenough1"},
        )
    assert response.status_code == 403


def test_register_login_me_logout_roundtrip(client):
    registered = client.post(
        "/api/auth/register",
        json={"email": "Nova@Example.com", "password": "longenough1"},
    )
    assert registered.status_code == 201, registered.text
    assert registered.json() == {"email": "nova@example.com"}
    assert "astrolab_session" in registered.cookies

    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json() == {"email": "nova@example.com"}

    logged_out = client.post("/api/auth/logout")
    assert logged_out.status_code == 204
    after = client.get("/api/auth/me")
    assert after.status_code == 401

    login = client.post(
        "/api/auth/login", json={"email": "nova@example.com", "password": "longenough1"}
    )
    assert login.status_code == 200
    assert login.json() == {"email": "nova@example.com"}
    assert client.get("/api/auth/me").json() == {"email": "nova@example.com"}


def test_register_rejects_duplicate_email(client):
    first = client.post(
        "/api/auth/register",
        json={"email": "dupe@example.com", "password": "longenough1"},
    )
    assert first.status_code == 201
    second = client.post(
        "/api/auth/register",
        json={"email": "dupe@example.com", "password": "longenough1"},
    )
    assert second.status_code == 409


def test_login_rejects_wrong_password(client):
    client.post(
        "/api/auth/register",
        json={"email": "pw@example.com", "password": "longenough1"},
    )
    response = client.post(
        "/api/auth/login", json={"email": "pw@example.com", "password": "wrong-pass-1"}
    )
    assert response.status_code == 401


def test_logout_requires_session(client):
    response = client.post("/api/auth/logout")
    assert response.status_code == 401


def test_logout_clears_session_cookie(client):
    registered = client.post(
        "/api/auth/register",
        json={"email": "logout-cookie@example.com", "password": "longenough1"},
    )
    assert registered.status_code == 201, registered.text
    logged_out = client.post("/api/auth/logout")
    assert logged_out.status_code == 204, logged_out.text
    set_cookie = logged_out.headers["set-cookie"]
    assert 'astrolab_session=""' in set_cookie
    assert "Max-Age=0" in set_cookie
    assert "Path=/" in set_cookie
    assert "HttpOnly" in set_cookie
    assert "SameSite=lax" in set_cookie
    assert client.get("/api/auth/me").status_code == 401


def test_me_requires_session(client):
    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_invalid_payloads_rejected(client):
    bad_password = client.post(
        "/api/auth/register", json={"email": "x@example.com", "password": "short"}
    )
    assert bad_password.status_code == 422
    bad_email = client.post(
        "/api/auth/register", json={"email": "not-an-email", "password": "longenough1"}
    )
    assert bad_email.status_code == 422


def test_expired_session_token_is_rejected(client):
    registered = client.post(
        "/api/auth/register",
        json={"email": "exp@example.com", "password": "longenough1"},
    )
    assert registered.status_code == 201
    raw_token = registered.cookies["astrolab_session"]
    token_hash = auth.hash_token(raw_token)
    engine = client.app.state.engine
    with make_session_factory(engine)() as session:
        row = session.get(SessionToken, token_hash)
        assert row is not None
        row.expires_at = dt.datetime.now(dt.UTC) - dt.timedelta(minutes=1)
        session.commit()
    response = client.get("/api/auth/me")
    assert response.status_code == 401
    relogin = client.post(
        "/api/auth/login", json={"email": "exp@example.com", "password": "longenough1"}
    )
    assert relogin.status_code == 200


def test_session_cookie_attributes():
    with make_client({"REGISTRATION_ENABLED": "true"}) as client:
        response = client.post(
            "/api/auth/register",
            json={"email": "cookie@example.com", "password": "longenough1"},
        )
    set_cookie = response.headers["set-cookie"]
    assert "HttpOnly" in set_cookie
    assert "Path=/" in set_cookie
    assert "SameSite=lax" in set_cookie
    assert "Secure" not in set_cookie  # COOKIE_SECURE=false in tests


def test_session_cookie_secure_by_default():
    # conftest.make_client forces COOKIE_SECURE=false (httpx will not resend
    # a Secure cookie over http), so build the app with the Settings default.
    # Only response headers are asserted: the jar cannot replay a Secure
    # cookie over the http test transport.
    settings = Settings.from_env(
        {
            "DATABASE_URL": "sqlite:///:memory:",
            "REGISTRATION_ENABLED": "true",
        }
    )
    assert settings.cookie_secure is True
    with TestClient(
        create_app(settings), headers={"Origin": "http://testserver"}
    ) as secure_client:
        registered = secure_client.post(
            "/api/auth/register",
            json={"email": "secure-default@example.com", "password": "longenough1"},
        )
        login = secure_client.post(
            "/api/auth/login",
            json={"email": "secure-default@example.com", "password": "longenough1"},
        )
        # The jar will not resend a Secure cookie over http, so present the
        # login token explicitly; assertions below are on raw headers.
        raw_token = login.cookies["astrolab_session"]
        logged_out = secure_client.post(
            "/api/auth/logout",
            headers={"Cookie": f"astrolab_session={raw_token}"},
        )
    assert registered.status_code == 201, registered.text
    assert login.status_code == 200, login.text
    assert logged_out.status_code == 204, logged_out.text
    for response in (registered, login):
        set_cookie = response.headers["set-cookie"]
        assert "Secure" in set_cookie
        assert "HttpOnly" in set_cookie
        assert "SameSite=lax" in set_cookie
    logout_cookie = logged_out.headers["set-cookie"]
    assert 'astrolab_session=""' in logout_cookie
    assert "Secure" in logout_cookie
    assert "HttpOnly" in logout_cookie
    assert "SameSite=lax" in logout_cookie
    assert "Max-Age=0" in logout_cookie


def test_password_hashing_roundtrip():
    digest = auth.hash_password("longenough1")
    assert digest != "longenough1"
    assert auth.verify_password("longenough1", digest)
    assert not auth.verify_password("other-pass-1", digest)


def test_session_token_stored_hashed(client):
    registered = client.post(
        "/api/auth/register",
        json={"email": "hash@example.com", "password": "longenough1"},
    )
    raw_token = registered.cookies["astrolab_session"]
    engine = client.app.state.engine
    with make_session_factory(engine)() as session:
        rows = session.query(SessionToken).all()
    assert len(rows) == 1
    assert rows[0].token_hash == auth.hash_token(raw_token)
    assert raw_token not in rows[0].token_hash


def test_validation_error_does_not_echo_password(client):
    response = client.post(
        "/api/auth/register", json={"email": "x@example.com", "password": "short"}
    )
    assert response.status_code == 422
    assert "input" not in response.text
    assert all("ctx" not in error for error in response.json()["detail"])


def test_login_rate_limited_after_repeated_failures(client):
    client.post(
        "/api/auth/register",
        json={"email": "rl@example.com", "password": "longenough1"},
    )
    client.app.state.auth_email_limiter = auth.AttemptLimiter(2, 60)
    for _ in range(2):
        response = client.post(
            "/api/auth/login",
            json={"email": "rl@example.com", "password": "wrong-pass-1"},
        )
        assert response.status_code == 401
    blocked = client.post(
        "/api/auth/login",
        json={"email": "rl@example.com", "password": "longenough1"},
    )
    assert blocked.status_code == 429
    assert "astrolab_session" not in blocked.cookies


def test_register_rate_limited_per_ip(client):
    client.app.state.auth_ip_limiter = auth.AttemptLimiter(1, 60)
    first = client.post(
        "/api/auth/register",
        json={"email": "a1@example.com", "password": "longenough1"},
    )
    second = client.post(
        "/api/auth/register",
        json={"email": "a2@example.com", "password": "longenough1"},
    )
    assert first.status_code == 201
    assert second.status_code == 429


def test_dummy_password_hash_is_cached_argon2id():
    dummy = auth.dummy_password_hash()
    assert dummy.startswith("$argon2id$")
    assert dummy == auth.dummy_password_hash()
    assert not auth.verify_password("longenough1", dummy)


def test_login_unknown_email_still_verifies_once(client, monkeypatch):
    calls: list[str] = []
    real_verify = auth.verify_password

    def spy(password: str, stored: str) -> bool:
        calls.append(stored)
        return real_verify(password, stored)

    monkeypatch.setattr(auth, "verify_password", spy)
    response = client.post(
        "/api/auth/login",
        json={"email": "ghost@example.com", "password": "longenough1"},
    )
    assert response.status_code == 401
    assert calls == [auth.dummy_password_hash()]


def test_argon2_busy_when_permits_exhausted():
    dummy = auth.dummy_password_hash()
    assert auth._argon2_semaphore.acquire(blocking=False)
    assert auth._argon2_semaphore.acquire(blocking=False)
    try:
        with pytest.raises(auth.Argon2Busy):
            auth.hash_password("longenough1")
        with pytest.raises(auth.Argon2Busy):
            auth.verify_password("longenough1", dummy)
    finally:
        auth._argon2_semaphore.release()
        auth._argon2_semaphore.release()


def test_login_returns_429_when_argon2_busy(client):
    client.post(
        "/api/auth/register",
        json={"email": "busy@example.com", "password": "longenough1"},
    )
    assert auth._argon2_semaphore.acquire(blocking=False)
    assert auth._argon2_semaphore.acquire(blocking=False)
    try:
        response = client.post(
            "/api/auth/login",
            json={"email": "busy@example.com", "password": "longenough1"},
        )
    finally:
        auth._argon2_semaphore.release()
        auth._argon2_semaphore.release()
    assert response.status_code == 429


def test_login_purges_expired_tokens(client):
    first = client.post(
        "/api/auth/register",
        json={"email": "purge1@example.com", "password": "longenough1"},
    )
    raw1 = first.cookies["astrolab_session"]
    second = client.post(
        "/api/auth/register",
        json={"email": "purge2@example.com", "password": "longenough1"},
    )
    raw2 = second.cookies["astrolab_session"]
    engine = client.app.state.engine
    with make_session_factory(engine)() as session:
        for raw in (raw1, raw2):
            row = session.get(SessionToken, auth.hash_token(raw))
            assert row is not None
            row.expires_at = dt.datetime.now(dt.UTC) - dt.timedelta(minutes=1)
        session.commit()
    login = client.post(
        "/api/auth/login",
        json={"email": "purge1@example.com", "password": "longenough1"},
    )
    assert login.status_code == 200
    with make_session_factory(engine)() as session:
        assert session.query(SessionToken).count() == 1


def test_attempt_limiter_window_expiry():
    limiter = auth.AttemptLimiter(2, 60.0)
    assert limiter.try_record("key", now=0.0)
    assert limiter.try_record("key", now=10.0)
    assert not limiter.try_record("key", now=30.0)
    assert limiter.try_record("key", now=60.0)
    assert not limiter.try_record("key", now=61.0)
    assert limiter.try_record("key", now=70.0)
    assert not limiter.try_record("key", now=71.0)
    assert limiter.allowed("key", now=131.0)


def test_attempt_limiter_retry_after():
    limiter = auth.AttemptLimiter(2, 60.0)
    assert limiter.retry_after("key", now=0.0) == 0
    limiter.record("key", now=10.0)
    assert limiter.retry_after("key", now=10.0) == 60
    assert limiter.retry_after("key", now=40.0) == 30
    assert limiter.retry_after("key", now=69.0) == 1
    assert limiter.retry_after("key", now=70.0) == 0


def test_attempt_limiter_try_record_is_atomic():
    limiter = auth.AttemptLimiter(5, 60.0)
    barrier = threading.Barrier(16)
    outcomes: list[bool] = []
    outcomes_lock = threading.Lock()

    def attempt() -> None:
        barrier.wait()
        result = limiter.try_record("key", now=100.0)
        with outcomes_lock:
            outcomes.append(result)

    threads = [threading.Thread(target=attempt) for _ in range(16)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    assert outcomes.count(True) == 5


def test_attempt_limiter_prunes_expired_keys_before_eviction():
    limiter = auth.AttemptLimiter(5, 10.0, max_keys=2)
    assert limiter.try_record("stale", now=0.0)
    assert limiter.try_record("live", now=5.0)
    assert limiter.try_record("new", now=11.0)
    assert limiter.evictions == 0
    assert limiter.retry_after("stale", now=11.0) == 0
    assert limiter.retry_after("live", now=11.0) == 4
    assert limiter.retry_after("new", now=11.0) == 10


def test_attempt_limiter_capacity_evicts_least_recently_used():
    limiter = auth.AttemptLimiter(5, 60.0, max_keys=2)
    assert limiter.try_record("a", now=0.0)
    assert limiter.try_record("b", now=1.0)
    assert limiter.try_record("a", now=2.0)
    assert limiter.evictions == 0
    assert limiter.try_record("c", now=3.0)
    assert limiter.evictions == 1
    assert limiter.retry_after("b", now=3.0) == 0
    assert limiter.retry_after("a", now=3.0) == 57
    assert limiter.retry_after("c", now=3.0) == 60


def test_attempt_limiter_victim_counter_survives_while_attempted():
    limiter = auth.AttemptLimiter(2, 60.0, max_keys=3)
    assert limiter.try_record("victim", now=0.0)
    assert limiter.try_record("victim", now=1.0)
    assert not limiter.try_record("victim", now=2.0)
    assert limiter.try_record("flood-1", now=3.0)
    assert limiter.try_record("flood-2", now=4.0)
    assert not limiter.try_record("victim", now=5.0)
    assert limiter.try_record("flood-3", now=6.0)
    assert limiter.evictions == 1
    assert limiter.retry_after("flood-1", now=6.0) == 0
    assert limiter.retry_after("victim", now=6.0) == 54
    assert not limiter.try_record("victim", now=7.0)


def test_register_rate_limit_response_has_retry_after(client):
    client.app.state.auth_ip_limiter = auth.AttemptLimiter(1, 60)
    first = client.post(
        "/api/auth/register",
        json={"email": "ra1@example.com", "password": "longenough1"},
    )
    second = client.post(
        "/api/auth/register",
        json={"email": "ra2@example.com", "password": "longenough1"},
    )
    assert first.status_code == 201
    assert second.status_code == 429
    assert 1 <= int(second.headers["Retry-After"]) <= 60
    assert "astrolab_session" not in second.cookies
