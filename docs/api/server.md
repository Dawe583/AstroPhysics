# API Reference — Server (FastAPI)

Backend pro workspace sync a autentizaci. Spouští se jako `astrophysics-server` (entrypoint `server.main:main`).

## Spuštění

```bash
# vývoj
uvicorn server.app:create_app --factory --reload --host 0.0.0.0 --port 8000

# produkce
astrophysics-server
```

## Konfigurace (env)

| Proměnná | Default | Popis |
|---|---|---|
| `APP_HOST` | `127.0.0.1` | Bind adresa |
| `APP_PORT` | `8000` | Port |
| `CORS_ORIGINS` | — | Čárka-oddělené explicitní HTTP(S) originy |
| `DATABASE_URL` | `sqlite:///./astrolab.sqlite3` | `sqlite:///...` nebo `postgresql+psycopg://...` |
| `COOKIE_SECURE` | `true` | Secure flag na cookie |
| `SESSION_HOURS` | `24` | Expirace session (1–168) |
| `REGISTRATION_ENABLED` | `false` | Povolit registraci |

## Endpointy

### Health Check

```
GET /health
```

**Response 200:**
```json
{"status": "ok"}
```

---

### Autentizace

Base path: `/api/auth`

#### Registrace

```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

- Validace: email RFC 5322, heslo ≥ 8 znaků.
- `403` pokud `REGISTRATION_ENABLED=false`.
- `409` pokud email už existuje.
- **Response 201:**
```json
{"email": "user@example.com"}
```
- Cookie: `astrolab_session` (HttpOnly, Secure, SameSite=Lax, max-age = SESSION_HOURS).

#### Přihlášení

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

- `401` při špatných přihlašovacích údajích.
- **Response 200:** stejné jako registrace + cookie.

#### Odhlášení

```
POST /api/auth/logout
```

- **Response 204** (mazání cookie + smazání session tokenu v DB).

#### Aktuální uživatel

```
GET /api/auth/me
```

- **Response 200:**
```json
{"email": "user@example.com"}
```
- **Response 401:** `{"detail": "Not authenticated"}` (vypršená/chybějící session: "Invalid or expired session"). Klient `fetchSession` 401 mapuje na `null`.

---

### Workspace Sync

Base path: `/api/workspace`

Slot validace: `^[A-Za-z0-9._-]+$`, max 64 znaků.

#### Uložení snapshotu (PUT /{slot})

```
PUT /api/workspace/main
Content-Type: application/json

{
  "base_version": 42,
  "payload": { "weeks": [...], "projects": [...] }
}
```

- `base_version`: `null` pro nový slot, jinak očekávaná aktuální verze.
- Limit: 512 KB JSON (po serializaci, měřeno v UTF-8).
- **Response 201:**
```json
{"slot": "main", "version": 43, "created_at": "2026-01-01T00:00:00.000000+00:00", "payload": {...}}
```
- **Response 409:** verze konflikt
```json
{"detail": "Version conflict", "current_version": 45}
```

#### Nejnovější snapshot (GET /{slot}/latest)

```
GET /api/workspace/main/latest
```

- **Response 200:**
```json
{
  "slot": "main",
  "version": 43,
  "payload": { "weeks": [...], ... },
  "created_at": "2026-01-01T00:00:00.000000+00:00"
}
```
- **Response 404:** slot neexistuje.

#### Historie (GET /{slot}/history)

```
GET /api/workspace/main/history?limit=20
```

- `limit`: 1–100 (default 20).
- **Response 200:**
```json
{
  "slot": "main",
  "snapshots": [
    {"version": 43, "size": 1234, "created_at": "..."},
    {"version": 42, "size": 1100, "created_at": "..."}
  ]
}
```

---

### Databázové modely

```sql
-- users
id UUID PK, email VARCHAR(255) UNIQUE, password_hash VARCHAR(512), created_at TIMESTAMPTZ

-- session_tokens
token_hash CHAR(64) PK, user_id UUID FK, created_at TIMESTAMPTZ, expires_at TIMESTAMPTZ

-- workspace_snapshots
id BIGSERIAL PK, user_id UUID FK, slot VARCHAR(64), version BIGINT, payload BYTEA, created_at TIMESTAMPTZ
UNIQUE (user_id, slot, version)
```

---

### Bezpečnost

- Hesla: Argon2id (`argon2-cffi`).
- Session token: `secrets.token_urlsafe(32)` → SHA-256 hash uložen v DB.
- Cookie: HttpOnly, Secure, SameSite=Lax, path=/.
- CORS: explicitní originy z `CORS_ORIGINS`, credentials povoleny.
- Rate limiting: IP a e-mail `AttemptLimiter` (auth endpointy vrací 429 při překročení limitů).
