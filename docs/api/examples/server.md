# API Examples — Server (FastAPI)

Complete request/response examples for all server endpoints.

`created_at` values are illustrative: the server returns `datetime.isoformat()` from the database, so SQLite yields a naive value (no offset) while PostgreSQL yields `+00:00`.

---

## Health Check

### Request
```bash
curl -X GET http://localhost:8000/health
```

### Response (200)
```json
{
  "status": "ok"
}
```

---

## Authentication

### Register

#### Request
```bash
curl -X POST http://localhost:8000/api/auth/register   -H "Content-Type: application/json"   -d '{"email": "user@example.com", "password": "securepassword123"}'
```

#### Response (201)
```json
{
  "email": "user@example.com"
}
```

#### Errors
- **403** — Registration disabled (`REGISTRATION_ENABLED=false`) or disallowed origin (`Forbidden origin`)
- **409** — Email already exists (`{"detail": "Email already registered"}`)
- **413** — Raw request body > 1 MiB (`Request body too large`)
- **422** — Validation list (invalid email format, password < 8 or > 128 chars, missing field, malformed JSON) or `{"detail": "Payload too deep"}`
- **429** — Attempt limit exceeded; `Retry-After` header holds the seconds to wait

---

### Login

#### Request
```bash
curl -X POST http://localhost:8000/api/auth/login   -H "Content-Type: application/json"   -d '{"email": "user@example.com", "password": "securepassword123"}'   -c cookies.txt
```

#### Response (200)
```json
{
  "email": "user@example.com"
}
```
*Sets cookie: `astrolab_session` (HttpOnly, SameSite=Lax, Path=/, Max-Age=SESSION_HOURS*3600, Secure unless `COOKIE_SECURE=false`)*

#### Errors
- **401** — Invalid credentials
- **422** — Validation list (invalid email format, password > 128 chars, missing field) or `{"detail": "Payload too deep"}`
- **429** — IP (30/60 s) or email (5/900 s) attempt limit; `Retry-After` header holds the seconds to wait

---

### Logout

#### Request
```bash
curl -X POST http://localhost:8000/api/auth/logout   -H "Origin: http://localhost:8000"   -b cookies.txt
```

#### Response (204)
*No content. Clears cookie and deletes the current session token. Other sessions stay valid; a second logout is `401`.*

---

### Get Current User

#### Request
```bash
curl -X GET http://localhost:8000/api/auth/me   -b cookies.txt
```

#### Response (200)
```json
{
  "email": "user@example.com"
}
```

#### Errors
- **401** — Not authenticated (missing/invalid/expired cookie): `Not authenticated`, `Invalid or expired session` or `Invalid session`

---

### Delete Account

#### Request
```bash
curl -X DELETE http://localhost:8000/api/auth/account   -H "Content-Type: application/json"   -H "Origin: http://localhost:8000"   -b cookies.txt   -d '{"password": "securepassword123"}'
```

#### Response (204)
*No content. Deletes the user with all sessions and workspace snapshots, clears the cookie. Irreversible.*

#### Errors
- **401** — Not authenticated, or wrong password (`{"detail": "Invalid credentials"}`; account kept)
- **422** — Missing `password` (validation list)
- **429** — Password hashing saturated; `Retry-After` header

---

## Workspace Sync

Slot validation: `^[A-Za-z0-9._-]+$`, 1–64 chars, checked *after* authentication (`401` wins; an empty segment or a slash is a route miss → `404`).
Payload limit: 512 KiB (524 288 B) after compact UTF-8 serialization; raw body limit 1 MiB. All endpoints require the session cookie.

---

### Save Snapshot (PUT)

#### Request
```bash
curl -X PUT http://localhost:8000/api/workspace/main   -H "Content-Type: application/json"   -H "Origin: http://localhost:8000"   -b cookies.txt   -d '{
    "base_version": 42,
    "payload": {
      "weeks": [
        {"id": 1, "number": "01", "title": "Foundations", "topic": "Math/Physics", "goal": "Units, calculus", "status": "done"}
      ],
      "projects": [
        {"id": "p1", "number": "P01", "name": "Orbital Simulator", "description": "Kepler + perturbations", "status": "active", "priority": "high", "progress": 0.3, "tags": ["python", "orbital"], "links": []}
      ],
      "notes": [],
      "tasks": []
    }
  }'
```

#### Response (201)
```json
{
  "slot": "main",
  "version": 43,
  "payload": { ... },
  "created_at": "2026-01-15T10:30:00.000000+00:00"
}
```

