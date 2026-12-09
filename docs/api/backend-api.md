# Backend API Reference — AstroLab Server

> **Location:** `server/`  
> **Framework:** FastAPI + SQLAlchemy  
> **Authentication:** Cookie-based sessions (argon2 password hashing)  
> **OpenAPI:** Disabled unconditionally (`server/app.py`)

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

All settings via environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_HOST` | `127.0.0.1` | Bind address |
| `APP_PORT` | `8000` | Bind port |
| `CORS_ORIGINS` | *(empty)* | Comma-separated allowed origins |
| `DATABASE_URL` | `sqlite:///./astrolab.sqlite3` | Database URL |
| `COOKIE_SECURE` | `true` | Secure cookie flag |
| `SESSION_HOURS` | `24` | Session duration |
| `REGISTRATION_ENABLED` | `false` | Allow self-registration |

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

**Response (201 Created):**
```json
{
  "email": "user@example.com"
}
```

**Response (403 Forbidden):** Registration is disabled (`{"detail": "Registration is disabled"}`), or the request origin is not allowed (`{"detail": "Forbidden origin"}`).

**Response (409 Conflict):** Email already registered.

```json
{
  "detail": "Email already registered"
}
```

**Response (429 Too Many Requests):** Attempt limit exceeded; the `Retry-After` header holds the seconds to wait.

### 2. Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "longenough1"
}
```

**Response (200 OK):**
```json
{
  "email": "user@example.com"
}
```

Sets cookie: `astrolab_session` (HttpOnly, Secure, SameSite=Lax, Path=/).

**Response (401 Unauthorized):** Wrong credentials.

```json
{
  "detail": "Invalid credentials"
}
```

**Response (429 Too Many Requests):** Attempt limit exceeded; the `Retry-After` header holds the seconds to wait.

```json
{
  "detail": "Too many attempts"
}
```

### 3. Logout

```http
POST /api/auth/logout
```

**Response (204 No Content):** Deletes session token and clears cookie.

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

**Response (401 Unauthorized):** Not authenticated.

---

## Workspace API

All endpoints require the session cookie (`401` otherwise). The slot is validated after authentication, so an unauthenticated request with an invalid slot still returns `401`; an empty slot segment or a slash inside the slot never reaches the handler and returns `404`.

### Save Snapshot

```http
PUT /api/workspace/{slot}
Content-Type: application/json

{
  "base_version": 42,
  "payload": {...}
}
```

**Response (201 Created):**
```json
{
  "slot": "main",
  "version": 43,
  "created_at": "2026-01-01T00:00:00",
  "payload": {...}
}
```

**Response (409 Conflict):** Two variants; `current_version` is always a sibling of `detail`:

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

The second variant is returned when `base_version` is set but the slot has no snapshot yet.

**Response (413 Content Too Large):** Two independent limits:

- `{"detail": "Request body too large"}`: the raw request body exceeds 1 MiB (enforced by the request guard before the handler runs).
- `{"detail": "Payload too large"}`: `payload` exceeds 512 KiB after compact UTF-8 serialization.

**Response (422 Unprocessable Content):** Several shapes:

- `{"detail": [{"type": ..., "loc": ..., "msg": ...}]}`: request validation failed (missing `payload`, wrong field type, malformed JSON).
- `{"detail": "Invalid workspace slot"}`: the slot is empty, longer than 64 chars, or contains characters outside the pattern.
- `{"detail": "Payload is not valid UTF-8 text"}`: the payload cannot be encoded as UTF-8.

**Response (500 Internal Server Error):** Invariant violation after a successful commit (`{"detail": "Snapshot missing"}`).

**Validation:**
- `slot`: 1-64 chars, pattern `^[A-Za-z0-9._-]+$`
- `payload`: JSON serializable, max 512 KiB after compact UTF-8 serialization
- `base_version`: `null` for first save, must match current version for updates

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

**Response (422 Unprocessable Content):** Invalid slot (`{"detail": "Invalid workspace slot"}`).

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

**Query parameters:**
- `limit`: default 20, silently clamped to 1-100 (values below 1 become 1, values above 100 become 100). A non-integer value returns `422` with the validation-list shape:

```json
{
  "detail": [{"type": "int_parsing", "loc": ["query", "limit"], "msg": "..."}]
}
```

### Delete Slot Snapshots

```http
DELETE /api/workspace/{slot}
```

**Response (204 No Content):** Deletes all snapshot versions of the slot. Idempotent: deleting a slot with no snapshots also returns `204`.

**Response (401 Unauthorized):** Not authenticated.

**Response (422 Unprocessable Content):** Invalid slot (`{"detail": "Invalid workspace slot"}`).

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

---

## Error Response Format

Error bodies have one of three shapes:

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

- `{"detail": "<string>"}`: the common shape, used by `HTTPException` and request-guard rejections.
- `{"detail": [{"type", "loc", "msg"}]}`: request validation, including malformed JSON. Entries never echo the submitted value.
- `{"detail": "<string>", "current_version": <int|null>}`: workspace `409` conflicts only. The register `409` uses the plain string shape.

`429` responses also carry a `Retry-After` header with the number of seconds to wait.

No endpoint returns `400`: malformed JSON is a `422`.

### Status Code Summary

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 401 | Unauthorized (missing, invalid or expired session; wrong login credentials) |
| 403 | Forbidden (registration disabled, or disallowed request origin) |
| 404 | Not Found (unknown route, or no snapshot for the slot) |
| 405 | Method Not Allowed |
| 409 | Conflict: register uses `{detail}`; workspace uses `{detail, current_version}` |
| 413 | Content Too Large: 1 MiB raw request body, or 512 KiB serialized payload |
| 422 | Unprocessable Content: validation list, or a string `detail` for slot, UTF-8 or depth errors |
| 429 | Too Many Requests (auth endpoints; includes `Retry-After`) |
| 500 | Internal Server Error |

---

## Security

- **Passwords:** Argon2id hashing (argon2-cffi)
- **Tokens:** SHA-256 hashes stored, raw tokens never persisted
- **Sessions:** Time-limited (1-168 hours), revocable
- **CORS:** Explicit origin whitelist, no wildcards
- **Cookies:** HttpOnly, Secure, SameSite=Lax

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
