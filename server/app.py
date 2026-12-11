from __future__ import annotations

import json
import logging
from collections.abc import Awaitable, Callable
from urllib.parse import urlsplit

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import JSONResponse, Response
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .auth import (
    AUTH_EMAIL_MAX_ATTEMPTS,
    AUTH_EMAIL_WINDOW_SECONDS,
    AUTH_IP_MAX_ATTEMPTS,
    AUTH_IP_WINDOW_SECONDS,
    AttemptLimiter,
)
from .db import init_db, make_engine, make_session_factory
from .deps import SESSION_COOKIE
from .routes import auth_router, health_router
from .settings import Settings
from .workspace import workspace_router

_logger = logging.getLogger(__name__)

_MAX_BODY_BYTES = 1024 * 1024
_MAX_JSON_DEPTH = 32
_UNSAFE_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})
_CSP_REPORT_PATH = "/api/csp-report"
_CSP_SCRIPT_HASH = "'sha256-SZMTzv0ydx4279zJ9bnY9/FcYbpBgS71HeN6vMDigao='"
_CONTENT_SECURITY_POLICY = (
    "default-src 'self'; "
    f"script-src 'self' {_CSP_SCRIPT_HASH}; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self'; "
    "font-src 'self'; "
    "connect-src 'self'; "
    "frame-ancestors 'none'; "
    "base-uri 'self'; "
    "form-action 'self'; "
    "object-src 'none'; "
    f"report-uri {_CSP_REPORT_PATH}"
)
_CSP_FIELD_ALIASES = {
    "document-uri": ("document-uri", "documentURL"),
    "blocked-uri": ("blocked-uri", "blockedURL"),
    "effective-directive": ("effective-directive", "effectiveDirective"),
    "source-file": ("source-file", "sourceFile"),
    "line-number": ("line-number", "lineNumber"),
    "disposition": ("disposition",),
}


def _sanitize_csp_value(value: object, limit: int = 120) -> str:
    if not isinstance(value, (str, int)):
        return ""
    text = str(value)
    for separator in ("#", "?"):
        text = text.split(separator, 1)[0]
    return "".join(ch for ch in text if ch.isprintable())[:limit]


def _csp_report_bodies(payload: object) -> list[dict[str, object]]:
    if isinstance(payload, dict):
        legacy = payload.get("csp-report")
        return [legacy] if isinstance(legacy, dict) else []
    if isinstance(payload, list):
        return [
            item["body"]
            for item in payload
            if isinstance(item, dict)
            and item.get("type") == "csp-violation"
            and isinstance(item.get("body"), dict)
        ]
    return []


def _log_csp_reports(body: bytes) -> None:
    try:
        payload = json.loads(body)
    except (UnicodeDecodeError, ValueError):
        _logger.warning("csp-report unparseable bytes=%d", len(body))
        return
    for report in _csp_report_bodies(payload):
        fields = []
        for name, aliases in _CSP_FIELD_ALIASES.items():
            value = next((report[key] for key in aliases if key in report), None)
            if sanitized := _sanitize_csp_value(value):
                fields.append(f"{name}={sanitized!r}")
        _logger.warning("csp-report %s", " ".join(fields))


def _normalize_origin(value: str) -> str | None:
    parsed = urlsplit(value.strip())
    if (
        parsed.scheme not in {"http", "https"}
        or not parsed.netloc
        or parsed.username is not None
        or parsed.password is not None
    ):
        return None
    return f"{parsed.scheme.lower()}://{parsed.netloc.lower()}"


def _json_depth_exceeded(body: bytes, limit: int) -> bool:
    depth = 0
    in_string = False
    escaped = False
    for byte in body:
        if in_string:
            if escaped:
                escaped = False
            elif byte == 0x5C:
                escaped = True
            elif byte == 0x22:
                in_string = False
        elif byte == 0x22:
            in_string = True
        elif byte in (0x5B, 0x7B):
            depth += 1
            if depth > limit:
                return True
        elif byte in (0x5D, 0x7D):
            depth = max(0, depth - 1)
    return False


async def _send_json(send: Send, status_code: int, detail: str) -> None:
    payload = json.dumps({"detail": detail}).encode("utf-8")
    await send(
        {
            "type": "http.response.start",
            "status": status_code,
            "headers": [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(payload)).encode("ascii")),
            ],
        }
    )
    await send({"type": "http.response.body", "body": payload})


