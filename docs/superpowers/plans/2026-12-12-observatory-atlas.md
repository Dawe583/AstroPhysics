# Observatory Atlas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dashboard skin with a usable scientific atlas across all sixteen routes.

**Architecture:** Keep route and storage contracts. Use shared typography, materials and navigation; use bespoke instruments for the photometry, compact-object lab and NICER reader. Views read checked-in data, not remote services.

**Tech Stack:** React, TypeScript, Vite, CSS, SVG, KaTeX, Vitest, Playwright.

**Spec:** [Approved Observatory Atlas direction](../../design/OBSERVATORY-ATLAS.md)

## Global constraints

- Preserve Czech/English locale settings, keyboard use, themes, contrast, safe areas, data provenance and all scientific caveats.
- Do not rewrite Git history, study plans, the scientific archive or the distribution contract.
- Verify with a clean production build as well as a local development server. Never accept images solely because a screenshot changed.

## Review focus

- A 320 px viewport and long Czech labels must not break the page.
- Light theme, dark theme and high contrast must distinguish text from surfaces.
- Keyboard and touch should access the same samples and presets.
- An illustrative compact star is not a new inference or a full equation-of-state solution.
- Real data, download names and existing deep links must survive updates.

## 1. Navigation and surfaces

- [x] In `webapp/e2e/observatory-atlas.spec.ts`, exercise visible navigation names and mobile sizing; run it before changing the shell.
- [x] Replace the layout components, icon paths and theme tokens in `webapp/src/components/layout`, `webapp/src/components/ui` and `webapp/src/styles`. Remove decorative global motion. Use a labeled rail, thumb navigation, accessible palette and offline fonts.
- [x] Check the 16 routes below, including focus restoration, safe area and reduced motion.

## 2. Transit workbench

- [x] Pin the selected scan offset, matching original flux and tabular alternatives in a browser test.
- [x] Rebuild `webapp/src/pages/ObservatoryPage.tsx` around a clearly marked stellar illustration, a data cursor covering all scan trials and the existing scientific reading. Avoid decimation for the selected point or error band.
- [x] Verify keyboard, reset and both locales against `trappist1-b-fold.json`.

## 3. Compact-object lab and NICER

- [x] Test gravitational redshift, invalid radii, monotonicity and screen interactions before building.
- [x] Add a lazy working surface at `/lab?tab=star`, keeping the default calculator route. Share the saved study's source values, keep a separate radius comparison for the reader, and link both directions.
- [x] Verify the model, chapter count, bilingual export, KaTeX, and chart alternatives.

## 4. Route inventory and release

- [x] Bespoke: `/` transit, `/lab` instruments, `/research` reader, `/viz` orbit.
- [x] Inspect and refine science and study layouts: `/systems`, `/gw`, `/learn`, `/ladder`, `/studies`, `/prehled`.
- [x] Inspect and refine workflow and support layouts: `/projects`, `/tasks`, `/resources`, `/roadmap`, `/settings`, `/install`. Check the not-found fallback too.
- [x] Run `npm test`, `npm run build`, lint, browser tests, responsive visual review and `git diff --check`. Compare with the untouched baseline.

## Verification notes

- The isolated base was `6e354c0`. Production build and 430 original unit tests passed before the change. The new build and 437 unit tests passed; the science and color scripts checked 21 and 113 assertions respectively.
- Visual review covered both themes across five widths, four control states and six dedicated instrument views before accepting expectations. The full Chromium sweep passed 257 tests; two preview-only tests skipped as designed. One simulated account return test timed out. On the pristine base that same test failed four of six repeat runs; when the route actually finished mounting, the returning account label was absent. The redesign does not modify identity storage or server behavior.
- All 39 targeted production-bundle tests passed, including online → offline → reconnect, catalogs, the NICER reader and the three interactive instruments. These are local Chromium checks, not a deployed-site or physical-device certification.
- Deliver via a review branch. A successful build alone is not evidence that a hosting provider has deployed it.
