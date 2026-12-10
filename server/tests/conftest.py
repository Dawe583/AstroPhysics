from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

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
    # Simulate a same-origin browser: unsafe requests carry Origin.
    return TestClient(create_app(settings), headers={"Origin": "http://testserver"})


@pytest.fixture()
def client():
    with make_client({"REGISTRATION_ENABLED": "true"}) as c:
        yield c
