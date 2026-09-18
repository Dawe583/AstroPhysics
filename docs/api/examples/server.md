# API Examples — Server (FastAPI)

Complete request/response examples for all server endpoints.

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
- **403** — Registration disabled (`REGISTRATION_ENABLED=false`)
- **409** — Email already exists
- **422** — Invalid email format or password < 8 chars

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
*Sets cookie: `astrolab_session` (HttpOnly, Secure, SameSite=Lax)*

#### Errors
- **401** — Invalid credentials
- **422** — Invalid email format

---

### Logout

#### Request
```bash
curl -X POST http://localhost:8000/api/auth/logout   -b cookies.txt
```

#### Response (204)
*No content. Clears cookie and deletes session token.*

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
- **401** — Not authenticated (missing/invalid/expired cookie)

---

## Workspace Sync

Slot validation: `^[A-Za-z0-9._-]+$`, max 64 chars.
Payload limit: 512 KB JSON.

---

### Save Snapshot (PUT)

#### Request
```bash
curl -X PUT http://localhost:8000/api/workspace/main   -H "Content-Type: application/json"   -b cookies.txt   -d '{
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
- **409** — Version conflict
```json
{
  "detail": "Version conflict",
  "current_version": 45
}
```
- **413** — Payload too large (> 512 KB)
- **422** — Invalid slot name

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
  "detail": "Snapshot not found"
}
```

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
| Param | Type | Default | Max |
|---|---|---|---|
| `limit` | int | 20 | 100 |

---

## Error Responses

All errors follow this format:

```json
{
  "detail": "Human-readable description",
  "current_version": 45    // only for 409 version conflict
}
```

| Status | When |
|---|---|
| 400 | Malformed JSON |
| 401 | Missing/invalid/expired session |
| 403 | Registration disabled |
| 404 | Snapshot not found |
| 409 | Version conflict (concurrent edit) |
| 413 | Payload > 512 KB |
| 422 | Validation failed (slot, email, etc.) |
| 500 | Internal server error |

---

## Python Client Example

```python
import httpx

BASE = "http://localhost:8000"
client = httpx.Client()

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
