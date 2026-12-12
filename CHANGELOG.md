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
- UI chrome is wired to the CS/EN translation dictionary (1302 keys per locale after the wave-6 per-area dict-w6 files were merged; cs and en key sets are symmetric), so English mode translates shell and panel chrome instead of leaving it in Czech
- Server workspace sync enforces a per-user cap of 100 slots when creating a new slot; saves to existing slots and slot deletes are not blocked by the cap
- Screenshot spec 05 now asserts baselines with toHaveScreenshot (44 PNG baselines in the spec snapshot directory) instead of only capturing screens
- Server tests cover concurrent workspace PUTs with the same base version: exactly one write wins and the other receives a version conflict
- TRAPPIST-1 worktree copies were updated at their HEAD baselines and the MAST probe note was recorded in the exoplanets copy; the live MAST probe then succeeded (Sector 70 offers 20 s and 120 s SPOC products; the 120 s product obsid 191170044 was downloaded and fold-verified in the worktree copy)
- 60fps motion system across the PWA: motion tokens for pill, check and sheet transitions, tactile press and value feedback, staggered chart entrances, progress fill sweep with digit reveal, toast recipe, breathing empty states, success burst, sheet enter with background recede, plus-to-check morph, one-shot 3D logo flip, scroll-snap scrub affordance, card-ready 3D reveal, HR diagram mark morphing and overview hierarchy polish - all reduced-motion gated
- Account deletion endpoint per the Q-DEL policy: 204 response, password re-confirmation and session revocation
- CSP in report-only mode with a sanitized report endpoint

### Changed
- Updated docs/api/index.md with examples links
- Enhanced API reference with complete request/response examples

### Fixed
- Missing documentation files referenced in docs/README.md
- Sync conflict after page reload is now covered end to end; a confirmed overwrite takes a local backup first and aborts if that backup fails, and push/pull can no longer surface unhandled rejections from serialization failures
- Unhandled promise rejections fixed across shell, planner, lab and sync code (notification permission, audio context close, file reads, radar fetch timeout via a shared timeout signal)
- Accessibility gaps closed on the refreshed UI surfaces: chart text alternatives, live regions for GW selection and converter results, 44px summary targets, touch-visible note and resource actions
- seed.sql INSERT syntax (extra VALUES parens) corrected and regenerated; the regenerated seed applied to local Postgres (720 rows, RLS 8/8)
- https-only link allowlist and pinned markdown sanitizer behavior
- Light-curve chart accessible name and description; observatory source-link glyph; inline research math detection; orbital uncertainty explanation; mass-radius panel deferred until near viewport
- Radar label containment and lab constants/unit row wrapping
- GW250114 catalog note corrected to the GWTC-5.0 abstract scope (highest network SNR, 76.9); the unverified Hawking area-theorem clause was removed and supabase/seed.sql was regenerated to match
- PWA install precache is split to a 14-entry core shell (13 unique files; / and /index.html duplicate; priority files plus entry JS/CSS assets from dist/index.html) and lazy assets are runtime-cached on first fetch; the service worker clones responses synchronously before returning them, fixing a runtime-cache path that failed on an already-used body
- Markdown preview no longer statically imports KaTeX; it renders asynchronously through the single lazy KaTeX loader shared with MathFormula
- FocusTimer persists at most once per 10 seconds while running, with immediate writes on pause, mode, or finish transitions and a flush on pagehide or unmount
- Dates and numbers follow the selected UI language through locale-aware date formatting and Intl.NumberFormat instead of always using Czech formatting
- Educational subtrees that remain in Czech are marked with lang="cs" so assistive technology does not read them as English in English mode
- Removed three unused webapp dependencies: @radix-ui/react-tooltip, @tanstack/react-query, and react-day-picker
- Server origin guard covers unsafe methods, including the session-cookie case when neither Origin nor Referer is present
- Workspace history returns version, payload size, and timestamp without loading payload blobs
- Unhandled server errors return a generic 500 response without internal detail
- Safe GET requests now retry with bounded jitter and honor Retry-After
- Form semantics are real again: required-field contract and 422 field mapping
- ISCO and efficiency are prograde-only per Q-ISCO-DOMAIN, in both the astro and studio copies
- Responsive wrapping and spacing pass across study, surge, work, account and chrome pages; long tokens wrap in the systems catalog and light-curve method captions; global wrapping primitives and badge hardening keep document overflow at 0 across 204 viewport/theme combinations
- One live Vercel configuration in webapp; the root duplicate is gone

### Errata (historical entries corrected)
- Test counts in the 0.2.0 entry ("106 Playwright tests") are stale. The current docs gate number is 207 collected Playwright tests in 21 spec files (`npx playwright test --list` in the worktree), and all gated docs must agree on it. Execution evidence comes from the gate5 logs, not a new run: the full run collected 205 tests (203 passed, 1 failed in 08-account-flow on a 60s timeout, 1 skipped in 09-offline-pwa without PWA_PREVIEW_URL) and the separate preview run passed the then-single 09 test (1 passed); two tests were added after gate5 (the cold-route test in 09 and the learn-tabs test in 20-i18n-en), so they are part of the 207 collected total but were not executed by gate5. Sourced declaration counts at recount time (literal test(/it( calls at a word boundary, not preceded by a dot so RegExp.test( calls are excluded): E2E 134 declarations in 21 tracked spec files, and the same 134 including untracked files because no untracked spec files exist (the file-level test.skip guard in 09 is not a test case and is excluded); unit 324 declarations in 33 tracked test files, 330 in 34 files including the untracked ErrorBoundary test file. Sourced counts are declarations, not run results; re-measure at release. Gate7 (waves 5+6 integration, 2026-12-10) then executed the full suite: vitest 392 passed in 39 files, server pytest 106 passed, Playwright main run 191 passed with 9 screenshot-baseline diffs regenerated (radius token remap) and re-asserted 41/41, 4 placeholder-text timeouts fixed in specs and re-run green (43/43 in specs 06+07), 1 isolated-green flake in 08, 2 skipped-by-design in 09 without PWA_PREVIEW_URL, and the separate preview run passed both 09 tests (2 passed). Declaration recount at gate7 (same stated method): E2E 135 declarations in 21 spec files; unit 360 declarations in 39 test files (tracked and on disk now coincide). Wave-5/6 figures supersede the gate5 snapshot above for current state; the gate5 history sentences remain as the record of that run.
- The timeline claim in the 0.2.0 entry ("1910-2020, 4 tracks") was already wrong at its tag. At v0.2.0-beta.1 the timeline (`webapp/src/lib/learn/timeline.ts`) spans 1900-2022 with 8 tracks and 28 entries; current HEAD spans 1900-2026 with 8 tracks and 78 entries.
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
