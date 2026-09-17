import pytest

from server.settings import Settings, _parse_origins


def test_default_settings_bind_localhost():
    settings = Settings.from_env(env={})
    assert settings.host == "127.0.0.1"
    assert settings.port == 8000


def test_env_overrides():
    settings = Settings.from_env(
        env={
            "APP_HOST": "0.0.0.0",
            "APP_PORT": "9000",
            "CORS_ORIGINS": "https://a.example, https://b.example/",
        }
    )
    assert settings.host == "0.0.0.0"
    assert settings.port == 9000
    assert settings.cors_origins == ("https://a.example", "https://b.example")


def test_parse_origins_strips_and_dedupes():
    assert _parse_origins(" https://x.example/ , ,https://x.example") == (
        "https://x.example",
    )
    assert _parse_origins(None) == ()


@pytest.mark.parametrize("port", ["0", "65536", "-1", "abc"])
def test_invalid_port_is_rejected(port):
    with pytest.raises(ValueError):
        Settings.from_env({"APP_PORT": port})


@pytest.mark.parametrize(
    "origin",
    [
        "*",
        "https://*.example",
        "file://localhost",
        "https://app.example/path",
        "https://user:password@app.example",
        "https://app.example?token=secret",
        "https://app.example#fragment",
        "https://app.example:70000",
        "https://app.example:",
        "https://app .example",
    ],
)
def test_invalid_origin_is_rejected(origin):
    with pytest.raises(ValueError):
        Settings.from_env({"CORS_ORIGINS": origin})


def test_empty_host_is_rejected():
    with pytest.raises(ValueError):
        Settings.from_env({"APP_HOST": " "})


def test_environment_loading(monkeypatch):
    monkeypatch.setenv("APP_HOST", "localhost")
    monkeypatch.setenv("APP_PORT", "8123")
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5173")
    settings = Settings.from_env()
    assert settings.host == "localhost"
    assert settings.port == 8123
    assert settings.cors_origins == ("http://localhost:5173",)
