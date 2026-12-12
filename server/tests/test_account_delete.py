from typing import cast

from fastapi.testclient import TestClient
from httpx import Response

from server import auth
from server.db import make_session_factory
from server.models import SessionToken, User, WorkspaceSnapshot

PASSWORD = "longenough1"
EMAIL = "delete@example.com"


def register(client: TestClient, email: str = EMAIL) -> str:
    response = client.post(
        "/api/auth/register", json={"email": email, "password": PASSWORD}
    )
    assert response.status_code == 201, response.text
    return cast(str, response.cookies["astrolab_session"])


def login(client: TestClient, email: str = EMAIL) -> str:
    response = client.post(
        "/api/auth/login", json={"email": email, "password": PASSWORD}
    )
    assert response.status_code == 200, response.text
    return cast(str, response.cookies["astrolab_session"])


def delete(
    client: TestClient, password: str = PASSWORD, raw_token: str | None = None
) -> Response:
    headers = {"Cookie": f"astrolab_session={raw_token}"} if raw_token else None
    return cast(
        Response,
        client.request(
            "DELETE", "/api/auth/account", json={"password": password}, headers=headers
        ),
    )


def test_delete_account_requires_session(client):
    response = delete(client)
    assert response.status_code == 401


def test_delete_account_requires_password(client):
    register(client)
    response = client.request("DELETE", "/api/auth/account", json={})
    assert response.status_code == 422


def test_delete_account_rejects_wrong_password(client):
    register(client)
    response = delete(client, password="wrong-pass-1")
    assert response.status_code == 401
    assert client.get("/api/auth/me").status_code == 200
    with make_session_factory(client.app.state.engine)() as session:
        assert session.query(User).count() == 1
        assert session.query(SessionToken).count() == 1


def test_delete_account_revokes_all_sessions_and_deletes_data(client):
    raw_a = register(client)
    saved = client.put(
        "/api/workspace/main", json={"base_version": None, "payload": {"stars": 1}}
    )
    assert saved.status_code == 201, saved.text
    raw_b = login(client)
    engine = client.app.state.engine
    with make_session_factory(engine)() as session:
        assert session.query(SessionToken).count() == 2

    response = delete(client)

    assert response.status_code == 204
    assert response.content == b""
    set_cookie = response.headers["set-cookie"]
    assert 'astrolab_session=""' in set_cookie
    assert "Max-Age=0" in set_cookie
    assert client.get("/api/auth/me").status_code == 401
    with make_session_factory(engine)() as session:
        assert session.query(User).count() == 0
        assert session.query(SessionToken).count() == 0
        assert session.query(WorkspaceSnapshot).count() == 0
    for raw in (raw_a, raw_b):
        replay = client.get(
            "/api/auth/me", headers={"Cookie": f"astrolab_session={raw}"}
        )
        assert replay.status_code == 401


def test_second_delete_with_replayed_token_is_401(client):
    raw = register(client)
    assert delete(client).status_code == 204
    assert delete(client, raw_token=raw).status_code == 401


def test_delete_account_returns_429_when_argon2_busy(client):
    register(client)
    assert auth._argon2_semaphore.acquire(blocking=False)
    assert auth._argon2_semaphore.acquire(blocking=False)
    try:
        response = delete(client)
    finally:
        auth._argon2_semaphore.release()
        auth._argon2_semaphore.release()
    assert response.status_code == 429
