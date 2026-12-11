# Deployment — Vercel

Produkční URL Vercelu je sporná: repozitář obsahuje dvě různé adresy (`webapp-six-mocha-98.vercel.app` v tomto souboru a `astro-physics.vercel.app` v download/index.html a user-guide.md). Správnou doménu musí potvrdit vlastník projektu v dashboardu Vercelu; do té doby se žádná z nich nedeklaruje jako produkční.

## Jediná konfigurace: webapp/vercel.json

Repozitář obsahuje právě jeden `vercel.json` — `webapp/vercel.json`. Kořenový duplikát byl odstraněn: Vercel čte `vercel.json` jen z projektového rootu a lokální propojení `webapp/.vercel/project.json` (projekt `webapp`) ukazuje root na `webapp/`. Serverless funkce `/api/research-radar` navíc žije v `webapp/api/research-radar.js`, tedy relativně ke stejnému rootu; z kořene repozitáře by se neuplatnila.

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
2. Build kroky: `tsc -b && vite build && node scripts/strip-font-fallbacks.mjs && node scripts/generate-sw-precache.mjs` (celý skript `npm run build`).
3. Vite output: `webapp/dist/` v repu, tj. `dist/` v projektovém rootu.
4. Vercel servíruje statické assety + SPA fallback na `/index.html`; rewrite vyjímá `/api/` a `/assets/`, takže `/api/research-radar` zůstává funkcí.

## Co musí potvrdit vlastník v dashboardu

- Root Directory projektu = `webapp` (jinak se `webapp/vercel.json` ani `/api/research-radar` neuplatní).
- Produkční doména (viz sporná URL výše).
- Že z kořene repozitáře nenasazuje druhý Vercel projekt se starým kořenovým buildem.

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
- `dist/sw.js` obsahuje CORE precache seznam (aktuálně 14 záznamů shellu - 13 unikátních souborů; `/` a `/index.html` jsou tentýž soubor: prioritní shell + entry JS/CSS); ostatní assety z `dist/` se cachují až runtime při prvním online fetche (viz `docs/deployment/pwa.md`).
- Offline shell: `/offline.html` (v `dist/`).
- Manifest: `/manifest.webmanifest` (PWA).
- Ikony: `/icon-192.png`, `/icon-512.png`, `/icon-maskable-512.png`, `/apple-touch-icon.png`.

## Preview Deployments

Vercel vytváří preview URL pro každý PR. `CORS_ORIGINS` musí obsahovat preview doménu (nebo `*` nefunguje — validace to nepovolí).

## Build Verification

```bash
cd webapp
npm run lint       # oxlint
npm run build      # tsc + vite + strip-font-fallbacks + sw-precache
npm run e2e        # playwright
```

Vše musí projít před merge.
