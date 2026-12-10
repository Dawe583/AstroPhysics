# Laboratoř (Lab) a Viz lab

## Laboratoř (`/lab`)

Tabulka s 7 kartami:

| Tab | Obsah |
|---|---|
| **Konstanty** | Fyzikální konstanty (CODATA), vyhledávání, kopírování |
| **Převodník** | 3 panely - délka (pc / ly / AU / km), hmotnost (M☉ / kg) a tok ↔ magnituda (AB, vstup v Jy) |
| **Kalkulačky** | Keplerův 3. zákon a orbitální rychlost, Keplerova rovnice a energie dráhy, Planckovy jednotky a synodická perioda, úniková rychlost, rudý posuv a vzdálenost, modul vzdálenosti, Eddingtonova limita, Rocheova mez, Wienův zákon a Stefanův-Boltzmannův zákon |
| **Workbench** | Tab s pokročilými výpočty: černé díry, kompaktní objekty, GW, exoplanety, kvantové efekty |
| **Pozorování** | Plánovač noci, ephemeris, satelity, SNR (expoziční kalkulačka) |
| **Analýza dat** | Spektrální čáry, Lightcurve lab |
| **Černé těleso** | Planckovo záření černého tělesa |

### Kalkulačky

Každá kalkulačka je komponent `CalcCard` s `NumField` a `fmt` formátovačem. Vstupy jsou validovány (positive, finite). Výstup je formátován dle řádu velikosti (vědecký zápis pro < 1e-3 nebo > 1e12).

### Workbench

Obsahuje výpočty z `webapp/src/lib/astro/`:
- `blackholes.ts` — Schwarzschild radius, Hawking temp, Bekenstein entropy, ISCO, photon sphere.
- `compact.ts` — Fermi momentum, Eddington, Salpeter time, ISCO/M, BPT efficiency, superluminal.
- `gw.ts` — chirp mass, strain estimate, inspiral time, Hulse-Taylor Ṗb.
- `exo.ts` — transit depth, radial velocity, transit probability, HZ, semi-major axis.
- `quantum.ts` — Casimir, Bekenstein bits, CMB density, Drake, Gödel, Kerr CTC, light deflection, LCDM age.

## Viz lab (`/viz`)

6 karet:

| Tab | Obsah |
|---|---|
| **Dráhy** | OrbitSimulator (N-těles canvas) |
| **HR diagram** | HrDiagram (Recharts) |
| **Světelné křivky** | LightCurveAnalyzer |
| **Spektrum** | SpectrumExplorer |
| **Kosmologie** | CosmologyGraph |
| **Studio** | Presety (černá díra / exoplaneta / galaxie) + grafy |

### Presety

`webapp/src/lib/studio/presets.ts` — parametry pro StudioCharts:
- `getPreset(id)`, `defaultRaw()`, `mappedParams()`, `ParamMap`.

## Žebříček vzdálenosti (`/ladder`)

5 příček (paralaxa → Hubbleův tok), 11 kontrol `runLadderChecks()`:

1. **Paralaxa** — `d[pc] = 1/p["]`
2. **Cefeidy** — Leavittův zákon (Feast & Catchpole 1997)
3. **SNe Ia** — M_B = −19.3, scatter 0.15 mag
4. **Tully-Fisher** — M = M_MW − 2.5·α·log10(v/220)
5. **Hubbleův tok** — v = H₀·d

Kontrolní body:
- D_C(z=1, Planck) ≈ 3395 Mpc (3 % tolerance)
- D_L/D_A = (1+z)² (Etherington)
- D_A vrchol z ≈ 1.6 (Planck), z = 1.25 (EdS)
- D_L → cz/H₀ pro z → 0
- D_C souhlas s EdS uzavřeným tvarem na 10⁻⁹

## Učení (`/learn`)

- **Kvízy** — SRS (SM-2 lite), 4 stupně: Again/Hard/Good/Easy.
- **Glosář** - 117 termínů EN+CS.
- **Částice** — Standardní model (PDG 2024), 3 generace + bosony + Higgs + hypotetické.
- **Časová osa** — 1900 → současnost, 8 tracků (quantum, relativity, cosmology, astro, strings, bh, gw, warp).

## Data

- `webapp/src/data/particles.json` — částice (PDG).
- `webapp/src/data/timeline.json` — časová osa.
