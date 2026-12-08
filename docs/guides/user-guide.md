# AstroPhysics Study Lab — User Guide

> **Version:** 0.2.0-beta.1  
> **Last Updated:** 2025-09

---

## Overview

AstroPhysics Study Lab is a personal, offline-first study environment for astrophysics, quantum physics, general relativity, cosmology, string theory, and computational physics. It consists of:

1. **Web Dashboard (PWA)** — React + TypeScript app with 16 routed pages
2. **Python Backend** — FastAPI server for cross-device sync (optional)
3. **Python Lab** — Verified computational backend (`astrophysics_lab`)
4. **Native Apps** — macOS DMG wrapper, SwiftUI in development

---

## Quick Start (No Server)

The web app works completely offline in your browser:

```bash
# Option 1: Use deployed version
# Visit produkční URL (viz docs/deployment/vercel.md — doména zatím nepotvrzena)

# Option 2: Run locally
cd webapp
npm install
npm run dev
# Open http://localhost:5173
```

**Install as PWA:**
1. Open in Safari (iOS/iPadOS) or Chrome (Desktop/Android)
2. Tap Share → "Add to Home Screen" / "Install"
3. Launch from home screen — works offline

---

## Dashboard Modules

| Module | Route | Description |
|--------|-------|-------------|
| **Pozorování** | `/` | ObservatoryPage — main overview (TRAPPIST-1, calculators) |
| **Přehled** | `/prehled` | OverviewPage — dashboard with stats, heatmap, upcoming tasks |
| **Systémy** | `/systems` | Local exoplanet systems catalog |
| **Gravitační vlny** | `/gw` | GWTC event table |
| **Studium** | `/studies` | 12-week study plan with progress tracking |
| **Projekty** | `/projects` | Project management with progress bars |
| **Výzkum** | `/research` | Diary, library, external sources, observation log |
| **Úkoly** | `/tasks` | Kanban board with priorities and due dates |
| **Zdroje** | `/resources` | Curated papers, books, courses, datasets |
| **Roadmapa** | `/roadmap` | Long-term study timeline (Bachelor → PhD) |
| **Laboratoř** | `/lab` | Physics calculators, constants, Planck graph, Workbench |
| **Viz Lab** | `/viz` | Orbital simulator, H-R diagram, light curves, spectra, cosmology, Studio |
| **Žebříček** | `/ladder` | 5-rung cosmic distance ladder with 11 cross-checks |
| **Učení** | `/learn` | SRS quizzes (155 cards), glossary (82 terms), particle zoo, timeline |
| **Nastavení** | `/settings` | Theme, sync, export/import, install center |

---

## Laboratoř (Lab) — Physics Calculators

The **Lab** tab provides verified physics calculators. All formulas match the Python backend (`astrophysics_lab`) and Swift (`AstroMath`) implementations.

### Kepler Calculator
- **Inputs:** Semimajor axis (AU), central mass (M☉), period for inverse (days)
- **Outputs:** Period (days/years), orbital velocity (km/s), semimajor from period (AU)
- **Formula:** `T = 2π√(a³/GM)`, `v = √(GM/r)`

### Escape Velocity
- **Inputs:** Mass (M☉, M🜨, M☿, kg), radius (R☉, R🜨, m)
- **Outputs:** Escape velocity (m/s, km/s)
- **Formula:** `v_esc = √(2GM/R)`

### Redshift / Hubble
- **Inputs:** Redshift z, H₀ (km/s/Mpc), or distance (Mpc)
- **Outputs:** Distance (Mpc), recession velocity (km/s), lookback time (Gyr)
- **Formulas:** `v = H₀·d`, `d = c·z/H₀` (linear), full ΛCDM integration

### Distance Modulus
- **Inputs:** Distance (pc), or modulus (mag)
- **Outputs:** Modulus (mag), distance (pc), apparent/absolute magnitude conversion
- **Formula:** `μ = 5·log₁₀(d/10 pc)`

### Eddington Limit
- **Inputs:** Mass (M☉, M🜨, kg)
- **Outputs:** Luminosity (W, L☉)
- **Formula:** `L_Edd = 4πG·M·m_p·c/σ_T`

### Roche Limit
- **Inputs:** Primary radius/density, secondary density, fluid/solid
- **Outputs:** Roche limit (m, R☉)
- **Formula:** `d = R_p·(2ρ_p/ρ_s)^(1/3)` (rigid), `×2.44/1.26` (fluid)

### Wien Peak
- **Inputs:** Temperature (K)
- **Outputs:** Peak wavelength (nm, µm), peak frequency (THz)
- **Formula:** `λ_max = b/T`

