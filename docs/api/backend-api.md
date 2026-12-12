# Backend API Reference — AstroLab Server

> **Location:** `server/`  
> **Framework:** FastAPI + SQLAlchemy  
> **Authentication:** Cookie-based sessions (argon2 password hashing)  
> **OpenAPI:** Disabled at runtime (`server/app.py`); the spec can still be generated in-process via `app.openapi()`.

## Quick Start

```bash
# Install
pip install -e .[server]

# Run
uvicorn server.app:create_app --factory --host 127.0.0.1 --port 8000

# Or use the entry point
astrophysics-server
```

## Environment Configuration

All settings via environment variables (`server/settings.py`):

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_HOST` | `127.0.0.1` | Bind address |
| `APP_PORT` | `8000` | Bind port (1-65535) |
| `CORS_ORIGINS` | *(empty)* | Comma-separated explicit HTTP(S) origins |
| `DATABASE_URL` | `sqlite:///./astrolab.sqlite3` | `sqlite:///...` or `postgresql+psycopg://...` |
| `COOKIE_SECURE` | `true` | Secure flag on the session cookie |
| `SESSION_HOURS` | `24` | Session duration (1-168) |
| `REGISTRATION_ENABLED` | `false` | Allow self-registration |

## Wire Conventions

- Same origin as the webapp; request and response bodies are JSON
  (`application/json`).
- Session cookie `astrolab_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`,
  `Max-Age=SESSION_HOURS*3600`, `Secure` unless `COOKIE_SECURE=false`. Set by
  register/login, cleared by logout/account delete.
- **Origin guard** (`RequestGuardMiddleware`, `server/app.py`): every
  `POST/PUT/PATCH/DELETE` passes it *before routing*. When a session cookie is
  present, a missing `Origin`/`Referer` or one that does not match the request
  host (or `CORS_ORIGINS`) is rejected with `403 {"detail": "Forbidden origin"}`.
  Without a session cookie, an absent `Origin`/`Referer` is allowed.
- **Body guard:** raw request body above 1 MiB → `413`; JSON nesting deeper
  than 32 → `422 {"detail": "Payload too deep"}`.
- Every response carries `Cache-Control: no-store`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
  `Cross-Origin-Opener-Policy: same-origin`, `Permissions-Policy` and a
  report-only Content-Security-Policy (`server/app.py`).
- `created_at` fields are ISO 8601 strings produced by
  `datetime.isoformat()`: SQLite (default) returns a naive value without an
  offset (`2026-01-01T00:00:00`), PostgreSQL returns an offset
  (`2026-01-01T00:00:00+00:00`). Clients must not assume an offset is present.

## Authentication Flow

### 1. Register (if enabled)

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "longenough1"
}
```

Request model `RegisterRequest`: `email` is trimmed and lowercased, must match
the server email regex and be ≤255 chars; `password` is 8-128 chars. Extra
JSON fields are ignored (OPEN `Q-API-EXTRA`).

**Response (201 Created):**
```json
{
  "email": "user@example.com"
}
```
Sets the session cookie.

**Response (403 Forbidden):** Registration is disabled
(`{"detail": "Registration is disabled"}`), or the request origin is not
allowed (`{"detail": "Forbidden origin"}`).

**Response (409 Conflict):** Email already registered.
```json
{
  "detail": "Email already registered"
}
```
This 409 uses the plain string shape; workspace 409s add a `current_version`
sibling (OPEN `Q-API-409`).

**Response (413 Content Too Large):** raw body above 1 MiB
(`{"detail": "Request body too large"}`).

**Response (422 Unprocessable Content):** validation list
(`{"detail": [{"type", "loc", "msg"}]}`) for a bad email, short/long password,
missing field or malformed JSON; `{"detail": "Payload too deep"}` for nesting
deeper than 32 (OPEN `Q-API-422`).

**Response (429 Too Many Requests):** IP attempt limit exceeded, or password
hashing is saturated; the `Retry-After` header holds the seconds to wait.

### 2. Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "longenough1"
}
```

