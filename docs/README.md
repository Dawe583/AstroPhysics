# Dokumentace AstroPhysics

Tato složka obsahuje kompletní dokumentaci projektu AstroPhysics — od uživatelských příruček přes referenci API až po implementační a architekturské zápisky.

## Struktura

```text
docs/
├── README.md              ← tento soubor (mapa dokumentace)
├── api/
│   ├── index.md           — přehled všech rozhraní (server + client)
│   ├── server.md          — FastAPI backend: auth, workspace, chybové kódy
│   ├── client.md          — TypeScript client: api, syncStore, auth
│   ├── python/
│   │   └── python-api.md  — Python astrophysics_lab: constants, units, orbital, cosmology, photometry
│   └── typescript/
│       └── typescript-api.md — TypeScript webapp/src/lib/astro/: orbital, cosmology, photometry, ladder, exo, gw, blackholes, compact, quantum, rockets
├── guides/
│   ├── user/
│   │   ├── getting-started.md   — rychlý start, instalace, data
│   │   ├── dashboard.md         — popis všech 16 stránek
│   │   ├── lab.md               — kalkulačky, workbench, viz lab, žebříček
│   │   ├── learn.md             — kvízy, SRS, glosář, částice, časová osa
│   │   └── sync.md              — workspace sync, účty, konflikty
│   └── developer/
│       ├── setup.md             — vývojové prostředí, testy, lint
│       ├── python-packages.md   — astrophysics_lab, astrophysics_week01
│       ├── webapp.md            — architektura, store, komponenty
│       ├── swift.md             — SwiftData modely, parity s webem
│       └── ci-cd.md            — CI, QA gate, build, release
├── architecture/
│   ├── overview.md         — systémová mapa, datové proudy
│   ├── data-model.md       — typy, storage, migrace
│   ├── science-layer.md    — dvojí implementace (Python + TS), cross-check
│   └── deployment.md       — Vercel, GitHub Pages, DMG, PWA
├── deployment/
│   ├── macos-dmg.md        — build a validace DMG
│   ├── pwa.md              — service worker, manifest, offline
│   └── vercel.md           — deploy konfigurace
├── swift/
│   ├── models.md           — SwiftData entity a parity
│   └── features.md         — parity stránek
├── python-packages/
│   ├── astrophysics_lab.md   — fyzikální backend
│   └── astrophysics_week01.md — numerické nástroje
├── roadmap.md             (existující)
├── weekly-plan.md         (existující)
├── api-reference.md       (existující — zastarější, nahrazeno api/)
├── workspace-sync-feature.md (existující — detail sync funkce)
└── research/ ...          (existující — výzkumné poznámky)
```

## Konvence

- **Jazyk:** česká (s výjimkou technických identifikátorů a cizích pojmů).
- **Odkazy na kód:** relativní cesta k souboru v repozitáři.
- **Obrázky/diagramy:** ASCII diagramy v markdownu; žádné externí obrázky.
- **Verze:** dokumentace se aktualizuje současně s kódem; při sporu platí zdrojový kód (odkazy file:line).

## Stav dokumentace

| Sekce | Stav | Poznámka |
|---|---|---|
| API reference (server + client) | ✅ hotovo | automaticky odvozeno ze zdrojáků |
| API reference (Python) | ✅ hotovo | constants, units, orbital, cosmology, photometry |
| API reference (TypeScript) | ✅ hotovo | orbital, cosmology, photometry, ladder, exo, gw, blackholes, compact, quantum, rockets |
| Uživatelské průvodce | ✅ hotovo | 16 stránek, instalace, sync |
| Architektura | ✅ hotovo | mapa, datový model, science layer |
| Vývoj / CI-CD | ✅ hotovo | setup, testy, QA gate, release |
| Swift parity | ✅ hotovo | modely a obrazovky |
| Python balíčky | ✅ hotovo | API + cross-check reference |
