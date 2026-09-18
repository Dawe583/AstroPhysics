# PWA — Offline First

AstroPhysics webapp je plně offline-first PWA.

## Manifest

`webapp/public/manifest.webmanifest`:

```json
{
  "name": "AstroPhysics Study Lab",
  "short_name": "AstroLab",
  "id": "/",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "any",
  "lang": "cs",
  "categories": ["education", "science"],
  "icons": [
    {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ],
  "theme_color": "#e8ebf2",
  "background_color": "#e8ebf2"
}
```

## Service Worker

`webapp/public/sw.js` — template s placeholderem `__ASTROLAB_SHELL__`.

Build proces (`npm run build`):
1. `tsc -b` — TypeScript check.
2. `vite build` — produkční build do `dist/`.
3. `node scripts/generate-sw-precache.mjs` — nahradí placeholder kompletním seznamem souborů v `dist/`.

### Precache strategie

- Všechny assety z `dist/` (kromě `.map`, `download/`, `DS_Store`).
- Priorita: `/`, `/index.html`, `/offline.html`, `/manifest.webmanifest`, ikony.
- Cache-first: requesty jdou do cache, pak síť.
- Offline fallback: `/offline.html`.

## Instalace (iOS)

1. Safari → Share → Add to Home Screen.
2. Otevře se jako standalone aplikace.
3. Data v localStorage perszistují.

## Instalace (Android/Chrome)

1. Chrome → Install app / Add to Home Screen.
2. Funguje jako PWA.

## Offline funkčnost

- Všechna data v localStorage.
- Sync vyžaduje server (volitelné).
- Service worker cachuje shell (HTML, JS, CSS, ikony, manifest).

## Aktualizace

- `sw.js` používá `skipWaiting` + `clients.claim`.
- Při novém build se nový SW nainstaluje a převezme kontrolu.
- Uživatel dostane toast "Nová verze dostupná" (implementovat v budoucnu).
