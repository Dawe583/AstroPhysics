import json
import re

from fastapi.testclient import TestClient
from sqlalchemy import event, select

from server.models import WorkspaceSnapshot


def register_and_get_client(client: TestClient, email: str) -> None:
    response = client.post(
        "/api/auth/register", json={"email": email, "password": "longenough1"}
    )
    assert response.status_code == 201, response.text


def save(client: TestClient, slot: str, base_version: int | None, payload: dict):
    return client.put(
        f"/api/workspace/{slot}",
        json={"base_version": base_version, "payload": payload},
    )


def test_latest_requires_session(client):
    response = client.get("/api/workspace/main/latest")
    assert response.status_code == 401


def test_save_requires_session(client):
    response = client.put(
        "/api/workspace/main", json={"base_version": None, "payload": {}}
    )
    assert response.status_code == 401


def test_history_requires_session(client):
    response = client.get("/api/workspace/main/history")
    assert response.status_code == 401


def test_save_and_fetch_latest_roundtrip(client):
    register_and_get_client(client, "ws@example.com")
    saved = save(client, "main", None, {"stars": 42})
    assert saved.status_code == 201, saved.text
    assert saved.json()["slot"] == "main"
    assert saved.json()["version"] == 1
    assert "created_at" in saved.json()

    latest = client.get("/api/workspace/main/latest")
    assert latest.status_code == 200
    body = latest.json()
    assert body["slot"] == "main"
    assert body["version"] == 1
    assert body["payload"] == {"stars": 42}
    assert body["created_at"] == saved.json()["created_at"]


def test_second_save_with_correct_base_version_bumps_version(client):
    register_and_get_client(client, "bump@example.com")
    first = save(client, "main", None, {"stars": 1})
    assert first.status_code == 201
    second = save(client, "main", 1, {"stars": 2})
    assert second.status_code == 201, second.text
    assert second.json()["version"] == 2
    latest = client.get("/api/workspace/main/latest")
    assert latest.json()["version"] == 2
    assert latest.json()["payload"] == {"stars": 2}


def test_stale_base_version_conflicts_with_current_version(client):
    register_and_get_client(client, "stale@example.com")
    assert save(client, "main", None, {"stars": 1}).status_code == 201
    assert save(client, "main", 1, {"stars": 2}).status_code == 201
    stale = save(client, "main", 1, {"stars": 3})
    assert stale.status_code == 409
    assert stale.json()["current_version"] == 2


def test_first_save_on_existing_slot_with_base_version_none_conflicts(client):
    register_and_get_client(client, "nocreate@example.com")
    assert save(client, "main", None, {"stars": 1}).status_code == 201
    conflict = save(client, "main", None, {"stars": 2})
    assert conflict.status_code == 409
    assert conflict.json()["current_version"] == 1


def test_base_version_on_missing_slot_conflicts(client):
    register_and_get_client(client, "ghost@example.com")
    response = save(client, "ghost", 7, {"stars": 0})
    assert response.status_code == 409
    assert response.json()["current_version"] is None


def test_latest_missing_slot_returns_404(client):
    register_and_get_client(client, "empty@example.com")
    response = client.get("/api/workspace/nothing/latest")
    assert response.status_code == 404
    assert response.json() == {"detail": "No snapshot found"}


def test_invalid_slots_rejected(client):
    register_and_get_client(client, "slots@example.com")
    for slot in ["%20%20", "a" * 65, "bad slot", "bad!slot"]:
        assert client.get(f"/api/workspace/{slot}/latest").status_code == 422
        assert save(client, slot, None, {}).status_code == 422
    assert client.get("/api/workspace/a%20b/latest").status_code == 422
    ok = save(client, "A-Z.09._-", None, {})
    assert ok.status_code == 201, ok.text


def test_payload_too_large_rejected(client):
    register_and_get_client(client, "big@example.com")
    big_payload = {"blob": "x" * (512 * 1024)}
    response = save(client, "main", None, big_payload)
    assert response.status_code == 413
    latest = client.get("/api/workspace/main/latest")
    assert latest.status_code == 404