#### Errors
- **401** — Not authenticated
- **403** — `{"detail": "Too many slots"}` (100 distinct slots already exist) or disallowed origin
- **409** — Version conflict
```json
{
  "detail": "Version conflict",
  "current_version": 45
}
```
  or slot does not exist yet (`base_version` set on a new slot):
```json
{
  "detail": "Slot does not exist",
  "current_version": null
}
```
- **413** — Raw body > 1 MiB (`Request body too large`) or payload > 512 KiB (`Payload too large`)
- **422** — Validation list (missing `payload`, ...), invalid slot name (`Invalid workspace slot`), non-UTF-8 payload, or `Payload too deep`
- **500** — `Snapshot missing` (invariant) or `Internal server error`

---

### Get Latest Snapshot (GET)

#### Request
```bash
curl -X GET http://localhost:8000/api/workspace/main/latest   -b cookies.txt
```

#### Response (200)
```json
{
  "slot": "main",
  "version": 43,
  "payload": { ... },
  "created_at": "2026-01-15T10:30:00.000000+00:00"
}
```

#### Response (404)
```json
{
  "detail": "No snapshot found"
}
```
(An empty slot segment or a slash inside the slot is also a 404, but with `{"detail": "Not Found"}`.)

---

### Get History (GET)

#### Request
```bash
curl -X GET "http://localhost:8000/api/workspace/main/history?limit=10"   -b cookies.txt
```

#### Response (200)
```json
{
  "slot": "main",
  "snapshots": [
    {"version": 43, "size": 2048, "created_at": "2026-01-15T10:30:00.000000+00:00"},
    {"version": 42, "size": 1980, "created_at": "2026-01-14T15:22:00.000000+00:00"},
    {"version": 41, "size": 1890, "created_at": "2026-01-13T09:10:00.000000+00:00"}
  ]
}
```

#### Parameters
| Param | Type | Default | Range |
|---|---|---|---|
| `limit` | int | 20 | clamped to 1–100 (out-of-range values are clamped, not rejected; a non-integer is `422`) |

Newest version first. No offset/cursor/total field.

---

### Delete Slot (DELETE)

#### Request
```bash
curl -X DELETE http://localhost:8000/api/workspace/main   -H "Origin: http://localhost:8000"   -b cookies.txt
```

#### Response (204)
*No content. Deletes every version of the slot. Idempotent: a slot with no snapshots also returns 204 (never 404).*

#### Errors
- **401** — Not authenticated
- **422** — Invalid slot name

---

### CSP Report (internal)

```bash
curl -X POST http://localhost:8000/api/csp-report   -H "Content-Type: application/csp-report"   -d '{"csp-report": {"document-uri": "https://example.com/page"}}'
```

#### Response (204)
*No content. Always. The report is sanitized and logged; malformed bodies are ignored. Not in the OpenAPI schema, no auth.*

---

## Error Responses

Errors use one of three body shapes:

```json
{
  "detail": "Human-readable description"
}
```

```json
{
  "detail": [
    {"type": "missing", "loc": ["body", "password"], "msg": "Field required"}
  ]
}
```

```json
{
  "detail": "Version conflict",
  "current_version": 45
}
```

`current_version` (a sibling of `detail`, never nested) is workspace-409-only; the register 409 is the plain string shape.

| Status | When |
|---|---|
| 401 | Missing/invalid/expired session, wrong login/delete password |
| 403 | Registration disabled, disallowed origin, too many slots |
| 404 | Unknown route, route miss, snapshot not found |
| 405 | Wrong method |
| 409 | Email already registered (string) / version conflict or missing slot (with `current_version`) |
| 413 | Raw body > 1 MiB or payload > 512 KiB |
| 422 | Validation list, or string detail for slot/UTF-8/depth |
| 429 | Attempt limit (auth endpoints); includes `Retry-After` |
| 500 | Internal server error |

No endpoint returns `400`: malformed JSON is `422` with a validation list.

---

## Python Client Example

```python
import httpx

BASE = "http://localhost:8000"
client = httpx.Client(headers={"Origin": BASE})  # origin guard requires Origin/Referer once a session cookie is present

# Login
resp = client.post(f"{BASE}/api/auth/login", json={
    "email": "user@example.com",
    "password": "securepassword123"
})
resp.raise_for_status()
print("Logged in:", resp.json())

# Push snapshot
snapshot = {
    "base_version": None,
    "payload": {"weeks": [], "projects": [], "notes": [], "tasks": []}
}
resp = client.put(f"{BASE}/api/workspace/main", json=snapshot)
resp.raise_for_status()
print("Pushed:", resp.json())

# Pull latest
resp = client.get(f"{BASE}/api/workspace/main/latest")
resp.raise_for_status()
print("Pulled:", resp.json())
```
