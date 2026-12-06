# CI/CD a QA Gate

## QA Gate (webapp)

`webapp/scripts/qa-gate.mjs` — spustí Playwright a vrátí PASS/FAIL.

```bash
npm run qa          # všechny testy
npm run qa:screenshots  # jen screenshot matrix
```

Merge je blokován při FAIL.

## Playwright Matrix

`webapp/e2e/` — 106 testů:

| Spec | Popis |
|---|---|
| `01-routes.spec.ts` | Všechny 13 rout načtou bez chyb |
| `02-mobile-dock.spec.ts` | Mobile dock (5 ikon + otvírač) |
| `03-desktop-dock.spec.ts` | Desktop side nav (12 ikon) |
| `04-a11y.spec.ts` | Accessibility (focus, ARIA, contrast) |
| `05-screenshots.spec.ts` | Screenshot matrix 5 breakpoints × light/dark × 4 stránky |
| `06-math-layout-install.spec.ts` | KaTeX, layout overflow, install page |
| `07-final-integration.spec.ts` | Integrační regrese |
| `08-account-flow.spec.ts` | Auth + workspace sync flow |

### Screenshot matrix

- Breakpointy: 320, 390, 768, 1280, 1440 px.
- Téma: light + dark.
- Reduced-motion: explicitně fixované.
- Stránky: Home, Lab, Learn, Install.

## Overlap Check

`webapp/scripts/overlap-check.mjs` — detekuje překrytí UI vrstev (sheet, palette, main content).

## Python CI

```bash
PYTHONPATH=src python3 -m pytest
ruff check .
# mypy se v CI nespouští; lokálně: pip install -e ".[server-check]" && mypy server
```

## Server CI

```bash
pip install -e .[server]
pytest server/tests
```

## TypeScript CI

```bash
cd webapp
npm run lint  # oxlint
tsc -b        # typecheck
```

## Release Validation

```bash
# macOS runner
./scripts/build-macos-dmg.sh X.Y.Z-beta.N
./scripts/test-macos-dmg.sh
```

Artefakt se nahraje do GitHub Releases.
