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
| `APP_PORT` | `8000` | Port (1–65535) |
| `CORS_ORIGINS` | — | Čárka-oddělené explicitní HTTP(S) originy |
| `DATABASE_URL` | `sqlite:///./astrolab.sqlite3` | `sqlite:///...` nebo `postgresql+psycopg://...` |
| `COOKIE_SECURE` | `true` | Secure flag na cookie |
| `SESSION_HOURS` | `24` | Expirace session (1–168) |
| `REGISTRATION_ENABLED` | `false` | Povolit registraci |

## Společné chování

- Všechna těla jsou JSON; session cookie `astrolab_session` (HttpOnly, SameSite=Lax, Path=/, `Max-Age=SESSION_HOURS*3600`, Secure pokud `COOKIE_SECURE`).
- **Origin guard** (`server/app.py`): každý `POST/PUT/PATCH/DELETE` prochází před routingem kontrolou `Origin`/`Referer`. Pokud je přítomna session cookie a hlava chybí nebo nesedí na host ani `CORS_ORIGINS`, vrací `403 {"detail": "Forbidden origin"}`.
- **Body guard:** surové tělo nad 1 MiB → `413 {"detail": "Request body too large"}`; JSON hloubka nad 32 → `422 {"detail": "Payload too deep"}`.
- Každá odpověď nese `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, COOP `same-origin`, Permissions-Policy a report-only CSP.
- `created_at` je ISO 8601 string z `datetime.isoformat()`: SQLite (default) vrací naivní hodnotu bez offsetu, PostgreSQL s offsetem (`+00:00`). Klient nesmí offset předpokládat.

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

- Validace: email se trimuje a lowercasuje, musí projít serverovým regexem a mít ≤ 255 znaků; heslo 8–128 znaků.
- `403` pokud `REGISTRATION_ENABLED=false` (`{"detail": "Registration is disabled"}`) nebo zakázaný origin.
- `409` pokud email už existuje (`{"detail": "Email already registered"}`; string tvar, bez `current_version`).
- `422` validační list (`{"detail": [{type, loc, msg}]}`) nebo `{"detail": "Payload too deep"}`.
- `429` při překročení IP limitu; hlavička `Retry-After` nese sekundy.
- **Response 201:**
```json
{"email": "user@example.com"}
```
- Cookie: `astrolab_session` (HttpOnly, Secure dle nastavení, SameSite=Lax, max-age = SESSION_HOURS).

#### Přihlášení

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

- Validace: stejná pravidla pro email; heslo 1–128 znaků (kratší heslo → `401`, ne `422`).
- `401` při špatných přihlašovacích údajích (`{"detail": "Invalid credentials"}`).
- `429` při překročení IP limitu (30/60 s) nebo e-mailového limitu (5/900 s); `Retry-After` nese sekundy, tělo `{"detail": "Too many attempts"}`.
- Každé úspěšné přihlášení vytvoří nový session token; staré session zůstávají platné.
- **Response 200:** stejné jako registrace + cookie.

#### Odhlášení

```
POST /api/auth/logout
```

- **Response 204** (mazání cookie + smazání aktuálního session tokenu v DB). Ostatní session stejného uživatele zůstávají platné; druhé odhlášení je `401`.
- `401` bez session (`{"detail": "Not authenticated"}`).

#### Aktuální uživatel

```
GET /api/auth/me
```

- **Response 200:**
```json
{"email": "user@example.com"}
```
- **Response 401:** tři zprávy dle příčiny: `{"detail": "Not authenticated"}` (chybí cookie), `{"detail": "Invalid or expired session"}` (neznámý/expirovaný token), `{"detail": "Invalid session"}` (uživatel tokenu už neexistuje). Klient `fetchSession` mapuje 401 na `null`.

#### Smazání účtu

```
DELETE /api/auth/account
Content-Type: application/json

