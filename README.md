# AstroPhysics

Soukromá osobní laboratoř pro dlouhodobé studium astrofyziky, kvantové fyziky, obecné relativity, kosmologie, teorie strun a výpočetní fyziky.

Repozitář je navržený jako dlouhodobý pracovní prostor: každý projekt má mít otázku, zdrojový kód, testy, data, notebook, výstupní grafy a krátkou kritickou reflexi.

## Začni zde

- [Interaktivní dashboard](dashboard/index.html) — offline přehled roadmapy, 12týdenního plánu a projektů.
- [Study Lab webapp](webapp/) — React + TypeScript dashboard (`npm run dev` ve `webapp/`): studium, projekty, výzkum (deník, knihovna, pozorování), úkoly-kanban, zdroje, roadmapa, **Laboratoř** (fyzikální kalkulačky, konstanty, Planck, tab **Workbench**), **Viz lab** (orbitální simulátor, H-R diagram, světelné křivky, spektra, kosmologie, tab **Studio**), **Žebříček vzdáleností** (5 příček paralaxa → Hubbleův tok + 11 kontrol) a **Učení** (kvízy s SRS, glosář EN+CS, zoo částic, osa času). Data lokálně (localStorage `astrophysics-dashboard-v3`, SRS `astrophysics.srs.v1`), export/import JSON v Nastavení.
- [Roadmapa](docs/roadmap.md) — bakalářská, magisterská a PhD/frontier cesta.
- [12týdenní plán](docs/weekly-plan.md) — konkrétní první studijní blok.
- [První notebook](notebooks/week01_physics_foundations.ipynb) — diagnostika, jednotky, numerická derivace, integrace, Monte Carlo a ODE.
- [Week 1 Python package](src/astrophysics_week01/) — malé testovatelné funkce použité notebookem.
- [Projekty](projects/README.md) — pravidla pro všechny budoucí experimenty.

## Rychlý start

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest
jupyter lab
```

Notebook otevři v Jupyteru a spusť buď celý, nebo po buňkách. Pro rychlou kontrolu bez Jupyteru:

```bash
PYTHONPATH=src python3 -m pytest
```

## Instalace AstroLab

Na iPhonu a iPadu použij Safari → Sdílet → Přidat na plochu. macOS beta je ad-hoc podepsaná a není Apple-notarizovaná. Po zkopírování aplikace z DMG do Aplikací ji při prvním spuštění otevři přes Control-klik → **Otevřít**. Pokud macOS tuto volbu nepovolí, otevři **Nastavení systému → Soukromí a zabezpečení**, u blokované aplikace zvol **Přesto otevřít / Open Anyway** a potvrď **Otevřít**. Gatekeeper ani jiné systémové zabezpečení nevypínej.

## Principy

1. Nejprve etablovaná matematika a fyzika, potom specializace a až nakonec frontier témata.
2. Každý výsledek musí mít jednotky, kontrolu limitu a uvedené nejistoty nebo numerickou chybu.
3. Odlišuj `derived`, `numeric`, `cross-check`, `quoted` a `speculative`.
4. Cizí zdroje odkazuj; nekopíruj celé knihy, články ani PDF bez ověřené licence.
5. API klíče, osobní data a lokální tajemství do repozitáře nikdy nepatří.

## Navržená struktura

```text
AstroPhysics/
├── dashboard/                 offline studijní dashboard
├── docs/                      roadmapa, plán, metodika a výzkumné poznámky
├── notebooks/                 Jupyter experimenty
├── projects/                  specifikace a výstupy projektů
├── src/astrophysics_week01/   testovatelný kód prvního projektu
├── tests/                     automatické kontroly
├── data/                      lokální data; skutečné datasety nejsou verzovány
└── .github/workflows/         CI pro testy
```

## Stav

- [x] Soukromý repozitář a základní struktura
- [x] 12týdenní bakalářský plán
- [x] Týden 1 notebook a testy
- [x] Offline dashboard v `dashboard/index.html`
- [ ] První reálný dataset a report z týdne 12
- [ ] Automatické propojení vybraných projektů s Notion databází
