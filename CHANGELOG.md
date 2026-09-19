# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Comprehensive API documentation with examples
- User guides for all features (Getting Started, Dashboard, Lab, Learn, Sync)
- Developer guides (Setup, Webapp, Python Packages, Swift, CI/CD)
- Architecture diagrams (System Map, Component Tree, Data Flows, Database Schema)
- Python package documentation (astrophysics_lab, astrophysics_week01)

### Changed
- Updated docs/api/index.md with examples links
- Enhanced API reference with complete request/response examples

### Fixed
- Missing documentation files referenced in docs/README.md

---

## [0.2.0-beta.1] - 2026-01-15

### Added
- Locally rendered KaTeX mathematics across all science tools
- Hardened responsive layouts with precision spacing controls
- First-class Installation Center (InstallPage)
- Permanent iPhone/iPad PWA installation guidance
- Universal macOS wrapper distributed as DMG
- Workspace Sync with account management (register, login, logout, sync)
- FastAPI backend with auth and versioned workspace snapshots
- Science Layer cross-check (Python + TypeScript dual implementation)
- Particle Zoo in Learn page (Standard Model + hypothetical)
- Timeline of discoveries (1910-2020, 4 tracks)
- SRS (Spaced Repetition System) for quiz cards
- Glossary with EN/CS terms and LaTeX formulas
- Orbit Simulator, HR Diagram, Light Curve Analyzer, Spectrum Explorer, Cosmology Graph
- Studio panel with presets and custom parameters
- Distance Ladder (5 rungs: parallax → Hubble flow + 11 cross-checks)
- Workbench calculators (black holes, compact objects, GW, exoplanets, quantum)
- Observing tools (SNR, ephemeris, satellites, night planner)
- Research module (Diary, Library, ObsLog, external papers)
- Task Kanban with weekly review and shortcuts
- Monthly goals, habits, streak heatmap, focus timer
- Dashboard surge widgets (Weather scoring, Quote/APOD, Units quick bar)
- Onboarding tour for new users
- Journal export panel
- Comprehensive test suite (106 Playwright tests, Python pytest)
- QA Gate with overlap check and screenshot matrix
- Design system with neumorphism tokens

### Changed
- Migrated to React 19, TypeScript 6, Vite 8
- Tailwind CSS 4 with custom neumorphism design system
- Framer Motion 13 for animations
- Zustand 5 for state management
- Recharts 3 for visualizations
- KaTeX 0.18 for LaTeX rendering

### Fixed
- Layout overflow issues on mobile
- KaTeX rendering in dynamic content
- PWA service worker precache generation
- macOS DMG build and ad-hoc signing
- Cross-check tolerance for all numeric functions (1e-6 relative)

---

## [0.1.0-beta.1] - 2025-12-01

### Added
- Initial project structure
- 12-week study plan (weekly-plan.md)
- Roadmap (bachelor → master → PhD/frontier)
- Week 1 notebook (physics foundations)
- astrophysics_week01 Python package (numerical tools)
- astrophysics_lab Python package (physics backend)
- Basic webapp with React + TypeScript + Vite
- Dashboard with overview, studies, projects, tasks
- Basic Lab page with constants and converters
- PWA manifest and service worker
- Offline-first localStorage persistence
- Czech language throughout

---

## Version Format

- **Release**: `MAJOR.MINOR.PATCH` (e.g., `0.2.0`)
- **Beta**: `MAJOR.MINOR.PATCH-beta.N` (e.g., `0.2.0-beta.1`)
- **No leading zeros** in patch or beta number

## Release Process

1. Update version in `pyproject.toml` and `webapp/package.json`
2. Update CHANGELOG.md
3. Create git tag: `git tag vX.Y.Z-beta.N`
4. Build DMG: `scripts/build-macos-dmg.sh X.Y.Z-beta.N`
5. Push to main → Vercel auto-deploys webapp
6. Create GitHub Release with DMG artifact
7. Update download page if needed
