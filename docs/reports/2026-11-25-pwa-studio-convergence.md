# PWA studio convergence hand-off — 2026-11-25

## Published work

- Root PR: https://github.com/Dawe583/AstroPhysics/pull/2 (`feature/pwa-convergence`)
- Astro Studio PR: https://github.com/Dawe583/Project_String/pull/2 (`feature/exoplanet-system-panel`)
- Exoplanets PR: https://github.com/Dawe583/AstroPhysics-exoplanets/pull/1 (`feature/astro-studio`)

## Verified evidence

| claim | evidence |
|---|---|
| TRAPPIST-1 TESS product is real and reproducible | Sector 70, TIC 278892590, sha256 `c4b09aa5…3bcbf60`; tests 13/13 |
| L 98-59 TESS product is real and reproducible | Sector 2, TIC 307210830, sha256 `516d3ee2…26ba8d4`; tests 17/17 after identity hardening |
| Naive TRAPPIST-1 fold is not a measurement | archive ephemeris +0.056±0.099%, epoch error 16.6 min vs 36.1 min duration |
| Data-driven recovery exists but is not an ephemeris correction claim | offset +154.2 min, depth 0.961±0.099%, BLS/SAP agree; one sector cannot assign cause |
| astro-studio gate is green | 677/677; endpoint 93/93; panel 67/67 |
| webapp integration builds | `tsc` rc0, `lint` rc0, `npm run build` rc0; vite preview returned 200 for `/`, `/studio`, `/studio/index.html`, donor `app.js`, donor `three-bundle.js` |
| studio donor is inside the PWA | `dist/studio/index.html` exists; donor `sw.js` absent; root SW precaches studio assets |

## Commits added in this convergence branch

- `.gitmodules` mapping for embedded research repositories
- exact gitlink pins for exoplanets and astro-studio
- deterministic `scripts/vendor-studio.mjs`
- vendored `/studio` artifact
- `/studio` and `/studio/:panelId` iframe bridge
- navigation/command-palette/mobile-dock entries
- Vercel rewrite exclusion for `/studio/`
- 14-route e2e contract updates

## Remaining risks

- Root GitLab push failed once with HTTP Basic access denied; GitHub is published. Nested repo GitLab pushes succeeded.
- Browser/e2e runtime was not rerun after the 14-route update because CPU pressure was already high; static build and typecheck pass.
- The vendored donor still expects root `/api` routes for live compute. Static/offline panels degrade according to donor behavior; full compute convergence is future M3/M4.
- The all-in-one PWA is not complete yet: next milestones are compute adapter/degradation, general fold evaluation beyond TRAPPIST-1, and L 98-59 fold evidence.
