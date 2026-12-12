# Vývojové prostředí

## Požadavky

- **Python** >=3.12,<3.15
- **Node.js** ^20.19.0 || >=22.12.0 (Vite 8, pro webapp)
- **npm** (nebo `pnpm`/`yarn`)
- **Git**
- **Playwright** (pro e2e testy)

## Instalace

```bash
# Backend (Python)
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Frontend (webapp)
cd webapp
npm install
```

## Testy

### Python

```bash
PYTHONPATH=src python3 -m pytest
```

Testy pokrývají:
- `tests/test_lab_constants.py` — fyzikální konstanty
- `tests/test_lab_cosmology.py` — kosmologie
- `tests/test_lab_orbital.py` — orbity
- `tests/test_lab_photometry.py` — fotometrie
- `tests/test_lab_units.py` — jednotky
- `tests/test_lab_crosscheck.py` — cross-check s webem
- `tests/test_week01.py` — numerické nástroje

### Server

```bash
cd server
pytest
```

### Webapp (e2e)

```bash
cd webapp
npm run e2e
```

Playwright matrix: 271 testů v 35 souborech (playwright --list; 271 je počet sebraných testů, ne provedených v jediném běhu; počet zahrnuje i offline spec 09, který se v plném lokálním gate běhu bez PWA_PREVIEW_URL přeskakuje záměrně (skipped by design) a spouští zvlášť nad preview buildem) (routes, mobile dock, desktop dock, a11y, screenshots, math/layout/install, final integration, account flow, offline PWA, systems, gw, learn, keyboard, focus timer, paper catalog, route a11y, command palette, a11y names, responsive metrics, streak activity, i18n EN).

## Lint

```bash
# Python
ruff check .
pip install -e ".[server-check]" && mypy server  # v CI se nespouští

# TypeScript
cd webapp
npm run lint  # oxlint
tsc -b
```

## Formátování

- Python: `ruff format`.
- TypeScript: `oxlint` (žádný formátovatel — styl je ručně konzistentní).
