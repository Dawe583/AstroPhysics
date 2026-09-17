from __future__ import annotations

import os
from dataclasses import dataclass, field
from urllib.parse import urlsplit


def _parse_origins(raw: str | None) -> tuple[str, ...]:
    if not raw:
        return ()
    origins = []
    for item in raw.split(","):
        origin = item.strip().rstrip("/")
        if origin:
            origins.append(origin)
    return tuple(dict.fromkeys(origins))


@dataclass(frozen=True)
class Settings:
    host: str = "127.0.0.1"
    port: int = 8000
    service_name: str = "astrophysics-server"
    version: str = "0.1.0"
    cors_origins: tuple[str, ...] = field(default_factory=tuple)
    database_url: str = "sqlite:///./astrolab.sqlite3"
    cookie_secure: bool = True
    session_hours: int = 24
    registration_enabled: bool = False

    def __post_init__(self) -> None:
        if not self.host.strip():
            raise ValueError("APP_HOST must not be empty")
        if not 1 <= self.port <= 65535:
            raise ValueError("APP_PORT must be between 1 and 65535")
        if not 1 <= self.session_hours <= 168:
            raise ValueError("SESSION_HOURS must be between 1 and 168")
        if not self.database_url.startswith(("sqlite:///", "postgresql+psycopg://")):
            raise ValueError("DATABASE_URL must use sqlite or postgresql+psycopg")
        for origin in self.cors_origins:
            parsed = urlsplit(origin)
            if (
                parsed.scheme not in {"http", "https"}
                or not parsed.hostname
                or parsed.username is not None
                or parsed.password is not None
                or parsed.path
                or "?" in origin
                or "#" in origin
                or "*" in origin
                or any(char.isspace() for char in origin)
                or "\\" in origin
                or origin.endswith(":")
            ):
                raise ValueError("CORS_ORIGINS must contain explicit HTTP(S) origins")
            if parsed.port is not None and not 1 <= parsed.port <= 65535:
                raise ValueError("CORS origin port must be between 1 and 65535")

    @classmethod
    def from_env(cls, env: dict[str, str] | None = None) -> Settings:
        source = os.environ if env is None else env
        return cls(
            host=source.get("APP_HOST", "127.0.0.1"),
            port=int(source.get("APP_PORT", "8000")),
            cors_origins=_parse_origins(source.get("CORS_ORIGINS")),
            database_url=source.get("DATABASE_URL", "sqlite:///./astrolab.sqlite3"),
            cookie_secure=source.get("COOKIE_SECURE", "true").lower() != "false",
            session_hours=int(source.get("SESSION_HOURS", "24")),
            registration_enabled=source.get("REGISTRATION_ENABLED", "false").lower()
            == "true",
        )