Request model `LoginRequest`: same email rules; `password` is 1-128 chars
(shorter passwords are a `401`, not a `422`).

**Response (200 OK):**
```json
{
  "email": "user@example.com"
}
```

Sets cookie: `astrolab_session` (HttpOnly, Secure unless disabled,
SameSite=Lax, Path=/). Each successful login creates a new session token;
previous sessions stay valid.

**Response (401 Unauthorized):** Wrong credentials.
```json
{
  "detail": "Invalid credentials"
}
```

**Response (429 Too Many Requests):** IP (30/60 s) or email (5/900 s) attempt
limit exceeded, or password hashing is saturated; the `Retry-After` header
holds the seconds to wait.
```json
{
  "detail": "Too many attempts"
}
```

Also possible: `403` origin guard, `413` raw body, `422` validation list or
depth string (see Wire Conventions).

### 3. Logout

```http
POST /api/auth/logout
```

**Response (204 No Content):** Deletes the current session token and clears the
cookie. Other sessions of the same user stay valid. A second logout is
`401` (not idempotent from the client's point of view).

**Response (401 Unauthorized):** Not authenticated.

### 4. Get Current User

```http
GET /api/auth/me
```

**Response (200 OK):**
```json
{
  "email": "user@example.com"
}
```

**Response (401 Unauthorized):** Not authenticated. Three messages share the
status: `"Not authenticated"` (no cookie), `"Invalid or expired session"`
(unknown/expired token), `"Invalid session"` (token's user no longer exists).

### 5. Delete Account

```http
DELETE /api/auth/account
Content-Type: application/json

{
  "password": "longenough1"
}
```

Request model `DeleteAccountRequest`: `password` is 1-128 chars.

**Response (204 No Content):** Deletes the user (cascade: all session tokens and
all workspace snapshots) and clears the cookie. Irreversible.

**Response (401 Unauthorized):** Not authenticated, or wrong password
(`{"detail": "Invalid credentials"}`; the account is kept).

**Response (422 Unprocessable Content):** missing `password` (validation list).

**Response (429 Too Many Requests):** password hashing is saturated; retry
later (`Retry-After`).

---

## Workspace API

All endpoints require the session cookie (`401` otherwise). The slot is
validated after authentication, so an unauthenticated request with an invalid
slot still returns `401`; an empty slot segment or a slash inside the slot never
reaches the handler and returns `404 {"detail": "Not Found"}`. Slot rules:
1-64 chars, pattern `^[A-Za-z0-9._-]+$` (OPEN `Q-API-SLOT`).

### Save Snapshot

```http
PUT /api/workspace/{slot}
Content-Type: application/json

{
  "base_version": 42,
  "payload": {...}
}
```

Request model `SnapshotSaveRequest`: `base_version` (`int | null`, default
`null`) and `payload` (any JSON value, required).

**Response (201 Created):**
```json
{
  "slot": "main",
  "version": 43,
  "payload": {...},
  "created_at": "2026-01-01T00:00:00"
}
```

**Response (403 Forbidden):** `{"detail": "Too many slots"}`: creating a new
slot when the user already has 100 distinct slots (abuse bound; existing slots
are never blocked).

**Response (409 Conflict):** Two variants; `current_version` is always a
sibling of `detail`:

```json
{
  "detail": "Version conflict",
  "current_version": 42
}
```

```json
{
  "detail": "Slot does not exist",
  "current_version": null
}
```

The second variant is returned when `base_version` is set but the slot has no
snapshot yet. `base_version: null` on an existing slot is a `Version conflict`.
A concurrent insert race also returns `Version conflict` with the current
version (or `null`).

**Response (413 Content Too Large):** Two independent limits:

- `{"detail": "Request body too large"}`: the raw request body exceeds 1 MiB
  (request guard, before the handler runs).
- `{"detail": "Payload too large"}`: `payload` exceeds 512 KiB (524 288 bytes)
  after compact UTF-8 serialization (OPEN `Q-API-413MSG`).

**Response (422 Unprocessable Content):** Several shapes:

- `{"detail": [{"type": ..., "loc": ..., "msg": ...}]}`: request validation
  failed (missing `payload`, malformed JSON).
- `{"detail": "Invalid workspace slot"}`: the slot is empty, longer than 64
  chars, or contains characters outside the pattern.
- `{"detail": "Payload is not valid UTF-8 text"}`: the payload cannot be
  encoded as UTF-8.
- `{"detail": "Payload too deep"}`: JSON nesting deeper than 32 (request
  guard).

**Response (500 Internal Server Error):** `{"detail": "Snapshot missing"}`
(invariant violation after a successful commit) or
`{"detail": "Internal server error"}` (unhandled exception handler).

**Validation and idempotency:**
- `slot`: 1-64 chars, pattern `^[A-Za-z0-9._-]+$`
- `payload`: JSON serializable, max 512 KiB after compact UTF-8 serialization
- `base_version`: `null` for first save, must match current version for updates
- Not idempotent: replaying a successful PUT with the same `base_version`
  returns `409`. There is no `Idempotency-Key` support (OPEN
  `Q-IDEMPOTENCY-KEY`).
- Retention: after each save only the newest 100 versions of the slot are kept.

### Get Latest Snapshot

```http
GET /api/workspace/{slot}/latest
```

**Response (200 OK):**
```json
{
  "slot": "main",
  "version": 42,
  "payload": {...},
  "created_at": "2026-01-01T00:00:00"
}
```

**Response (404 Not Found):** No snapshot for this slot.
```json
{
  "detail": "No snapshot found"
}
```

**Response (422 Unprocessable Content):** Invalid slot
(`{"detail": "Invalid workspace slot"}`).

### Get Snapshot History

```http
GET /api/workspace/{slot}/history?limit=20
```

**Response (200 OK):**
```json
{
  "slot": "main",
  "snapshots": [
    {
      "version": 42,
      "size": 1234,
      "created_at": "2026-01-01T00:00:00"
    }
  ]
}
```

Newest version first; `size` is the stored payload length in bytes. No
offset/cursor/total (the 100-version retention bounds the list anyway).

**Query parameters:**
- `limit`: default 20, silently clamped to 1-100 (values below 1 become 1,
  values above 100 become 100). A non-integer value returns `422` with the
  validation-list shape:

```json
{
  "detail": [{"type": "int_parsing", "loc": ["query", "limit"], "msg": "..."}]
}
```

Clamp vs `ge=1, le=100` validation is OPEN `Q-API-PAGE`.

### Delete Slot Snapshots

```http
DELETE /api/workspace/{slot}
```

**Response (204 No Content):** Deletes all snapshot versions of the slot.
Idempotent: deleting a slot with no snapshots also returns `204` (no `404`).

**Response (401 Unauthorized):** Not authenticated.

**Response (422 Unprocessable Content):** Invalid slot
(`{"detail": "Invalid workspace slot"}`).

---

## Health Check

```http
GET /health
```

**Response (200 OK):**
```json
{
  "status": "ok"
}
```

## Internal Endpoints

### CSP report

```http
POST /api/csp-report
```

Receives Content-Security-Policy violation reports (legacy
`{"csp-report": {...}}` or the Reporting API array shape). The fields are
sanitized and logged; malformed bodies are ignored. Responds
`204 No Content` with an empty body (the shared request guard can still reject
the POST with 403/413/422 first). Not part of the OpenAPI schema
(`include_in_schema=False`); no authentication.

---

## Error Response Format

Error bodies have one of these shapes:

```json
{
  "detail": "Error description"
}
```

```json
{
  "detail": [
    {"type": "string_too_short", "loc": ["body", "password"], "msg": "..."}
  ]
}
```

```json
{
  "detail": "Version conflict",
  "current_version": 42
}
```

- `{"detail": "<string>"}`: the common shape, used by `HTTPException` and
  request-guard rejections.
- `{"detail": [{"type", "loc", "msg"}]}`: request validation, including
  malformed JSON. Entries never echo the submitted value.
- `{"detail": "<string>", "current_version": <int|null>}`: workspace `409`
  conflicts only. The register `409` uses the plain string shape (OPEN
  `Q-API-409`).

`429` responses also carry a `Retry-After` header with the number of seconds to
wait.

No endpoint returns `400`: malformed JSON is a `422`.

### Status Code Summary

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 401 | Unauthorized (missing, invalid or expired session; wrong login/delete password) |
| 403 | Forbidden (registration disabled, disallowed request origin, too many slots) |
| 404 | Not Found (unknown route, route miss, or no snapshot for the slot) |
| 405 | Method Not Allowed |
| 409 | Conflict: register uses `{detail}`; workspace uses `{detail, current_version}` |
| 413 | Content Too Large: 1 MiB raw request body, or 512 KiB serialized payload |
| 422 | Unprocessable Content: validation list, or a string `detail` for slot, UTF-8, depth errors |
| 429 | Too Many Requests (register/login/account delete; includes `Retry-After`) |
| 500 | Internal Server Error |

## Rate Limiting

`AttemptLimiter` (`server/auth.py`): IP bucket 30 attempts / 60 s, email bucket
5 attempts / 900 s. Register uses the IP bucket; login uses both (email bucket
cleared on success); account delete returns `429` only when Argon2 hashing is
saturated. `429` always has `{"detail": "Too many attempts"}` and
`Retry-After`.

## Open API Questions

These behaviors are documented as-is; changing them is a gated decision
(see the Q decision sheet, not decided here):

- **Q-API-422** - 422 `detail` is a list for Pydantic/malformed JSON but a
  string for slot/UTF-8/depth errors.
- **Q-API-409** - register 409 is `{detail}` while workspace 409 adds
  `current_version`.
- **Q-API-PUT** - PUT 409s bypass `HTTPException` (JSONResponse); the 201 schema
  is declared via `responses=` only.
- **Q-API-PAGE** - history `limit` is clamped, not validated.
- **Q-API-SLOT** - slot is checked manually after auth (string 422) instead of a
  `Path(pattern=...)` (list 422, before auth).
- **Q-API-OPENAPI** - the spec is disabled at runtime; keep or serve it.
- **Q-API-EXTRA** - unknown request fields are ignored (probed 201/200), not
  forbidden.
- **Q-API-413MSG** - two different 413 messages/limits coexist.
- **Q-IDEMPOTENCY-KEY** - no server-side idempotency key for mutations.

---

## Security

- **Passwords:** Argon2id hashing (argon2-cffi)
- **Tokens:** SHA-256 hashes stored, raw tokens never persisted
- **Sessions:** Time-limited (1-168 hours), revocable
- **CORS:** Explicit origin whitelist, no wildcards
- **Cookies:** HttpOnly, Secure, SameSite=Lax
- **CSRF:** SameSite cookie plus the Origin/Referer guard on unsafe methods

---

## Database Schema

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(512) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Session tokens
CREATE TABLE session_tokens (
    token_hash VARCHAR(64) PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

-- Workspace snapshots
CREATE TABLE workspace_snapshots (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    slot VARCHAR(64) NOT NULL,
    version BIGINT NOT NULL,
    payload BYTEA NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, slot, version)
);
```

---

## Testing

```bash
# Unit + integration tests
pytest tests server/tests -v

# Lint
ruff check server

# Type check (optional extra; not in CI)
pip install -e ".[server-check]"
mypy server
```

---

*Generated from source. For the client-side TypeScript, see [TypeScript API Reference](../typescript/typescript-api.md).*