def test_payload_json_serialization_roundtrip(client):
    register_and_get_client(client, "json@example.com")
    payload = {"nested": {"list": [1, 2.5, None, True]}, "text": "héllo ☃"}
    saved = save(client, "main", None, payload)
    assert saved.status_code == 201
    latest = client.get("/api/workspace/main/latest")
    assert latest.json()["payload"] == payload


def test_history_lists_versions_desc(client):
    register_and_get_client(client, "hist@example.com")
    for version in range(1, 6):
        response = save(
            client, "main", None if version == 1 else version - 1, {"v": version}
        )
        assert response.status_code == 201
    history = client.get("/api/workspace/main/history")
    assert history.status_code == 200
    body = history.json()
    assert body["slot"] == "main"
    versions = [item["version"] for item in body["snapshots"]]
    assert versions == [5, 4, 3, 2, 1]
    assert all(
        item["size"] == len(json.dumps({"v": v}, separators=(",", ":")).encode())
        for v, item in zip([1, 2, 3, 4, 5], reversed(body["snapshots"]), strict=True)
    )
    assert all("payload" not in item for item in body["snapshots"])
    assert all("created_at" in item for item in body["snapshots"])


def test_history_query_does_not_select_payload_blob(client):
    register_and_get_client(client, "histquery@example.com")
    origin = {"Origin": "http://testserver"}
    response = client.put(
        "/api/workspace/main",
        json={"base_version": None, "payload": {"v": 1}},
        headers=origin,
    )
    assert response.status_code == 201, response.text
    statements: list[str] = []

    def capture(_conn, _cursor, statement, _params, _context, _executemany):
        statements.append(statement)

    event.listen(client.app.state.engine, "before_cursor_execute", capture)
    try:
        history = client.get("/api/workspace/main/history")
    finally:
        event.remove(client.app.state.engine, "before_cursor_execute", capture)
    assert history.status_code == 200, history.text
    selects = [s for s in statements if "FROM workspace_snapshots" in s]
    assert selects
    for statement in selects:
        select_list = statement.split(" FROM ")[0]
        without_length = re.sub(
            r"length\([^)]*payload[^)]*\)", "", select_list, flags=re.IGNORECASE
        )
        assert "payload" not in without_length, statement


def test_history_limit_clamped(client):
    register_and_get_client(client, "clamp@example.com")
    for version in range(1, 6):
        response = save(
            client, "main", None if version == 1 else version - 1, {"v": version}
        )
        assert response.status_code == 201
    two = client.get("/api/workspace/main/history?limit=2").json()["snapshots"]
    assert [item["version"] for item in two] == [5, 4]
    assert len(client.get("/api/workspace/main/history").json()["snapshots"]) == 5
    huge = client.get("/api/workspace/main/history?limit=1000").json()["snapshots"]
    assert len(huge) == 5
    zero = client.get("/api/workspace/main/history?limit=0").json()["snapshots"]
    assert [item["version"] for item in zero] == [5]
    negative = client.get("/api/workspace/main/history?limit=-5").json()["snapshots"]
    assert len(negative) == 1


def test_version_counters_isolated_between_slots(client):
    register_and_get_client(client, "iso@example.com")
    assert save(client, "alpha", None, {"slot": "alpha"}).status_code == 201
    assert save(client, "beta", None, {"slot": "beta"}).status_code == 201
    assert save(client, "alpha", 1, {"slot": "alpha2"}).json()["version"] == 2
    assert save(client, "beta", 1, {"slot": "beta2"}).json()["version"] == 2
    assert client.get("/api/workspace/alpha/latest").json()["payload"] == {
        "slot": "alpha2"
    }
    assert client.get("/api/workspace/beta/latest").json()["payload"] == {
        "slot": "beta2"
    }


