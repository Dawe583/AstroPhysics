"""Test suite for the workspace sync feature."""

import pytest
from fastapi.testclient import TestClient

from server.app import create_app
from server.settings import Settings


def make_test_settings() -> Settings:
    """Create test settings with in-memory DB and registration enabled."""
    return Settings(
        host="127.0.0.1",
        port=8001,
        service_name="test-server",
        version="0.1.0-test",
        cors_origins=(),
        database_url="sqlite:///:memory:",
        cookie_secure=False,
        session_hours=24,
        registration_enabled=True,
    )


def make_test_client(settings: Settings) -> TestClient:
    """Create a TestClient with given settings."""
    # Simulate a same-origin browser: unsafe requests carry Origin.
    return TestClient(create_app(settings), headers={"Origin": "http://testserver"})


@pytest.fixture
def client():
    """Create a test client with test settings."""
    settings = make_test_settings()
    return make_test_client(settings)


@pytest.fixture
def registered_user(client):
    """Register a test user and return the client with auth cookie."""
    # Register user
    register_resp = client.post(
        "/api/auth/register",
        json={"email": "testuser@example.com", "password": "longenough1"},
    )
    assert register_resp.status_code == 201
    # Login to get cookie
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "testuser@example.com", "password": "longenough1"},
    )
    assert login_resp.status_code == 200
    # Extract cookie
    cookie_header = login_resp.headers.get("set-cookie")
    assert cookie_header is not None
    # Return client with cookie
    return client, cookie_header


def test_save_and_latest_success(client, registered_user):
    """Test successful save and fetch of latest snapshot."""
    client, cookie = registered_user
    slot = "main"
    payload = {"weeks": 3, "projects": ["Astro", "Physics"]}

    # Save snapshot
    save_resp = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": None, "payload": payload},
        headers={"Cookie": cookie},
    )
    assert save_resp.status_code == 201
    data = save_resp.json()
    assert data["slot"] == slot
    assert data["version"] == 1
    assert "created_at" in data
    assert data["payload"] == payload

    # Fetch latest
    latest_resp = client.get(
        f"/api/workspace/{slot}/latest",
        headers={"Cookie": cookie},
    )
    assert latest_resp.status_code == 200
    latest_data = latest_resp.json()
    assert latest_data["slot"] == slot
    assert latest_data["version"] == 1
    assert latest_data["payload"] == payload


def test_version_conflict(client, registered_user):
    """Test that version conflict is detected and handled."""
    client, cookie = registered_user
    slot = "conflict_slot"

    # First save
    payload1 = {"value": 1}
    resp1 = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": None, "payload": payload1},
        headers={"Cookie": cookie},
    )
    assert resp1.status_code == 201
    version1 = resp1.json()["version"]

    # Try to save with wrong base_version (should conflict)
    payload2 = {"value": 2}
    conflict_resp = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": version1 - 1, "payload": payload2},
        headers={"Cookie": cookie},
    )
    assert conflict_resp.status_code == 409
    assert conflict_resp.json()["detail"] == "Version conflict"
    assert conflict_resp.json()["current_version"] == version1

    # Now try again with correct base_version
    correct_resp = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": version1, "payload": payload2},
        headers={"Cookie": cookie},
    )
    assert correct_resp.status_code == 201
    assert correct_resp.json()["version"] == version1 + 1


def test_payload_size_limit(client, registered_user):
    """Test that payload size limit is enforced."""
    client, cookie = registered_user
    slot = "large_payload"

    # Create payload exceeding 512KB
    large_payload = "x" * (512 * 1024 + 1)  # 512KB + 1 byte

    save_resp = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": None, "payload": large_payload},
        headers={"Cookie": cookie},
    )
    assert save_resp.status_code == 413
    assert "Payload too large" in save_resp.text


def test_invalid_slot(client, registered_user):
    """Test that invalid slot names are rejected."""
    client, cookie = registered_user
    invalid_slots = [
        "invalid slot",  # space
        "a" * 65,  # too long
        "bad!slot",  # special char
        "%20%20",  # encoded space
        "a" * 64 + ".",  # ends with dot (if not allowed)
    ]

    for slot in invalid_slots:
        resp = client.put(
            f"/api/workspace/{slot}",
            json={"base_version": None, "payload": {}},
            headers={"Cookie": cookie},
        )
        assert resp.status_code == 422, f"Failed for slot {slot}"


def test_missing_slot_404(client, registered_user):
    """Test that non-existent slot returns 404."""
    client, cookie = registered_user
    resp = client.get("/api/workspace/nonexistent/latest", headers={"Cookie": cookie})
    assert resp.status_code == 404
    assert resp.json()["detail"] == "No snapshot found"


def test_history_limit_and_ordering(client, registered_user):
    """Test history endpoint limit and ordering."""
    client, cookie = registered_user
    slot = "history_test"
    base_version = None

    # Create 5 snapshots with correct base_version
    for i in range(1, 6):
        payload = {"snapshot": i}
        resp = client.put(
            f"/api/workspace/{slot}",
            json={"base_version": base_version, "payload": payload},
            headers={"Cookie": cookie},
        )
        assert resp.status_code == 201
        # Update base_version to the latest version for next iteration
        base_version = resp.json()["version"]

    # Fetch history with limit=2
    history_resp = client.get(
        f"/api/workspace/{slot}/history?limit=2",
        headers={"Cookie": cookie},
    )
    assert history_resp.status_code == 200
    history_data = history_resp.json()
    assert len(history_data["snapshots"]) == 2
    # Should be latest versions (5,4)
    versions = [item["version"] for item in history_data["snapshots"]]
    assert versions == [5, 4]


def test_unauthenticated_access(client):
    """Test that unauthenticated requests are rejected."""
    # Try to fetch latest without auth
    resp = client.get("/api/workspace/main/latest")
    assert resp.status_code == 401

    # Try to save without auth
    resp = client.put(
        "/api/workspace/main",
        json={"base_version": None, "payload": {}},
    )
    assert resp.status_code == 401


def test_conflict_resolution_flow(client, registered_user):
    """Test full conflict resolution flow."""
    client, cookie = registered_user
    slot = "resolution_test"

    # First save
    payload1 = {"value": 1}
    resp1 = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": None, "payload": payload1},
        headers={"Cookie": cookie},
    )
    assert resp1.status_code == 201
    version1 = resp1.json()["version"]

    # Simulate conflict by using stale base_version
    payload2 = {"value": 2}
    conflict_resp = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": version1 - 1, "payload": payload2},
        headers={"Cookie": cookie},
    )
    assert conflict_resp.status_code == 409
    current_version = conflict_resp.json()["current_version"]
    assert current_version == version1

    # Now push with correct version
    correct_resp = client.put(
        f"/api/workspace/{slot}",
        json={"base_version": current_version, "payload": payload2},
        headers={"Cookie": cookie},
    )
    assert correct_resp.status_code == 201
    assert correct_resp.json()["version"] == version1 + 1
