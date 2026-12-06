# Deployment — Vercel

Produkce: https://webapp-six-mocha-98.vercel.app (projekt `sitespot/webapp`).

## webapp/vercel.json

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "functions": {
    "api/*.js": { "maxDuration": 30 }
  },
  "rewrites": [{ "source": "/((?!api/|assets/).*)", "destination": "/index.html" }],
  "headers": [
    { "source": "/sw.js", "headers": [{ "key": "Cache-Control", "value": "no-cache" }] },
    { "source": "/index.html", "headers": [{ "key": "Cache-Control", "value": "no-cache" }] },
    { "source": "/manifest.webmanifest", "headers": [{ "key": "Cache-Control", "value": "no-cache" }] }
  ]
}
```

## Proces nasazení

1. Push do `main` → Vercel spustí build.
2. Build kroky: `tsc -b && vite build && node scripts/generate-sw-precache.mjs`.
3. Vite output: `webapp/dist/`.
4. Vercel servíruje statické assety + SPA fallback na `/index.html`.

## Environment Variables (Vercel Dashboard)

| Proměnná | Description |
|---|---|
| `REGISTRATION_ENABLED` | `true`/`false` — povolit registraci |
| `DATABASE_URL` | PostgreSQL connection string |
| `CORS_ORIGINS` | např. `https://astrolab.example.com` |
| `COOKIE_SECURE` | `true` (produkce) |
| `SESSION_HOURS` | např. `24` |

## CORS

Server validuje `CORS_ORIGINS`:
- Musí být explicitní `https://domain.tld` (žádné wildcardy, žádné cesty, žádné query/fragment).
- Credentials povoleny (`allow_credentials=True`).

## Service Worker

- Generováno: `webapp/scripts/generate-sw-precache.mjs`.
- `dist/sw.js` obsahuje kompletní precache seznam.
- Offline shell: `/offline.html` (v `dist/`).
- Manifest: `/manifest.webmanifest` (PWA).
- Ikony: `/icon-192.png`, `/icon-512.png`, `/icon-maskable-512.png`, `/apple-touch-icon.png`.

## Preview Deployments

Vercel vytváří preview URL pro každý PR. `CORS_ORIGINS` musí obsahovat preview doménu (nebo `*` nefunguje — validace to nepovolí).

## Build Verification

```bash
cd webapp
npm run lint       # oxlint
npm run build      # tsc + vite + sw-precache
npm run e2e        # playwright
```

Vše musí projít před merge.
