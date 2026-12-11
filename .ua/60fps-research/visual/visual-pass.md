# Rendered visual pass — motion waves 1–3

- Date: 2026-12-11
- Worktree: `.worktrees/pwa-ipad` (branch `pwa-ipad`), HEAD `fd84107`. No tracked file touched; the only in-repo write is this directory.
- Method: repo archive of HEAD in a scratch tree outside the repo (`/private/var/.../opencode/visual-pass`), node_modules symlinked, Playwright Chromium launched with the single-process workaround (`--single-process --no-zygote --no-sandbox --disable-gpu`), `--workers=1`. Viewports 390x844 and 1440x900. Reduced motion emulated via `reducedMotion: "reduce"`.
- Scope: 10 scratch-only tests (deleted afterwards), all passed. This pass asserts element presence, settle and cleanliness; it does not assert pixel-perfect visuals. PNGs are evidence for human review.

Route note: the app's study route is `/studies` (the task wrote "/studium"), and the planner progress ring (ProgressRing) lives on `/studies`, not `/systems`; the segmented pill (NeuTabs) is verified on `/lab`, because `/studies` has filter pills, not a tablist. Both patterns are covered.

## Verdicts

| Page / pattern | Motion under test | Verdict | Evidence |
|---|---|---|---|
| `/prehled` | skeleton → staggered charts | OK | `prehled-skeleton-390.png` → `prehled-charts-loaded-390.png`; skeleton count 0 after load, chart wrappers opacity 1/1, no console errors |
| `/prehled` 390/1440 | charts + progress bar | OK | `prehled-390.png`, `prehled-1440.png`; no overflow, no running animations after settle |
| `/studies` | ProgressRing sweep | OK | offset 345.575 stable; after marking 2 week states offset 317.93 (aria-valuenow 8 %), then stable again — `studies-patterns-390.png` |
| `/studies` | filter pill press | OK | `aria-pressed=true` after click — `studies-patterns-390.png` |
| `/studies` | heatmap scrub strip | OK | `scrollWidth 616 > clientWidth 308`, `overflow-x: auto`, `scroll-snap-type: x` |
| `/lab` | segmented tab pill (NeuTabs) | OK | exactly one `aria-selected=true` before and after switching tab — `lab-tabs-pill-390.png` |
| `/systems` | archive page | OK | `systems-390.png`, `systems-1440.png`; no overflow, no errors |
| `/tasks` | kanban plus→check morph | OK | path `M5 12L19 12M12 5L12 19` → mid → `M6 12L11 18L20 4`; `aria-pressed=true`; card stayed in the "V běhu" column (in-place morph) — `kanban-before-1440.png`, `kanban-morph-mid-1440.png`, `kanban-after-1440.png` |
| Modal (NeuModal) | background recede | OK | open `matrix(0.98, 0, 0, 0.98, 0, 0)` → closed `none`; `data-neu-modal-count` 1 → absent; opener focused after close — `modal-open-1440.png`, `modal-closed-1440.png` |
| Menu sheet (vaul) | background recede | OK | open `matrix(0.98, ...)` → closed `none`; dock opener focused after close — `sheet-open-390.png`, `sheet-closed-390.png` |
| Dock bar | active capsule travel | OK | active `Pozorování` → `Studium`; capsule x 57 → 109 — `dock-active-390.png` |
| Toast (sonner) | toast trigger | OK | `Odhlášeno — data zůstávají v prohlížeči.` (auth endpoints mocked) — `toast-settings-1440.png` |
| Reduced motion | 3 routes + modal | OK | no running animations, 0 elements changed over 400 ms; modal open leaves `#main-content` at `none` (documented design) — `reduced-*.png` |

Summary: 13 checked patterns, all OK. Nothing measured warrants TUNE or BUG. Aesthetic quality of the PNGs still needs a human eye.

## Console errors

None. Every test collected `console` messages of type `error` plus `pageerror`; all 10 runs ended with an empty list. `/settings` auth calls were mocked (`/api/auth/me` 200, `/api/auth/logout` 204) so the toast check measures app noise only.

## Horizontal overflow

`document.documentElement.scrollWidth` vs `window.innerWidth` after settle:

| Route | Viewport | scrollWidth | innerWidth | Verdict |
|---|---|---|---|---|
| `/prehled` | 390x844 | 390 | 390 | OK |
| `/studies` | 390x844 | 390 | 390 | OK |
| `/systems` | 390x844 | 390 | 390 | OK |
| `/tasks` | 390x844 | 390 | 390 | OK |
| `/prehled` | 1440x900 | 1440 | 1440 | OK |
| `/studies` | 1440x900 | 1440 | 1440 | OK |
| `/systems` | 1440x900 | 1440 | 1440 | OK |
| `/tasks` | 1440x900 | 1440 | 1440 | OK |

No overflow violation. The long `/systems` table scrolls inside its own `ap-table-scroll` region, not the document.

## Reduced motion

| Route | Running animations after settle | Elements changed over 400 ms | Verdict |
|---|---|---|---|
| `/prehled` | none | none | OK |
| `/studies` | none | none | OK |
| `/tasks` | none | none | OK |

Modal open under reduce: `#main-content` transform stays `none` (the global reduced-motion block overrides the 0.98 recede by design) — `reduced-modal-open-390.png`. Method: `document.getAnimations()` playState plus a computed transform/opacity snapshot diff at t and t+400 ms (covers JS-driven framer-motion state, not only CSS animations).

## Not covered in this pass

- Success burst (FocusTimer / WeeklyReview / MonthlyGoals): not reachable without finishing a 25-minute focus session or completing all due tasks.
- Error-boundary retry state: not naturally triggerable.
- EmptyState, slider/controlled-input tactility (SnrCalculator, LightcurveLab): on routes outside this pass. The MassRadiusPanel disclosure on `/systems` was rendered but not interacted with.
- Snap-strip gesture momentum is native browser behavior, not measured; only the scrollable geometry is verified.
- Environment artifact, not an app defect: with node_modules symlinked into the scratch tree, Vite needs `server.fs.strict=false` in the scratch config so @fontsource files are served (the first run logged 403 font errors in the console). The worktree config was not touched.

## Evidence files

`dock-active-390.png`, `kanban-after-1440.png`, `kanban-before-1440.png`, `kanban-morph-mid-1440.png`, `lab-tabs-pill-390.png`, `modal-closed-1440.png`, `modal-open-1440.png`, `prehled-1440.png`, `prehled-390.png`, `prehled-charts-loaded-390.png`, `prehled-skeleton-390.png`, `reduced-modal-open-390.png`, `reduced-prehled-390.png`, `reduced-studies-390.png`, `reduced-tasks-390.png`, `sheet-closed-390.png`, `sheet-open-390.png`, `studies-1440.png`, `studies-390.png`, `studies-patterns-390.png`, `systems-1440.png`, `systems-390.png`, `tasks-1440.png`, `tasks-390.png`, `toast-settings-1440.png`.
