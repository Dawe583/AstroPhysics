# API Reference — Přehled

Tato sekce dokumentuje všechna veřejná rozhraní projektu AstroPhysics.

## Rychlé odkazy

| Rozhraní | Soubor | Popis |
|---|---|---|
| **Server (FastAPI)** | `api/server.md` | Auth (register, login, logout, me, delete account), Workspace sync (PUT/GET/HISTORY/DELETE), Health check, CSP report |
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
│  │ GET /me      │  │              │  │ DELETE /{slot}     │   │
│  │ DELETE account│ │              │  │                    │   │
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
- **Expirace:** nastavitelná `SESSION_HOURS` (default 24h, rozsah 1–168).
- **CSRF:** SameSite cookie + Origin/Referer guard na `POST/PUT/PATCH/DELETE`; se session cookie a chybějící/nesedící hlavou vrací `403 {"detail": "Forbidden origin"}`. Žádný další token.
- **Smazání účtu:** `DELETE /api/auth/account` s heslem v těle; smaže uživatele, všechny session a workspace data.

## Workspace Sync

- **Slot:** logický název snapshotu (default `"main"`), validace `^[A-Za-z0-9._-]+$`, 1–64 znaků, až po autentizaci (401 má přednost; prázdný segment/lomítko → 404).
- **Verzování:** optimistický zámek (`base_version` v PUT), 409 Conflict při nesouladu (`{"detail": "...", "current_version": N}`); nový slot s ne-null `base_version` → `{"detail": "Slot does not exist", "current_version": null}`.
- **Limity:** 512 KiB (524 288 B) na payload po kompaktní UTF-8 serializaci; surové tělo max 1 MiB; JSON hloubka max 32; retence 100 nejnovějších verzí na slot (prořezává se při uložení), limit v GET /{slot}/history max 100 (výchozí 20, mimo rozsah se clampuje), max 100 slotů na uživatele (403 `Too many slots`).
- `DELETE /api/workspace/{slot}` - smaže všechny verze slotu; idempotentní, vrací 204.
- **Režim:** ruční (tlačítka Save/Restore v Settings), ne automatický.
- **Idempotence:** DELETE slotu je idempotentní; PUT není (replay → 409). `Idempotency-Key` server nepodporuje (OPEN `Q-IDEMPOTENCY-KEY`).

## Chybové kódy

| Kód | Kontext | Detaily v těle |
|---|---|---|
| 401 | neautentizováno / expirovaná session / špatné heslo | `{detail: "..."}` |
| 403 | registrace zakázaná, zakázaný origin, příliš mnoho slotů | `{detail: "..."}` |
| 404 | neznámá route / slot neexistuje | `{detail: "..."}` |
| 409 | konflikt verze (workspace) | `{detail: "...", current_version: N\|null}` |
| 409 | email existuje (register) | `{detail: "Email already registered"}` |
| 413 | surové tělo > 1 MiB / payload > 512 KiB | `{detail: "Request body too large"}` / `{detail: "Payload too large"}` |
| 422 | validace vstupu (list) / neplatný slot / UTF-8 / hloubka | `{detail: [...]}` / `{detail: "..."}` |
| 429 | rate limit (auth endpointy) | `{detail: "Too many attempts"}` + `Retry-After` |
| 500 | server error | `{detail: "..."}` |

Poznámka: `400` nevrací žádný endpoint; malformed JSON je `422` s validačním listem. Tvary 409/413/422 jsou otevřené otázky (`Q-API-409`, `Q-API-413MSG`, `Q-API-422`).

## Verze

- Server: `astrophysics-server` verze z `Settings.version` (default `0.1.0`).
- OpenAPI: vypnuté (`docs_url=None`, `redoc_url=None`, `openapi_url=None`) — reference je v této dokumentaci; spec lze vygenerovat jen in-process přes `app.openapi()` (OPEN `Q-API-OPENAPI`).
