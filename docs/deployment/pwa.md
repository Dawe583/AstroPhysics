# PWA — Offline First

AstroPhysics webapp je plně offline-first PWA.

## Manifest

`webapp/public/manifest.webmanifest`:

```json
{
  "name": "AstroPhysics Study Lab",
  "short_name": "AstroLab",
  "description": "Offline studijní dashboard pro astrofyziku — roadmapa, projekty, výzkum a zdroje.",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#05080f",
  "theme_color": "#05080f",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    },
    {
      "src": "/icon-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ],
  "id": "/",
  "categories": [
    "education",
    "science",
    "productivity"
  ],
  "lang": "cs",
  "dir": "ltr"
}
```

## Service Worker

`webapp/public/sw.js` — template se dvěma placeholdery: `__ASTROLAB_SHELL__` (precache seznam) a `__BUILD__` (hash názvu cache).

Build proces (`npm run build`):
1. `tsc -b` — TypeScript check.
2. `vite build` — produkční build do `dist/`.
3. `node scripts/generate-sw-precache.mjs` — nahradí `__ASTROLAB_SHELL__` seznamem souborů z `dist/` a `__BUILD__` desetiznakovým SHA-256 hashem (výsledná cache `astrolab-<hash>`).

### Precache strategie

- Všechny assety z `dist/` (kromě `.map`, `.woff`, `.ttf`, `.DS_Store` a adresáře `download/`; `.woff2` se cachují, `sw.js` se do seznamu nepřidává).
- Priorita: `/`, `/index.html`, `/offline.html`, `/manifest.webmanifest`, ikony.
- Navigace (HTML): network-first → cache → `/index.html` → `/offline.html`.
- Same-origin `/api/**`: service worker request obchází, vždy síť (žádné cachování sezení ani verzí).
- Google Fonts: stale-while-revalidate.
- Ostatní assety: cache-first → network; úspěšné same-origin odpovědi se ukládají do runtime cache.
- Offline fallback: `/offline.html` jen pro navigace; ostatní requesty bez cache vracejí 503.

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

- Nový SW se nainstaluje, ale čeká (`waiting`) - běžící stránku nepřevezme.
- Aplikace nabídne toast „Nová verze AstroLab je připravena" s akcí „Aktualizovat";
  po potvrzení pošle `SKIP_WAITING` a na `controllerchange` se stránka reloaduje.
- `registration.update()` se volá při návratu do popředí (`visibilitychange`).
- Cache je verzovaná podle buildu (`astrolab-<hash>`), staré cache se mažou.
