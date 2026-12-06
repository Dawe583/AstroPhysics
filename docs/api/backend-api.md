# Backend API Reference — AstroLab Server

> **Location:** `server/`  
> **Framework:** FastAPI + SQLAlchemy  
> **Authentication:** Cookie-based sessions (argon2 password hashing)  
> **OpenAPI:** Disabled in production (see `server/app.py`)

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
| `APP_SERVICE_NAME` | `astrophysics-server` | Service name |
| `APP_VERSION` | `0.1.0` | API version |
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

**Response (403 Forbidden):** Registration is disabled.

**Response (409 Conflict):** Email already registered.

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

Sets cookie: `astrolab_session` (HttpOnly, Secure, SameSite=Lax).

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
  "created_at": "2026-01-01T00:00:00"
}
```

**Response (409 Conflict):**
```json
{
  "detail": "Version conflict",
  "current_version": 42
}
```

**Validation:**
- `slot`: 1-64 chars, pattern `^[A-Za-z0-9._-]+$`
- `payload`: JSON serializable, max 512 KB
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
- `limit`: 1-100 (default 20)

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

All error responses follow:

```json
{
  "detail": "Error description"
}
```

### Status Code Summary

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (includes `current_version`) |
| 413 | Payload Too Large |
| 422 | Unprocessable Entity |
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