class RequestGuardMiddleware:
    def __init__(self, app: ASGIApp, cors_origins: tuple[str, ...]) -> None:
        self._app = app
        self._cors_origins = frozenset(
            origin
            for raw in cors_origins
            if (origin := _normalize_origin(raw)) is not None
        )

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope.get("method") not in _UNSAFE_METHODS:
            await self._app(scope, receive, send)
            return
        headers = {
            name.decode("latin-1").lower(): value.decode("latin-1")
            for name, value in scope.get("headers", [])
        }
        if not self._origin_allowed(scope, headers):
            await _send_json(send, status.HTTP_403_FORBIDDEN, "Forbidden origin")
            return
        declared = headers.get("content-length")
        if declared is not None:
            try:
                too_large = int(declared) > _MAX_BODY_BYTES
            except ValueError:
                too_large = False
            if too_large:
                await _send_json(
                    send, status.HTTP_413_CONTENT_TOO_LARGE, "Request body too large"
                )
                return
        body = bytearray()
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body.extend(message.get("body", b""))
            if len(body) > _MAX_BODY_BYTES:
                await _send_json(
                    send, status.HTTP_413_CONTENT_TOO_LARGE, "Request body too large"
                )
                return
            if not message.get("more_body", False):
                break
        if body and _json_depth_exceeded(bytes(body), _MAX_JSON_DEPTH):
            await _send_json(
                send, status.HTTP_422_UNPROCESSABLE_CONTENT, "Payload too deep"
            )
            return
        replayed = False

        async def receive_replay() -> Message:
            nonlocal replayed
            if not replayed:
                replayed = True
                return {
                    "type": "http.request",
                    "body": bytes(body),
                    "more_body": False,
                }
            return await receive()

        await self._app(scope, receive_replay, send)

    @staticmethod
    def _has_session_cookie(headers: dict[str, str]) -> bool:
        for part in headers.get("cookie", "").split(";"):
            name, separator, value = part.partition("=")
            if separator and name.strip() == SESSION_COOKIE and value.strip():
                return True
        return False

    def _origin_allowed(self, scope: Scope, headers: dict[str, str]) -> bool:
        origin = headers.get("origin")
        if origin is None:
            referer = headers.get("referer")
            if referer is None:
                return not self._has_session_cookie(headers)
            origin = _normalize_origin(referer)
            if origin is None:
                return False
        normalized = _normalize_origin(origin)
        if normalized is None:
            return False
        if normalized in self._cors_origins:
            return True
        host = headers.get("host")
        return host is not None and normalized == _normalize_origin(
            f"{scope.get('scheme', 'http')}://{host}"
        )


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
    app.state.auth_ip_limiter = AttemptLimiter(
        AUTH_IP_MAX_ATTEMPTS, AUTH_IP_WINDOW_SECONDS
    )
    app.state.auth_email_limiter = AttemptLimiter(
        AUTH_EMAIL_MAX_ATTEMPTS, AUTH_EMAIL_WINDOW_SECONDS
    )
    init_db(app.state.engine)
    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=list(settings.cors_origins),
            allow_credentials=True,
            allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            allow_headers=["*"],
            max_age=600,
        )
    app.add_middleware(RequestGuardMiddleware, cors_origins=settings.cors_origins)

    @app.exception_handler(RequestValidationError)
    async def validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            {
                "detail": [
                    {"type": error["type"], "loc": error["loc"], "msg": error["msg"]}
                    for error in exc.errors()
                ]
            },
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )

    @app.exception_handler(Exception)
    async def unhandled_error(request: Request, exc: Exception) -> JSONResponse:
        return JSONResponse(
            {"detail": "Internal server error"},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    @app.middleware("http")
    async def security_headers(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        try:
            response = await call_next(request)
        except Exception:
            response = JSONResponse(
                {"detail": "Internal server error"},
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=()"
        )
        response.headers["Content-Security-Policy-Report-Only"] = (
            _CONTENT_SECURITY_POLICY
        )
        return response

    @app.post(
        _CSP_REPORT_PATH,
        status_code=status.HTTP_204_NO_CONTENT,
        include_in_schema=False,
    )
    async def csp_report(request: Request) -> Response:
        _log_csp_reports(await request.body())
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(workspace_router)
    return app
