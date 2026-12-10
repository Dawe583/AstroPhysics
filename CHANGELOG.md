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
- Sync conflict after page reload is now covered end to end; a confirmed overwrite takes a local backup first and aborts if that backup fails, and push/pull can no longer surface unhandled rejections from serialization failures
- Unhandled promise rejections fixed across shell, planner, lab and sync code (notification permission, audio context close, file reads, radar fetch timeout via a shared timeout signal)
- Accessibility gaps closed on the refreshed UI surfaces: chart text alternatives, live regions for GW selection and converter results, 44px summary targets, touch-visible note and resource actions
- GW250114 catalog note corrected to the GWTC-5.0 abstract scope (highest network SNR, 76.9); the unverified Hawking area-theorem clause was removed and supabase/seed.sql was regenerated to match

### Errata (historical entries corrected)
- Test counts in the 0.2.0 entry ("106 Playwright tests") are stale. The current docs gate number is 176 executed Playwright tests, and all gated docs must agree on it. Sourced declaration counts at scout time were 119 tracked / 126 including untracked for E2E and 260 sourced unit declarations in 22 files (snapshot). Sourced counts are declarations, not run results; re-measure at release.
- The timeline claim in the 0.2.0 entry ("1910-2020, 4 tracks") was already wrong at its tag. At v0.2.0-beta.1 the timeline (`webapp/src/lib/learn/timeline.ts`) spans 1900-2022 with 8 tracks and 28 entries; current HEAD spans 1900-2026 with 8 tracks and 51 entries.
- Release dates in the historical headers do not match the git tags. Verified with `git for-each-ref`: v0.2.0-beta.1 creatordate 2026-09-16 (header says 2026-01-15) and v0.1.0-beta.1 creatordate 2026-09-15 (header says 2025-12-01). The v0.2.0-beta.1 commit is contained in `remotes/gitlab/main` only; it is not an ancestor of the pwa-ipad HEAD.
- Version fields are placeholders, unchanged at both tags and at HEAD: `webapp/package.json` is 0.0.0 and `pyproject.toml` is 0.1.0. Release identity lives in the git tags, not in these files.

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
