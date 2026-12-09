from fastapi.testclient import TestClient

from server.app import create_app
from server.settings import Settings


def test_health_ok():
    client = TestClient(create_app_from_env({}))
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_no_cors_configured_disallows_cross_origin():
    client = TestClient(create_app_from_env({}))
    response = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in response.headers


def test_cors_allows_only_configured_origin():
    client = TestClient(create_app_from_env({"CORS_ORIGINS": "https://app.example"}))
    allowed = client.get("/health", headers={"Origin": "https://app.example"})
    assert allowed.headers["access-control-allow-origin"] == "https://app.example"
    other = client.get("/health", headers={"Origin": "https://other.example"})
    assert "access-control-allow-origin" not in other.headers


def test_preflight_options():
    client = TestClient(create_app_from_env({"CORS_ORIGINS": "https://app.example"}))
    response = client.options(
        "/health",
        headers={
            "Origin": "https://app.example",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200


def create_app_from_env(env: dict[str, str]):
    merged = {"DATABASE_URL": "sqlite:///:memory:", "COOKIE_SECURE": "false", **env}
    return create_app(Settings.from_env(merged))
