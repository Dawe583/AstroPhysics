from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import auth
from .db import dispose_engine, init_db, make_engine, make_session_factory
from .routes import auth_router, health_router
from .settings import Settings
from .workspace import workspace_router


# Module-level handle so the shutdown handler can reach the engine without
# depending on FastAPI's handler signature.
_APP_ENGINE: object = None


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings.from_env()
    app = FastAPI(
        title=settings.service_name,
        version=settings.version,
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    app.state.settings = settings
    app.state.engine = make_engine(settings)
    app.state.session_factory = make_session_factory(app.state.engine)
    init_db(app.state.engine)
    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=list(settings.cors_origins),
            allow_credentials=True,
            allow_methods=["GET", "POST", "OPTIONS"],
            allow_headers=["*"],
            max_age=600,
        )
    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(workspace_router)
    # Background cleanup of expired session tokens + orphaned workspace rows.
    app.state.cleanup_task = auth.start_session_cleanup(app.state.engine)
    app.add_event_handler("shutdown", _shutdown_cleanup)
    return app


def _shutdown_cleanup() -> None:
    """Tear down background cleanup and close pooled DB connections."""
    auth.stop_session_cleanup()
    dispose_engine(_APP_ENGINE)
