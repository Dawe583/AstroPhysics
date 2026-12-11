# Visual polish 2 — WORK + ACCOUNT + CHROME (pages + layout/planner/widgets)

**Worktree:** `.worktrees/pwa-ipad` @ `302490b` (branch `pwa-ipad`) · **Date:** 2026-12-11
**Owned area:** TasksPage, ProjectsPage, ResourcesPage, RoadmapPage, SettingsPage, InstallPage, LayoutPage, NotFoundPage + `components/layout/**`, `components/planner/**`, `components/widgets/**`.
**Directive:** "Text must never wrap badly anywhere; all scaling perfect, no visual errors."

## Method

- Scratch copy of the worktree HEAD in `/private/var/.../opencode/vis-work` (worktree never modified).
- Playwright probe (single-process Chromium, `--workers=1`, `nice -n 19`) on `/tasks`, `/projects`, `/resources`, `/roadmap`, `/settings`, `/install`, `/layout`, `/404-route` at **320 / 360 / 390 / 768 / 1024 / 1440 px**, in **dark + light** (96 route×width×theme combos), plus palette, menu sheet and kanban probes.
- Metrics per combo: document/body horizontal overflow, per-element overflow past the viewport, per-element overflow past the parent block, content overflow (`scrollWidth > clientWidth`), clipped text, fixed-element clipping, sibling overlap.
- Second pass probes containment and sibling overlap, then re-probes after the fixes; before/after JSON in scratch `probe/probe-before.json`, `probe2-before.json`, `probe-after.json`, `probe2-after.json`.

## Evidence (before → after)

Document-level horizontal overflow was **0 in all 96 combos both before and after** (e2e contract `documentElement.scrollWidth <= width` holds at 320/390 for `/projects` and `/resources`). The real defects were inside cards:

| # | Route / width | Finding (measured) | Fix | After |
|---|---|---|---|---|
| 1 | `/tasks` @320 | Task-row title column squeezed to **26 px** (`scrollWidth` 78) by 44px checkbox + 44px toggle + 92px arrows + 44px delete on one nowrap-ish line; metadata pills spilled out of the column: "Vysoká" **+52 px**, "T03" **+13 px**, date **+4 px** | Row `gap-4` → `gap-2 sm:gap-4`; title block `min-w-0 flex-1` → `min-w-[9rem] flex-1 basis-[9rem] sm:min-w-0 sm:basis-0` (title gets its own line on phones); title `break-words` | title column **150 px**, `scrollWidth` 150, **0 pill spill**; actions wrap to line 2 |
| 2 | `/tasks` @360 | Same; pill spill **+72 px** | same | **0 spill** |
| 3 | `/tasks` @390 | Title column **36 px** (`scrollWidth` 78) | same | **220 px**, 0 spill |
| 4 | `/resources` @320–1440 | Absolute delete button (44×44, top-right) overlapped the kind badge by **40×40 px** at 320 (always visible on touch), even on hover at larger widths | Top row gets `pr-12` (reserves the button's 44px + 12px inset); card title `break-words` | badge right edge 239 vs button left 247 → **8 px gap** |
| 5 | `/roadmap` @320 | Stage card content only 176 px inside `ml-16 p-6` at 320; long topic words had no break room | Stage card `ml-14 p-4 sm:ml-16 sm:p-6`, topic + title `min-w-0 break-words`, intro/quote cards `p-5 sm:p-8` | card 232 px, 200 px content, no overflow |
| 6 | `/projects` @320–390 | Long project name/description could overflow the card (no break room, link buttons unconstrained) | `min-w-0 break-words` on name/description, `max-w-full [overflow-wrap:anywhere]` on link buttons | no overflow, no spill |
| 7 | `/tasks` kanban | Card title could overflow its column at 320 | card `min-w-0`, title `break-words` | no spill |
| 8 | planner widgets | MonthlyGoals input rows could compress below content; goal/habit titles had no min-width; StreakHeatmap header could not wrap; TodayPanel `p-8` at 320 | `min-w-0` on inputs and title spans + `break-words`, header `flex-wrap`, `p-5 sm:p-8` | no spill |
| 9 | `/install`, `/settings`, `/layout`, `/404` | No overflow/spill at any width; only breathing room: 404 card `p-10` → `p-6 sm:p-10`; install `h1` got `min-w-0 flex-wrap` | minor | unchanged geometry, more room at 320 |

Command palette and sheet are already correct: palette at 320 is 294 px wide (13 px inset each side), list `276/276` (no horizontal scroll); sheet is full-width 320 with grid `286/286`; dock and topbar have no fixed-element clipping at 320 (topbar brand is ellipsized by design via `.ap-truncate`).

## Remaining / not fixed (outside ownership)

- **Q-RADAR-LABEL** — `webapp/src/components/viz/RoadmapRadar.tsx` (not owned): axis labels at ratio 1.18 with `textAnchor=start` inside a 280 viewBox extend past the SVG right edge ("Elektromagnetismus" by 18 px @768, 34 px @1024, 88 px @1440) and are clipped. Needs a RoadmapRadar fix (bigger viewBox / wrapped labels); cannot be fixed from RoadmapPage without copy changes.
- **Q-CHART-BLEED** — `.ap-charts` mobile carousel uses `margin-inline: -16px` (`src/index.css`, not owned): the reported 16 px spill vs the page container at 320–390 is the intended full-bleed scroll strip, not a bug.
- **Q-NUMBERFLOW** — `number-flow-react` inside StatCard (ui/, not owned) reports `scrollWidth 35 > clientWidth 20` during digit animation; animation artifact, no visible clipping.
- **Q-TOPBAR-BRAND** — "AstroPhysics" is ellipsized at 320 by the documented single-line topbar design.
- Pre-existing oxlint warnings in Topbar/DockBar/Shell/InstallPage/MonteCarloPiLab were left untouched.

## Gates

- `npx oxlint` on the owned files/dirs: **0 errors**, warnings only (all pre-existing).
- `npx vitest run --maxWorkers=1 src/components/layout src/components/planner src/components/widgets`: **4 files, 9 tests passed**.
- `npx tsc -p tsconfig.app.json --noEmit`: **exit 0**.
- `git apply --check patch.diff` against worktree HEAD `302490b`: **clean**.

## Deliverables

- `patch.diff` (11 files, 250 lines) — only owned paths; `webapp/playwright.config.ts` (launch args + port 5314) was changed in the scratch copy only and is excluded from the patch.
- `shots/`:
  - `el-before-taskrow-320.png` / `el-after-taskrow-320.png`
  - `el-before-rescard-320.png` / `el-after-rescard-320.png`
  - `el-before-roadmap-stage-320.png` / `el-after-roadmap-stage-320.png`
  - `after-tasks-viewport-320.png`, `after-roadmap-viewport-320.png`
  - `el-before-topbar-320.png`, `el-before-dock-320.png`, `el-before-palette-320.png`, `el-before-sheet-320.png`
