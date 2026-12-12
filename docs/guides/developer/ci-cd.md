# CI/CD a QA Gate

## QA Gate (webapp)

`webapp/scripts/qa-gate.mjs` — spustí Playwright a vrátí PASS/FAIL.

```bash
npm run qa          # všechny testy
npm run qa:screenshots  # jen screenshot matrix
```

Lokální gate: při FAIL vrací nenulový kód. Repo CI (`.github/workflows/backend.yml`, `pages.yml`) ho nespouští, takže merge automaticky neblokuje.

## Playwright Matrix

`webapp/e2e/` - 274 testů v 35 souborech (playwright --list; 274 je počet sebraných testů, ne provedených v jediném běhu; offline spec 09 je v plném lokálním běhu bez PWA_PREVIEW_URL přeskočen záměrně (skipped by design) a spouští se zvlášť nad preview buildem):

| Spec | Popis |
|---|---|
| `01-routes.spec.ts` | 13 rout z ROUTES_13 načte bez chyb |
| `02-mobile-dock.spec.ts` | Mobile dock (4 ikony + otvírač menu) |
| `03-desktop-dock.spec.ts` | Desktop side nav (13 ikon) |
| `04-a11y.spec.ts` | Accessibility (focus, ARIA, contrast) |
| `05-screenshots.spec.ts` | 40 celých stránek, 4 stavy a 6 pohledů na přístroje |
| `06-math-layout-install.spec.ts` | KaTeX, layout overflow, install page |
| `07-final-integration.spec.ts` | Integrační regrese |
| `08-account-flow.spec.ts` | Auth + workspace sync flow |
| `09-offline-pwa.spec.ts` | Offline cold start |
| `10-systems.spec.ts` | /systems katalog |
| `11-gw.spec.ts` | /gw tabulka |
| `12-learn.spec.ts` | Learn a11y/taby |
| `13-focus-timer.spec.ts` | Focus timer - obnovení stavu po reloadu |
| `13-keyboard.spec.ts` | AX39 klávesy |
| `14-paper-catalog.spec.ts` | Katalog publikací |
| `15-route-a11y.spec.ts` | 404/title/focus |
| `16-command-palette-a11y.spec.ts` | Command palette a11y |
| `17-a11y-names.spec.ts` | A11y názvy, tablists, disclosure |
| `18-responsive-metrics.spec.ts` | Responzivní metriky 320/390 px |
| `19-streak-activity.spec.ts` | Streak aktivita - heatmap buňka a text |
| `20-i18n-en.spec.ts` | Angličtina v EN módu |
| `viz-desk.spec.ts` | Přímé odkazy, klávesnice, dotyk, úplná data fotometrie, spekter, HR diagramu a expanze |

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
