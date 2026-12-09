# API Reference — Přehled

Tato sekce dokumentuje všechna veřejná rozhraní projektu AstroPhysics.

## Rychlé odkazy

| Rozhraní | Soubor | Popis |
|---|---|---|
| **Server (FastAPI)** | `api/server.md` | Auth (register, login, logout, me), Workspace sync (PUT/GET/HISTORY), Health check |
| **Client (TypeScript)** | `api/client.md` | `api` objekt, `syncStore`, `auth` funkce, chybové třídy |

## Topologie komunikace

```
┌─────────────────────────────────────────────────────────────────┐
│                        WEBAPP (React)                          │
│  ┌─────────────┐  ┌─────────────┐  ┌────────────────────────┐  │
│  │   useDashboard│ │ syncStore   │  │  auth (createAccount/   │  │
│  │   (localStorage)│ │ (pull/push) │  │  signIn/signOut)       │  │
│  └──────┬──────┘  └──────┬──────┘  └───────────┬────────────┘  │
│         │              │                       │               │
│         ▼              ▼                       ▼               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   typed fetch client                      │  │
│  │   - credentials: "same-origin"                            │  │
│  │   - cookie: astrolab_session                              │  │
│  │   - NetworkError / ApiError                               │  │
│  └────────────────────────────┬─────────────────────────────┘  │
└───────────────────────────────│────────────────────────────────┘
                                │ HTTPS (same-origin)
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVER (FastAPI)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │ /api/auth    │  │ /health  │  │ /api/workspace     │   │
│  │ register     │  │ GET /health  │  │ PUT /{slot}        │   │
│  │ login        │  │              │  │ GET /{slot}/latest │   │
│  │ logout       │  │              │  │ GET /{slot}/history│   │
│  │ GET /me      │  │              │  │                  │   │
│  └──────────────┘  └──────────────┘  └────────────────────┘   │
│         │              │                       │               │
│         ▼              ▼                       ▼               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL / SQLite  (users, session_tokens,            │  │
│  │  workspace_snapshots — versioned, per-user, per-slot)    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Autentizace

- **Metoda:** cookie-based session (`astrolab_session`), HttpOnly, SameSite=Lax.
- **Registrace:** povolena přes `REGISTRATION_ENABLED=true` (env).
- **Expirace:** nastavitelná `SESSION_HOURS` (default 24h).
- **CSRF:** ochrana přes SameSite cookie; žádný další token.

## Workspace Sync

- **Slot:** logický název snapshotu (default `"main"`), validace `^[A-Za-z0-9._-]+$`.
- **Verzování:** optimistický zámček (`base_version` v PUT), 409 Conflict při nesouladu.
- **Limity:** 512 KB na payload (UTF-8); retence 100 nejnovějších verzí na slot (prořezává se při uložení), limit v GET /{slot}/history max 100 (výchozí 20).
- `DELETE /api/workspace/{slot}` - smaže všechny verze slotu; idempotentní, vrací 204.
- **Režim:** ruční (tlačítka Save/Restore v Settings), ne automatický.

## Chybové kódy

| Kód | Kontext | Detaily v těle |
|---|---|---|
| 401 | neautentizováno / expirovaná session | `{detail: "..."}` |
| 403 | registrace zakázaná | `{detail: "Registration is disabled"}` |
| 404 | slot neexistuje | `{detail: "No snapshot found"}` |
| 409 | konflikt verze | `{detail: "...", current_version: N}` |
| 409 | email existuje | `{detail: "Email already registered"}` |
| 413 | payload > 512 KB | `{detail: "Payload too large"}` |
| 422 | neplatný slot / vstup | `{detail: "..."}` |
| 500 | server error | `{detail: "..."}` |

## Verze

- Server: `astrophysics-server` verze z `Settings.version` (default `0.1.0`).
- OpenAPI: vypnuté (`docs_url=None`, `redoc_url=None`, `openapi_url=None`) — reference je v této dokumentaci.