{
  "password": "securepassword123"
}
```

- Vyžaduje session cookie a potvrzení heslem (1–128 znaků).
- **Response 204:** smaže uživatele včetně všech session tokenů a workspace snapshotů (cascade) a vymaže cookie. Nevratné.
- `401` bez session, nebo špatné heslo (`{"detail": "Invalid credentials"}`; účet zůstává).
- `422` chybějící `password` (validační list).
- `429` když je Argon2 vytížený; `Retry-After` nese sekundy.

---

### Workspace Sync

Base path: `/api/workspace`

Slot validace: `^[A-Za-z0-9._-]+$`, 1–64 znaků. Validace probíhá až po autentizaci: neautentizovaný požadavek s neplatným slotem vrací `401`; prázdný segment nebo lomítko ve slotu je route miss → `404 {"detail": "Not Found"}`.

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
- Limit: 512 KiB (524 288 B) JSON po kompaktní UTF-8 serializaci; surové tělo max 1 MiB (guard).
- Retence: po uložení zůstává 100 nejnovějších verzí slotu; limit 100 různých slotů na uživatele.
- **Response 201:**
```json
{"slot": "main", "version": 43, "created_at": "2026-01-01T00:00:00", "payload": {...}}
```
- **Response 403:** `{"detail": "Too many slots"}` při vytvoření 101. slotu (existující sloty nejsou blokované).
- **Response 409:** dva tvary, `current_version` je vždy sourozenec `detail`:
```json
{"detail": "Version conflict", "current_version": 45}
```
```json
{"detail": "Slot does not exist", "current_version": null}
```
- **Response 413:** `{"detail": "Request body too large"}` (surové tělo > 1 MiB, guard) nebo `{"detail": "Payload too large"}` (payload > 512 KiB).
- **Response 422:** validační list; `{"detail": "Invalid workspace slot"}`; `{"detail": "Payload is not valid UTF-8 text"}`; `{"detail": "Payload too deep"}` (guard).
- **Response 500:** `{"detail": "Snapshot missing"}` nebo `{"detail": "Internal server error"}`.
- Není idempotentní: opakování úspěšného PUT se stejným `base_version` vrací `409`. `Idempotency-Key` server nepodporuje (OPEN `Q-IDEMPOTENCY-KEY`).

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
  "created_at": "2026-01-01T00:00:00"
}
```
- **Response 404:** slot neexistuje (`{"detail": "No snapshot found"}`).
- **Response 422:** neplatný slot (`{"detail": "Invalid workspace slot"}`).

#### Historie (GET /{slot}/history)

```
GET /api/workspace/main/history?limit=20
```

- `limit`: default 20, tiše se ořezává na 1–100 (mimo rozsah se clampuje, nevaliduje); neceločíselná hodnota → `422` s validačním listem. Zda ponechat clamp, nebo validovat (`ge=1, le=100`), je OPEN `Q-API-PAGE`.
- **Response 200:** seznam od nejnovější verze, bez offset/cursor/total:
```json
{
  "slot": "main",
  "snapshots": [
    {"version": 43, "size": 1234, "created_at": "..."},
    {"version": 42, "size": 1100, "created_at": "..."}
  ]
}
```
- **Response 422:** neplatný slot (string) nebo neceločíselný `limit` (list).

#### Smazání slotu (DELETE /{slot})

```
DELETE /api/workspace/main
```

- **Response 204:** smaže všechny verze slotu; idempotentní (neexistující slot také `204`, žádné `404`).
- `401` bez session; `422` neplatný slot.

#### Poznámky k chování

- Neznámá pole v JSON těle se ignorují (OPEN `Q-API-EXTRA`).
- 422 má tři tvary: validační list, string pro slot/UTF-8/hloubku (OPEN `Q-API-422`).
- Dvě různé 413 zprávy/limity (OPEN `Q-API-413MSG`).
- Runtime OpenAPI je vypnuté; spec lze vygenerovat jen in-process přes `app.openapi()` (OPEN `Q-API-OPENAPI`).
- PUT 201 je v OpenAPI deklarované přes `responses=`, 409/413/422-string/500 v něm nejsou (OPEN `Q-API-PUT`).

---

### Interní endpointy

#### CSP report

```
POST /api/csp-report
```

Přijímá CSP violation reporty (legacy `{"csp-report": ...}` i Reporting API pole), pole sanitizuje a zaloguje; malformed tělo ignoruje. Odpovídá `204` s prázdným tělem (společný request guard může POST odmítnout 403/413/422 dřív), bez autentizace, mimo OpenAPI schéma (`include_in_schema=False`).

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
- CSRF: SameSite cookie + Origin/Referer guard na unsafe metodách.
- Rate limiting: IP (30/60 s) a e-mail (5/900 s) `AttemptLimiter` (auth endpointy vrací 429 s `Retry-After`).
