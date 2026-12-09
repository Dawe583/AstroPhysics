from fastapi.testclient import TestClient

from server.app import create_app
from server.settings import Settings


_SECURITY_HEADERS = {
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "cross-origin-opener-policy": "same-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
}


def test_health_ok():
    client = TestClient(create_app_from_env({}))
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_security_headers_on_success_and_error_responses():
    client = TestClient(create_app_from_env({}))
    responses = {
        "health": client.get("/health"),
        "not_found": client.get("/missing"),
        "forbidden": client.post("/health", headers={"Origin": "https://evil.example"}),
        "validation": client.post("/api/auth/login", json={}),
    }
    assert responses["forbidden"].status_code == 403
    assert responses["validation"].status_code == 422
    for name, response in responses.items():
        for header, value in _SECURITY_HEADERS.items():
            assert response.headers[header] == value, (name, header)
    assert "strict-transport-security" not in responses["health"].headers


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
