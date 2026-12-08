import pytest
from fastapi.testclient import TestClient

from server import auth
from server.app import create_app
from server.settings import Settings


@pytest.fixture()
def client():
    settings = Settings.from_env(
        {
            "DATABASE_URL": "sqlite:///:memory:",
            "REGISTRATION_ENABLED": "true",
            "COOKIE_SECURE": "false",
        }
    )
    with TestClient(create_app(settings)) as c:
        yield c


def test_oversized_body_rejected_before_parsing(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "big@example.com",
            "password": "longenough1",
            "pad": "x" * (2 * 1024 * 1024),
        },
    )
    assert response.status_code == 413
    assert response.headers.get("cache-control") == "no-store"


def test_oversized_chunked_body_rejected(client):
    chunks = (b"x" * 65536 for _ in range(17))
    response = client.post(
        "/api/auth/register",
        content=chunks,
        headers={"content-type": "application/json"},
    )
    assert response.status_code == 413


def test_deeply_nested_payload_rejected_before_handler(client):
    client.post(
        "/api/auth/register",
        json={"email": "deep@example.com", "password": "longenough1"},
    )
    payload = current = []
    for _ in range(40):
        child = []
        current.append(child)
        current = child
    response = client.put(
        "/api/workspace/main", json={"base_version": None, "payload": payload}
    )
    assert response.status_code == 422
    assert response.json() == {"detail": "Payload too deep"}
    assert client.get("/api/workspace/main/latest").status_code == 404


def test_cross_origin_post_rejected_without_cookie(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "csrf@example.com", "password": "longenough1"},
        headers={"Origin": "https://evil.example"},
    )
    assert response.status_code == 403
    assert response.headers.get("cache-control") == "no-store"
    assert "astrolab_session" not in response.cookies


def test_same_origin_post_allowed(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "same@example.com", "password": "longenough1"},
        headers={"Origin": "http://testserver"},
    )
    assert response.status_code == 201


def test_guard_rejections_do_not_consume_auth_limiter(client):
    client.app.state.auth_ip_limiter = auth.AttemptLimiter(1, 60)
    rejected = client.post(
        "/api/auth/register",
        json={"email": "guarded@example.com", "password": "longenough1"},
        headers={"Origin": "https://evil.example"},
    )
    assert rejected.status_code == 403
    allowed = client.post(
        "/api/auth/register",
        json={"email": "guarded@example.com", "password": "longenough1"},
    )
    assert allowed.status_code == 201


def test_preflight_allows_delete():
    settings = Settings.from_env(
        {
            "DATABASE_URL": "sqlite:///:memory:",
            "CORS_ORIGINS": "https://app.example",
            "COOKIE_SECURE": "false",
        }
    )
    with TestClient(create_app(settings)) as cors_client:
        response = cors_client.options(
            "/api/workspace/main",
            headers={
                "Origin": "https://app.example",
                "Access-Control-Request-Method": "DELETE",
            },
        )
    assert response.status_code == 200
    assert "DELETE" in response.headers.get("access-control-allow-methods", "")
