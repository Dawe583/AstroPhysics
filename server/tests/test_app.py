import base64
import hashlib
import json
import logging
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from server import workspace
from server.app import create_app
from server.settings import Settings

_SECURITY_HEADERS = {
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "cross-origin-opener-policy": "same-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
}
_CSP_HEADER = "content-security-policy-report-only"
_INDEX_HTML = Path(__file__).resolve().parents[2] / "webapp" / "index.html"


def _parse_policy(value: str) -> dict[str, tuple[str, ...]]:
    directives: dict[str, tuple[str, ...]] = {}
    for part in value.split(";"):
        tokens = part.split()
        if tokens:
            directives[tokens[0]] = tuple(tokens[1:])
    return directives


def _csp_policy(client: TestClient) -> dict[str, tuple[str, ...]]:
    response = client.get("/health")
    assert response.status_code == 200
    assert "content-security-policy" not in response.headers
    return _parse_policy(response.headers[_CSP_HEADER])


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


def test_unhandled_exception_returns_generic_500_with_security_headers(monkeypatch):
    app = create_app_from_env({"REGISTRATION_ENABLED": "true"})
    setup_client = TestClient(app)
    origin = {"Origin": "http://testserver"}
    registered = setup_client.post(
        "/api/auth/register",
        json={"email": "boom@example.com", "password": "longenough1"},
        headers=origin,
    )
    assert registered.status_code == 201, registered.text
    token = registered.cookies["astrolab_session"]
    saved = setup_client.put(
        "/api/workspace/main",
        json={"base_version": None, "payload": {"v": 1}},
        headers={**origin, "Cookie": f"astrolab_session={token}"},
    )
    assert saved.status_code == 201, saved.text

    def boom(_created_at):
        raise RuntimeError("secret-db-detail SELECT payload FROM workspace_snapshots")

    monkeypatch.setattr(workspace, "_iso", boom)
    client = TestClient(app, raise_server_exceptions=False)
    response = client.get(
        "/api/workspace/main/latest",
        headers={"Cookie": f"astrolab_session={token}"},
    )
    assert response.status_code == 500
    assert response.json() == {"detail": "Internal server error"}
    assert "secret-db-detail" not in response.text
    assert "workspace_snapshots" not in response.text
    for header, value in _SECURITY_HEADERS.items():
        assert response.headers[header] == value, header


def test_csp_report_only_policy():
    policy = _csp_policy(TestClient(create_app_from_env({})))
    assert policy["default-src"] == ("'self'",)
    assert policy["script-src"][0] == "'self'"
    assert policy["script-src"][1].startswith("'sha256-")
    assert policy["style-src"] == ("'self'", "'unsafe-inline'")
    assert policy["img-src"] == ("'self'",)
    assert policy["font-src"] == ("'self'",)
    assert policy["connect-src"] == ("'self'",)
    assert policy["frame-ancestors"] == ("'none'",)
    assert policy["base-uri"] == ("'self'",)
    assert policy["form-action"] == ("'self'",)
    assert policy["object-src"] == ("'none'",)
    assert policy["report-uri"] == ("/api/csp-report",)


def test_csp_report_only_header_on_error_responses():
    client = TestClient(create_app_from_env({}))
    responses = [
        client.get("/missing"),
        client.post("/health", headers={"Origin": "https://evil.example"}),
        client.post("/api/auth/login", json={}),
    ]
    assert [response.status_code for response in responses] == [404, 403, 422]
    for response in responses:
        assert _CSP_HEADER in response.headers
        assert "content-security-policy" not in response.headers


def test_csp_script_hash_matches_inline_bootstrap():
    if not _INDEX_HTML.is_file():
        pytest.skip("webapp/index.html not available")
    html = _INDEX_HTML.read_text(encoding="utf-8")
    start = html.index("<script>") + len("<script>")
    inline = html[start : html.index("</script>", start)]
    digest = base64.b64encode(hashlib.sha256(inline.encode()).digest()).decode()
    policy = _csp_policy(TestClient(create_app_from_env({})))
    assert f"'sha256-{digest}'" in policy["script-src"]


def test_csp_report_logs_sanitized_legacy_report(caplog):
    client = TestClient(create_app_from_env({}))
    report = {
        "csp-report": {
            "document-uri": "https://app.example/notes?email=user@example.com#top",
            "blocked-uri": "https://tracker.example/pixel.js?token=secret",
            "effective-directive": "script-src-elem",
            "source-file": "https://app.example/assets/app.js",
            "line-number": 42,
            "disposition": "report",
            "original-policy": "default-src *",
            "script-sample": "alert(document.cookie)",
        }
    }
    with caplog.at_level(logging.WARNING):
        response = client.post(
            "/api/csp-report",
            content=json.dumps(report),
            headers={"Content-Type": "application/csp-report"},
        )
    assert response.status_code == 204
    assert response.content == b""
    logged = caplog.text
    assert "document-uri='https://app.example/notes'" in logged
    assert "effective-directive='script-src-elem'" in logged
    assert "line-number='42'" in logged
    assert "user@example.com" not in logged
    assert "token=secret" not in logged
    assert "alert(document.cookie)" not in logged
    assert "original-policy" not in logged


def test_csp_report_accepts_report_to_shape(caplog):
    client = TestClient(create_app_from_env({}))
    payload = [
        {
            "type": "csp-violation",
            "age": 3,
            "url": "https://app.example/",
            "user_agent": "Mozilla/5.0",
            "body": {
                "documentURL": "https://app.example/dashboard",
                "blockedURL": "inline",
                "effectiveDirective": "style-src-elem",
                "disposition": "report",
                "sample": "color: red",
            },
        }
    ]
    with caplog.at_level(logging.WARNING):
        response = client.post(
            "/api/csp-report",
            content=json.dumps(payload),
            headers={"Content-Type": "application/reports+json"},
        )
    assert response.status_code == 204
    assert "effective-directive='style-src-elem'" in caplog.text
    assert "Mozilla/5.0" not in caplog.text


def test_csp_report_ignores_malformed_payload(caplog):
    client = TestClient(create_app_from_env({}))
    with caplog.at_level(logging.WARNING):
        response = client.post("/api/csp-report", content=b"{not json")
    assert response.status_code == 204
    assert "csp-report unparseable" in caplog.text


def create_app_from_env(env: dict[str, str]) -> FastAPI:
    merged = {"DATABASE_URL": "sqlite:///:memory:", "COOKIE_SECURE": "false", **env}
    return create_app(Settings.from_env(merged))
