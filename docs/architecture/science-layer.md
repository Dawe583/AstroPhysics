# Science Layer — Dvojí implementace

Fyzikální formule existují v **dvou** nezávislých implementacích, které se navzájem kontrolují (cross-check).

## Architektura

```
┌─────────────────────────────────────────────────────────────────┐
│                      SCIENCE LAYER                               │
│                                                                  │
│  ┌─────────────────────────┐   ┌─────────────────────────────┐  │
│  │     Python (ref)        │   │    TypeScript (web)         │  │
│  │  src/astrophysics_lab/  │   │  webapp/src/lib/astro/      │  │
│  │                         │   │                             │  │
│  │  constants.py           │   │  constants.ts (data only)   │  │
│  │  units.py               │   │  units.ts                   │  │
│  │  orbital.py             │   │  orbital.ts                 │  │
│  │  cosmology.py           │   │  cosmology.ts               │  │
│  │  photometry.py          │   │  photometry.ts              │  │
│  │                         │   │  + extended (blackholes,    │  │
│  │                         │   │    compact, gw, exo,        │  │
│  │                         │   │    quantum, spectra, ladder)│  │
│  └───────────┬─────────────┘   └─────────────┬───────────────┘  │
│              │                               │                  │
│              ▼                               ▼                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                    CROSS-CHECK                              │ │
│  │  tests/test_lab_crosscheck.py  ──►  WEB_LAB_REFERENCE       │ │
│  │  tests/test_lab_crosscheck.py  (stejné hodnoty)             │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Pravidla

1. **Změna vzorce** → změna v obou implementacích + aktualizace `WEB_LAB_REFERENCE`.
2. **Nová funkce** → přidat do Pythonu (reference) + TypeScriptu + testy.
3. **Testy** v CI běží jen `pytest` (backend.yml); Playwright běží lokálně (`npm run e2e` / `npm run qa`), ne v CI.

## Reference hodnoty (`WEB_LAB_REFERENCE`)

| Klíč | Hodnota | Zdroj |
|---|---|---|
| `earth_period_days` | 365.256 | `O.kepler_period(AU, M_SUN).to(u.day)` |
| `earth_escape_m_s` | 11186.0 | `O.escape_velocity(M_EARTH, R_EARTH).to(u.m/u.s)` |
| `mu_100pc_mag` | 5.0 | `P.distance_modulus(100.0)` |
| `hubble_v_100mpc_kms` | 7000.0 | `K.hubble_velocity(70, 100).to(u.km/u.s)` |
| `hubble_time_Gyr` | 13.97 | `K.hubble_time(70).to(u.Gyr)` |
| `eddington_sun_W` | 1.26e31 | `P.eddington_luminosity(M_SUN).to(u.W)` |

## Rozsah

### Python (reference)

- **constants** — CODATA 2018 z astropy.
- **orbital** — Kepler T, a, v_esc, v_circ.
- **cosmology** — Hubble v/d/t, critical density, comoving distance (LCDM, scipy integrate).
- **photometry** — distance modulus, Planck radiance, Stefan-Boltzmann, Eddington.
- **units** — Quantity normalizace, limit checks.

### TypeScript (web runtime)

Všechny výše + extended:
- **blackholes** — Schwarzschild, Hawking, Bekenstein, ISCO, photon sphere, evaporation.
- **compact** — Fermi momentum, Eddington W, Salpeter, ISCO/M, BPT efficiency, superluminal.
- **gw** — chirp mass, strain, inspiral time, Hulse-Taylor.
- **exo** — transit depth, RV amplitude, transit probability, HZ, semi-major axis.
- **quantum** — Casimir, Bekenstein bits, CMB density, Drake, Gödel, Kerr CTC, light deflection, LCDM age.
- **spectra** — Planck radiance, Wien, Stefan-Boltzmann, sampling.
- **ladder** — 5 příček, 11 kontrol, integrace (Simpson).
- **units** — 9 kategorií převodů.

## Tolerance cross-checku

| Typ | Tolerance |
|---|---|
| Orbital (days) | 1e-3 relative |
| Orbital (roundtrip) | 1e-9 relative |
| Escape/circular velocity | 1e-3 relative |
| Distance modulus roundtrip | 1e-9 relative |
| Hubble law | 1e-9 relative |
| Hubble time | 1e-2 relative (integrační chyba) |
| Critical density | 1e-3 relative |
| Eddington | 1e-2 relative |

## Integrace do webapp

Kalkulačky (`CalcCard`, `NumField`) používají TS funkce přímo. Workbench importuje z `@/lib/astro/*`.

## Notebooky

`notebooks/week13_lab_crosscheck.ipynb` — reprodukce reference hodnot v Jupyteru.
