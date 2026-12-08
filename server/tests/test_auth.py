import datetime as dt

import pytest
from fastapi.testclient import TestClient

from server import auth
from server.app import create_app
from server.db import make_session_factory
from server.models import SessionToken
from server.settings import Settings


def make_client(env: dict[str, str] | None = None) -> TestClient:
    settings = Settings.from_env(
        {
            "DATABASE_URL": "sqlite:///:memory:",
            **(env or {}),
            "COOKIE_SECURE": "false",
        }
    )
    return TestClient(create_app(settings))


@pytest.fixture()
def client():
    with make_client({"REGISTRATION_ENABLED": "true"}) as c:
        yield c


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
