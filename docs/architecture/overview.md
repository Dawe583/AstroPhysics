# Architektura

## Systémová mapa

```
┌──────────────────────────────────────────────────────────────────────┐
│                         PRACOVNÍ PROSTOR                              │
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────────┐  │
│  │  webapp/     │  │  server/     │  │  swift/                       │  │
│  │  React + TS  │  │  FastAPI     │  │  SwiftUI (iOS + macOS)        │  │
│  │  (PWA)       │  │  (REST)      │  │  (TODO stubs)                 │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────────────────┘  │
│         │                 │                                          │
│         │ REST (same-     │                                          │
│         │ origin cookie)  │                                          │
│         ▼                 ▼                                          │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  PostgreSQL / SQLite (users, sessions, snapshots)             │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  Python balíčky (src/)                                        │   │
│  │  - astrophysics_lab (fyzika)                                  │   │
│  │  - astrophysics_week01 (numerika)                             │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  Testy (tests/, server/tests/, webapp/e2e/)                   │   │
│  └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

## Datové proudy

### Lokální režim (offline)

```
User → webapp (React) → localStorage (astrophysics-dashboard-v3)
                              → localStorage (astrophysics.srs.v1)
```

### Sync režim

```
User → webapp → syncStore → api (fetch) → server (FastAPI)
                                              → DB (users, snapshots)
                                              → cookie (astrolab_session)
```

### Science layer

```
Python (astrophysics_lab) ←→ TypeScript (webapp/src/lib/astro)
                │                              │
                ▼                              ▼
  tests/test_lab_crosscheck.py   webapp/src/lib/astro/__tests__/
  (WEB_LAB_REFERENCE)            (same reference values)
```

## Data model

### Webapp state

`DashboardState` (Zustand) — viz [Webapp](guides/developer/webapp.md).

### Server state

| Entita | Klíč | Popis |
|---|---|---|
| `User` | `id UUID`, `email UNIQUE` | Uživatelský účet |
| `SessionToken` | `token_hash CHAR(64)` | Session token (SHA-256 hash) |
| `WorkspaceSnapshot` | `(user_id, slot, version)` | Versioned snapshot |

### Migrace

- `astrophysics-dashboard-v2` → `v3` (automatická migrace v `useDashboard`).
- `astrophysics.srs.v1` — SRS store (nový).

## Science layer — dvojí implementace

Fyzikální formule existují v **dvou** implementacích:

1. **Python** (`src/astrophysics_lab/`) — reference, testy, notebooky.
2. **TypeScript** (`webapp/src/lib/astro/`) — runtime v prohlížeči.

**Pravidlo:** změna vzorce se musí udělat v obou, jinak `pytest` (cross-check) nebo Playwright (e2e) selže.

Reference hodnoty:
- `earth_period_days`: 365.256
- `earth_escape_m_s`: 11186.0
- `mu_100pc_mag`: 5.0
- `hubble_v_100mpc_kms`: 7000.0
- `hubble_time_Gyr`: 13.97
- `eddington_sun_W`: 1.26e31

## Deployment

- **Webapp:** Vercel (`webapp/vercel.json` — framework vite, outputDirectory dist, rewrite to index.html s výjimkou `/api/` a `/assets/`; jediný config v repu).
- **GitHub Pages:** download page (`download/index.html`).
- **PWA:** service worker (`sw.js`), manifest, icons.
- **macOS DMG:** `scripts/build-macos-dmg.sh` — AppKit + WKWebView shell.
- **iOS:** PWA (Safari → Add to Home Screen). Native Swift wrapper nelze nainstalovat bez App Storu.

## Bezpečnost

- Hesla: Argon2id.
- Session token: SHA-256 hash (raw token se neukládá).
- Cookie: HttpOnly, Secure, SameSite=Lax.
- CORS: explicitní originy.
- Registrace: default `false` (env).
- Rate limiting: není implementováno.
