# PWA — Offline First

AstroPhysics webapp je offline-first PWA pro stránky a assety načtené při předchozí online návštěvě (offline chování dosud nenavštívených routes viz sekce Offline funkčnost).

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
  "background_color": "#0e151d",
  "theme_color": "#0e151d",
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
3. `node scripts/strip-font-fallbacks.mjs` — z CSS v `dist/` odstraní ttf alternativu v `@font-face` a smaže `dist/assets/*.ttf`.
4. `node scripts/generate-sw-precache.mjs` — nahradí `__ASTROLAB_SHELL__` CORE precache seznamem (aktuálně 14 záznamů shellu - 13 unikátních souborů; `/` a `/index.html` jsou tentýž soubor: prioritní shell + entry JS/CSS z `dist/index.html`) a `__BUILD__` desetiznakovým SHA-256 hashem (výsledná cache `astrolab-<hash>`). Zbytek `dist/` se do precache nepřidává - viz Precache strategie.

### Kontrola úplnosti aktualizace

Build skončí chybou, jestliže v `dist/` chybí odkazované vstupní soubory JS nebo CSS. Při instalaci service worker ověří obě adresy aplikace (`/` i `/index.html`) a všechny vstupní skripty a styly včetně typu odpovědi. Ani HTTP 200 s náhradním HTML místo JavaScriptu nestačí. Neúplná aktualizace se neaktivuje, předchozí worker a jeho cache zůstanou dostupné. Nedostupná ikona ale instalaci nezablokuje.

Kontrola z `webapp/`: `npm test -- src/lib/__tests__/swInstall.test.ts`; po buildu také `node scripts/generate-sw-precache.mjs --check`.

### Precache strategie

- Jen CORE shell pro install: prioritní soubory níže + entry JS/CSS assety z `dist/index.html` (aktuálně 14 záznamů shellu - 13 unikátních souborů; `/` a `/index.html` jsou tentýž soubor; `.map`, `.woff`, `.ttf`, `.DS_Store` a adresář `download/` se vylučují, `sw.js` se do seznamu nepřidává). Ostatní assety z `dist/` (lazy route a panel chunky včetně KaTeX JS/CSS a v nich bundlovaných JSON dat, vendor chunky dostupné jen přes lazy routy a woff2 fonty) nejsou v precache - cachuje je až runtime cache při prvním online fetche, a po první návštěvě pak obslouží offline.
- Priorita: `/`, `/index.html`, `/offline.html`, `/manifest.webmanifest`, ikony.
- Navigace (HTML): network-first → cache → `/index.html` → `/offline.html`.
- Same-origin `/api/**`: service worker request obchází, vždy síť (žádné cachování sezení ani verzí).
- Google Fonts: stale-while-revalidate.
- Ostatní assety: cache-first → network; úspěšné same-origin odpovědi (script, style, image, font, manifest) se ukládají do runtime cache při prvním fetche. Runtime cache drží nejvýše 120 záznamů mimo shell (při překročení limitu se nejstarší záznamy odstraňují v pořadí FIFO), takže offline je k dispozici jen to, co bylo předtím online načteno a nebylo eviktováno.
- Offline fallback: `/offline.html` jen pro navigace; ostatní requesty bez cache vracejí 503.

## Instalace (iOS)

1. Safari → Share → Add to Home Screen.
2. Otevře se jako standalone aplikace.
3. Data v localStorage perzistují.

## Instalace (Android/Chrome)

1. Chrome → Install app / Add to Home Screen.
2. Funguje jako PWA.

## Offline funkčnost

- Všechna data v localStorage.
- Sync vyžaduje server (volitelné).
- Service worker cachuje CORE shell při instalaci (HTML, entry JS/CSS, ikony, manifest) a lazy chunky a ostatní assety při jejich prvním online načtení do runtime cache (nejvýše 120 záznamů mimo shell).
- Route, která nebyla nikdy navštívena online (její lazy chunk není v cache), offline zobrazí kořenovou chybovou hlášku „Stránku se nepodařilo zobrazit". U chunk chyby tlačítko „Zkusit znovu" provede reload stránky; offline reload chybu vrátí. Po obnovení připojení stačí kliknout „Zkusit znovu" - reload chunk načte a stránku obnoví. Tlačítko „Obnovit stránku" provádí reload vždy (u obecných chyb i u chunk chyb).

## Aktualizace

- Nový SW se nainstaluje, ale čeká (`waiting`) - běžící stránku nepřevezme.
- Aplikace nabídne toast „Nová verze AstroLab je připravena" s akcí „Aktualizovat";
  po potvrzení pošle `SKIP_WAITING` a na `controllerchange` se stránka reloaduje.
- `registration.update()` se volá při návratu do popředí (`visibilitychange`).
- Cache je verzovaná podle buildu (`astrolab-<hash>`), staré cache se mažou.
