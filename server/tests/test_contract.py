from fastapi.testclient import TestClient

from server import auth
from server.app import create_app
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


def register(client: TestClient, email: str = "contract@example.com") -> None:
    response = client.post(
        "/api/auth/register", json={"email": email, "password": "longenough1"}
    )
    assert response.status_code == 201, response.text


def history_count(client: TestClient, query: str) -> int:
    response = client.get(f"/api/workspace/hist/history?{query}")
    assert response.status_code == 200, response.text
    return len(response.json()["snapshots"])


def test_routing_and_auth_status_codes():
    with make_client() as client:
        assert client.get("/health").json() == {"status": "ok"}
        assert client.post("/health").status_code == 405
        assert client.get("/api/unknown").status_code == 404
        assert client.get("/openapi.json").status_code == 404
        assert client.get("/api/auth/me").status_code == 401
        assert client.post("/api/auth/logout").status_code == 401
        assert client.get("/api/workspace/main/latest").status_code == 401
        assert client.delete("/api/workspace/main").status_code == 401


def test_register_and_login_status_codes():
    with make_client({"REGISTRATION_ENABLED": "true"}) as client:
        register(client)
        duplicate = client.post(
            "/api/auth/register",
            json={"email": "contract@example.com", "password": "longenough1"},
        )
        assert duplicate.status_code == 409
        assert duplicate.json() == {"detail": "Email already registered"}
        assert client.get("/api/auth/me").status_code == 200
        assert client.post("/api/auth/logout").status_code == 204
        login = client.post(
            "/api/auth/login",
            json={"email": "contract@example.com", "password": "longenough1"},
        )
        assert login.status_code == 200
        wrong = client.post(
            "/api/auth/login",
            json={"email": "contract@example.com", "password": "wrong-pass-1"},
        )
        assert wrong.status_code == 401
        assert wrong.json() == {"detail": "Invalid credentials"}


def test_malformed_json_is_422_not_400():
    with make_client({"REGISTRATION_ENABLED": "true"}) as client:
        response = client.post(
            "/api/auth/register",
            content=b'{"email": ',
            headers={"content-type": "application/json"},
        )
        assert response.status_code == 422
        assert response.json()["detail"][0]["type"] == "json_invalid"
        invalid = client.post(
            "/api/auth/register", json={"email": "a@example.com", "password": "x"}
        )
        assert invalid.status_code == 422
        assert isinstance(invalid.json()["detail"], list)


def test_attempt_limit_returns_429_with_retry_after():
    with make_client({"REGISTRATION_ENABLED": "true"}) as client:
        client.app.state.auth_email_limiter = auth.AttemptLimiter(1, 60)
        register(client, "limit@example.com")
        wrong = {"email": "limit@example.com", "password": "wrong-pass-1"}
        assert client.post("/api/auth/login", json=wrong).status_code == 401
        limited = client.post("/api/auth/login", json=wrong)
        assert limited.status_code == 429
        assert limited.json() == {"detail": "Too many attempts"}
        assert limited.headers["retry-after"] == "60"


def test_workspace_status_codes():
    with make_client({"REGISTRATION_ENABLED": "true"}) as client:
        register(client)
        assert client.get("/api/workspace/main/latest").status_code == 404
        assert client.get("/api/workspace/bad!slot/latest").status_code == 422
        saved = client.put(
            "/api/workspace/main", json={"base_version": None, "payload": {"n": 1}}
        )
        assert saved.status_code == 201
        conflict = client.put(
            "/api/workspace/main", json={"base_version": 0, "payload": {"n": 2}}
        )
        assert conflict.status_code == 409
        assert conflict.json()["current_version"] == 1
        ghost = client.put(
            "/api/workspace/ghost", json={"base_version": 7, "payload": {}}
        )
        assert ghost.status_code == 409
        assert ghost.json() == {
            "detail": "Slot does not exist",
            "current_version": None,
        }
        too_large = client.put(
            "/api/workspace/main",
            json={"base_version": 1, "payload": {"blob": "x" * (512 * 1024)}},
        )
        assert too_large.status_code == 413
        assert too_large.json() == {"detail": "Payload too large"}
        oversized = client.post(
            "/api/auth/register",
            content=b"x" * (1024 * 1024 + 1),
            headers={"content-type": "application/json"},
        )
        assert oversized.status_code == 413
        assert oversized.json() == {"detail": "Request body too large"}
        too_deep = client.post(
            "/api/auth/login",
            content=("[" * 33 + "]" * 33).encode(),
            headers={"content-type": "application/json"},
        )
        assert too_deep.status_code == 422
        assert too_deep.json() == {"detail": "Payload too deep"}


def test_history_clamp_and_delete():
    with make_client({"REGISTRATION_ENABLED": "true"}) as client:
        register(client)
        for version in range(1, 4):
            saved = client.put(
                "/api/workspace/hist",
                json={
                    "base_version": None if version == 1 else version - 1,
                    "payload": {"v": version},
                },
            )
            assert saved.status_code == 201
        assert history_count(client, "limit=-5") == 1
        assert history_count(client, "limit=0") == 1
        assert history_count(client, "limit=2") == 2
        assert history_count(client, "limit=1000") == 3
        invalid_limit = client.get("/api/workspace/hist/history?limit=abc")
        assert invalid_limit.status_code == 422
        assert isinstance(invalid_limit.json()["detail"], list)
        assert client.delete("/api/workspace/hist").status_code == 204
        assert client.delete("/api/workspace/hist").status_code == 204
        assert client.delete("/api/workspace/bad!slot").status_code == 422
