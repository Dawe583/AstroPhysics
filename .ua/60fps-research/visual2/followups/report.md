# Visual follow-ups — RoadmapRadar labels + lab constants row / unit chips

**Worktree:** `.worktrees/pwa-ipad` @ `fdc490c` (branch `pwa-ipad`) · **Date:** 2026-12-12
**Inputs:** Q flag in `.ua/60fps-research/visual2/work/report.md` (radar labels clip), Q-LAB-CONSTANTS-ROW + Q-LAB-UNIT-CHIPS in `.ua/60fps-research/visual2/study/report.md`.
**Directive:** labels must fit inside the SVG at 768/1024/1440 (measured); lab rows/chips must wrap or scroll at 320/768, no clipping, no page overflow. No copy changes, no behavior changes, no comments.

## Method

- Scratch copy of the worktree HEAD in `/private/var/.../opencode/vis-followups` (worktree never modified; only this `followups/` dir was written).
- Scratch-only `webapp/playwright.config.ts`: single-process Chromium (`--single-process --no-zygote --no-sandbox --disable-gpu`), port 5316. Excluded from the patch.
- Probe spec measured, per width: for the radar, every `<text>` `getBBox()` against the `viewBox` edges; for the lab, every card child's bounding box against the card border box, each `<select>` row's `scrollWidth`/`clientWidth`, and `document.documentElement.scrollWidth` vs `innerWidth`.
- Widths probed: 320 (radar/lab), 360 (lab), 768, 1024, 1440. Dark theme default.
- Dev-server fonts fail the Vite allow list in the scratch (symlinked `node_modules`), so text metrics use fallback fonts in both the before and after runs; the comparison is like-for-like.

## Evidence (before → after)

### RoadmapRadar (`webapp/src/components/viz/RoadmapRadar.tsx`)

Overflow past the right/left viewBox edge, in SVG user units (viewBox is `0 0 280 280`); negative = inside the edge by that margin.

| width | SVG rendered | before right | before left | after right | after left |
|---|---|---|---|---|---|
| 320 | 218.8 px | **+72.8** | **+17.3** | −2.4 | −7.5 |
| 768 | 290 px | **+72.8** | **+17.3** | −2.3 | −7.5 |
| 1024 | 382 px | **+72.8** | **+17.3** | −2.3 | −7.5 |
| 1440 | 590 px | **+72.8** | **+17.3** | −2.3 | −7.5 |

Worst label before: `Elektromagnetismus`, anchor `start`, right edge 352.8 (clipped). Worst after: `Mechanika`, right edge 277.7 (2.3 units inside). The long label now wraps to two lines of max width 54.2; `Mechanika` stays one line (56.2).

Expressed on screen (user units × rendered/280), the before clipping is 75.4 px @768, 99.3 px @1024, 153.3 px @1440; after it is 0 at every width. (The Q flag quoted 18/34/88 px — smaller, but the same growing-with-width phenomenon; see Q-RADAR-METRIC.)

Fix: radius budget 104 → 84, label ratio 1.18 → 1.12, a per-label wrap budget derived from the anchor side, and balanced `<tspan>` wrapping (estimate 5.5 px/char at font 11, line height 13). Anchor logic unchanged. No text was changed or truncated.

### Lab

| tab | width | before | after |
|---|---|---|---|
| Konstanty | 320 | worst header row `scrollWidth` 222 > `clientWidth` 216 (**+6**); 0 spill past card | row 216/216, **0** |
| Konstanty | 360 | worst header row +2 | **0** |
| Konstanty | 768 | 0 | 0 |
| Převodník | 768 | select row `scrollWidth` 206 > `clientWidth` 179 (**+27.5**); 2nd select right 500.8 vs card right 490.3 (**+10.5 past card**) | row 179/179, max child right 404.8 (68.5 inside the row), **0 past card** |
| Převodník | 320 | select rows already fit (212/212) | unchanged |
| Převodník | 360 | select rows already fit (252/252) | unchanged |

Document horizontal overflow was 0 before and after at every probed width (`scrollWidth == innerWidth`).

Fix: constants header row `flex-wrap` + `min-w-0` on the symbol/name span + `shrink-0` on the copy button; both converter select rows `flex-wrap` (the second select moves to its own line at 768 instead of being clipped by the card).

The study report quoted a 52 px constants spill and a 295 px chip spill. At HEAD `fdc490c` my probe measures +6 px and +27.5 px for the same elements (see Q-LAB-METRIC); the defects are real and are 0 after the patch.

## Remaining / not fixed (Q flags)

- **Q-LAB-MATH-SPILL** (outside this item): in `UnitConverter.tsx` card 3 the two `MathFormula` (KaTeX) expressions still paint **40.4 px past the card @768** and **7 px @320** (no page overflow). The unit-chip work does not touch them; fixing needs a `MathFormula`/wrapper decision.
- **Q-RADAR-SCALING** (outside ownership): the component's `max-w-[280px]` is defeated by the unlayered `svg { max-width: 100% }` rule in `webapp/src/index.css`, so the radar renders 290/382/590 px at 768/1024/1440 and its 11-unit font renders up to ~23 px at 1440. Labels now fit at every scale, but the sizing question is open.
- **Q-RADAR-METRIC**: the polish Q flag's 18/34/88 px numbers did not reproduce with this probe basis (text bbox vs viewBox edge: 72.8 user units, i.e. 75/99/153 screen px). Same defect, different measurement basis.
- **Q-LAB-METRIC**: the study's 52 px / 295 px did not reproduce either (+6 px / +27.5 px here). Same defects, different measurement basis.
- **Q-COPY**: unchanged; no copy was touched.

## Commands and gate outputs (scratch, `nice -n19`)

```
$ npx playwright test e2e/99-vis-followups-probe.spec.ts --workers=1 --reporter=list
  8 passed (1.5m)     # before and after

$ cd webapp && npx oxlint -c .oxlintrc.json src/components/viz/RoadmapRadar.tsx \
    src/components/lab/ConstantsPanel.tsx src/components/lab/UnitConverter.tsx
oxlint exit=0

$ npx tsc -p tsconfig.app.json --noEmit
tsc exit=0

$ npx vitest run --maxWorkers=1 src/components/lab/__tests__/UnitConverter.test.tsx
 Test Files  1 passed (1)
      Tests  1 passed (1)

$ npx vitest run --maxWorkers=1 src/lib/astro/__tests__/science-battery.test.ts
 Test Files  1 passed (1)
      Tests  105 passed (105)

$ git apply --check patch.diff   # against a clean checkout of HEAD fdc490c
apply --check: OK (clean against HEAD tree)
```

## Deliverables

- `patch.diff` (3 files, +43/−9): `RoadmapRadar.tsx`, `ConstantsPanel.tsx`, `UnitConverter.tsx` only.
- Probe before/after summary lines (pasted above) from the scratch Playwright run; the scratch tree is at `/private/var/.../opencode/vis-followups`.