def test_snapshots_isolated_between_users(client):
    register_and_get_client(client, "user-a@example.com")
    client.post("/api/auth/logout")
    register_and_get_client(client, "user-b@example.com")
    assert save(client, "shared", None, {"owner": "b"}).status_code == 201
    client.post("/api/auth/logout")
    client.post(
        "/api/auth/login",
        json={"email": "user-a@example.com", "password": "longenough1"},
    )
    assert save(client, "shared", None, {"owner": "a"}).status_code == 201
    latest = client.get("/api/workspace/shared/latest")
    assert latest.json()["version"] == 1
    assert latest.json()["payload"] == {"owner": "a"}


def test_czech_payload_measured_as_utf8_not_escaped(client):
    register_and_get_client(client, "utf8@example.com")
    payload = {"blob": "á" * 200_000}
    utf8_size = len(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode()
    )
    assert utf8_size == 400_011
    saved = save(client, "main", None, payload)
    assert saved.status_code == 201, saved.text
    assert client.get("/api/workspace/main/latest").json()["payload"] == payload
    history = client.get("/api/workspace/main/history").json()["snapshots"]
    assert history[0]["size"] == utf8_size


def test_lone_surrogate_payload_rejected_without_poisoning_slot(client):
    register_and_get_client(client, "surr@example.com")
    body = b'{"base_version":null,"payload":{"s":"\\ud800"}}'
    response = client.put(
        "/api/workspace/main",
        content=body,
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422
    assert client.get("/api/workspace/main/latest").status_code == 404


def test_save_prunes_to_last_100_versions_per_slot(client):
    register_and_get_client(client, "prune@example.com")
    assert save(client, "other", None, {"v": 1}).status_code == 201
    for version in range(1, 104):
        base = None if version == 1 else version - 1
        assert save(client, "main", base, {"v": version}).status_code == 201
    with client.app.state.session_factory() as db:
        versions = db.scalars(
            select(WorkspaceSnapshot.version)
            .where(WorkspaceSnapshot.slot == "main")
            .order_by(WorkspaceSnapshot.version)
        ).all()
        other = db.scalars(
            select(WorkspaceSnapshot.version).where(WorkspaceSnapshot.slot == "other")
        ).all()
    assert versions == list(range(4, 104))
    assert other == [1]
    assert client.get("/api/workspace/main/latest").json()["version"] == 103


def test_prune_boundary_99_100_101_keeps_inclusive_window(client):
    register_and_get_client(client, "bound99100101@example.com")

    def versions() -> list[int]:
        response = client.get("/api/workspace/main/history?limit=100")
        assert response.status_code == 200, response.text
        return [item["version"] for item in response.json()["snapshots"]]

    for version in range(1, 99):
        response = save(
            client,
            "main",
            None if version == 1 else version - 1,
            {"v": version},
        )
        assert response.status_code == 201, response.text
        assert response.json()["version"] == version

    response = save(client, "main", 98, {"v": 99})
    assert response.status_code == 201, response.text
    assert response.json()["version"] == 99
    at_99 = versions()
    assert len(at_99) == 99
    assert min(at_99) == 1
    assert max(at_99) == 99
    assert at_99[0] == 99
    assert at_99[-1] == 1

    response = save(client, "main", 99, {"v": 100})
    assert response.status_code == 201, response.text
    assert response.json()["version"] == 100
    at_100 = versions()
    assert len(at_100) == 100
    assert min(at_100) == 1
    assert max(at_100) == 100
    assert at_100[0] == 100
    assert at_100[-1] == 1

    response = save(client, "main", 100, {"v": 101})
    assert response.status_code == 201, response.text
    assert response.json()["version"] == 101
    at_101 = versions()
    assert len(at_101) == 100
    assert min(at_101) == 2
    assert max(at_101) == 101
    assert at_101[0] == 101
    assert at_101[-1] == 2


def test_delete_slot_removes_history_and_is_idempotent(client):
    register_and_get_client(client, "del@example.com")
    assert save(client, "main", None, {"v": 1}).status_code == 201
    assert save(client, "main", 1, {"v": 2}).status_code == 201
    assert client.delete("/api/workspace/main").status_code == 204
    assert client.get("/api/workspace/main/latest").status_code == 404
    assert client.get("/api/workspace/main/history").json()["snapshots"] == []
    assert client.delete("/api/workspace/main").status_code == 204