### Workbench (Advanced)
- Black hole physics (Schwarzschild, Hawking, ISCO, entropy)
- Gravitational waves (chirp mass, strain, inspiral time)
- Exoplanets (transit depth, RV amplitude, habitable zone)
- Rockets (vis-viva, Hohmann transfer, relativistic rocket)
- Quantum (Casimir, Bekenstein bound, Drake equation)

---

## Viz Lab — Interactive Visualizations

| Visualization | Description |
|---------------|-------------|
| **Orbit Simulator** | N-body canvas simulation with presets (Solar system, binary, etc.) |
| **H-R Diagram** | Interactive Hertzsprung-Russell diagram with stellar tracks |
| **Light Curve** | Transit light curve analyzer with noise models |
| **Spectrum** | Spectral explorer with line identification |
| **Cosmology** | Expansion history, distance-redshift relations |
| **Studio** | Preset scenes: Black Hole, Exoplanet, Galaxy with multi-panel plots |

---

## Žebříček vzdáleností (Distance Ladder)

5 rungs from parallax to Hubble flow:

1. **Parallax** (GAIA) — `d = 1/p` [pc], 10% horizon at ~10 kpc
2. **Cepheids** — Period-Luminosity relation, LMC anchor (49.59 kpc)
3. **SNe Ia** — Standardizable candles, M = -19.3 ± 0.15
4. **Tully-Fisher** — Rotation velocity vs luminosity for spirals
5. **Hubble Flow** — `v = H₀·d` with Planck (67.36) vs SH0ES (73.04) tension

**11 automated cross-checks** via `runLadderChecks()` validate consistency.

---

## Učení (Learn) — Spaced Repetition

- **155 quiz cards:** Definitions, formulas, concepts
- **SRS algorithm:** SM-2 variant with ease factors
- **82-term glossary:** English + Czech with cross-links
- **Particle zoo:** PDG 2024 data
- **Timeline:** 55 milestones from Big Bang to now

---

## Data & Export

All data stored in `localStorage`:
- **Key:** `astrophysics-dashboard-v3`
- **Auto-migrates** from v2 on first load

### Export/Import
Settings → Export JSON / Import JSON for backup or device transfer.

### Programmatic Access
```javascript
import { useDashboard } from '@/store';
// useDashboard.getState().exportState()
// useDashboard.getState().importState(jsonString)
```

---

## Workspace Sync (Optional)

Connect to a FastAPI backend for cross-device sync:

1. **Start server:**
   ```bash
   pip install -e .[server]
   astrophysics-server
   ```

2. **In web app:** Settings → "Connect to Server" → Register/Login

3. **Sync actions:**
   - **Save to Server** — Push local state (versioned, conflict detection)
   - **Restore from Server** — Pull latest (overwrites local with confirmation)

**Conflict resolution:** If server version ≠ local base version, you choose:
- Overwrite server with local
- Restore local from server

---

## Keyboard Shortcuts

Press `⌘K` (Mac) / `Ctrl+K` (Win/Linux) for Command Palette.

| Shortcut | Action |
|----------|--------|
| `⌘K` | Open Command Palette |
| `1-9` | Navigate to tab (1=Přehled, 2=Studium...) |
| `D` | Toggle dark/light theme |
| `?` | Show shortcuts help |

---

## Themes

- **Dark** (default) — Cosmic neumorphism
- **Light** — High-contrast light mode

Toggle in Topbar or Settings.

---

## Troubleshooting

### PWA not installing?
- Must use Safari (iOS) or Chrome/Edge (Desktop)
- HTTPS or localhost required
- Check manifest: DevTools → Application → Manifest

### Data lost?
- Check localStorage: DevTools → Application → Local Storage
- Use Export in Settings regularly
- Browser "Clear Site Data" wipes everything

### Calculators show wrong values?
- All calculators use SI internally
- Input units clearly labeled (AU, M☉, pc, K, etc.)
- Cross-verified with Python backend: `pytest tests/test_lab_crosscheck.py`

### Sync not working?
- Check server is running (`/health` returns `{"status":"ok"}`)
- Check CORS origins include your webapp URL
- Check browser console for network errors

---

## Links

- **Repository:** https://github.com/Dawe583/AstroPhysics
- **Deployed App:** (produkční URL nepotvrzena — viz docs/deployment/vercel.md)
- **Installation Center:** (produkční URL nepotvrzena — viz docs/deployment/vercel.md)
- **Roadmap:** `docs/roadmap.md`
- **Weekly Plan:** `docs/weekly-plan.md`
- **API Docs:** `docs/api/`

---

*For developers: see [Implementation Guide](../implementation/implementation-guide.md) and [API References](../api/).*
