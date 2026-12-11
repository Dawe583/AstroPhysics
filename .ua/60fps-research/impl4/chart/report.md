# 60fps chart morph — HrDiagram (conservative slice)

Work item: 60fps CHART MORPH between ranges (research rank 9), conservative slice.
Base: pwa-ipad worktree HEAD fd84107. Only file changed: `webapp/src/components/viz/HrDiagram.tsx` (8 insertions, 2 deletions).

## Changes

- Marks now morph on filter/range change instead of snapping, using the Recharts 3.10 `Scatter` animation engine:
  - `isAnimationActive={!reduceMotion}`
  - `animationDuration={350}` (300–400 ms window)
  - `animationEasing` = `cubic-bezier(0.16,1,0.3,1)`, derived from `easeOutExpo` in `webapp/src/lib/motion.ts`
  - `animationMatchBy={matchByDataKey("name")}` so each star interpolates from its own previous geometry instead of by array index
- The interpolation is Recharts' point interpolation: matched points translate (`cx`/`cy`) and interpolate symbol size (circle radius); added points grow from size 0. No SVG `d` morphing and no extra path generation.
- Data values, table and named chips update immediately; only the marks animate.
- `role="img"` / `aria-label` and all UI copy are unchanged (Q-COPY untouched).

## Reduced-motion handling

- `useReducedMotion()` from framer-motion (the repo pattern already used in `MassRadiusPanel`, `StudyHeatmap`, `OverviewCharts`) gates `isAnimationActive`. When the OS prefers reduced motion, marks redraw instantly, i.e. the pre-change behavior.
- Verified: with reduced motion on, radii are full size immediately and no animation handles are registered.

## Axis domain

- `XAxis domain={[35000, 2000]}` and `YAxis domain={[0.0001, 300000]}` are constants in this component, so there is no axis domain change to animate on filter/range change. No axis animation code was added; if a future range selector changes domains it needs an explicit interpolation (follow-up).

## Verification (scratch worktree)

Existing HrDiagram tests: none.
```
$ grep -rln "HrDiagram" webapp/src --include='*.test.*'
(no output)
```

Lint (config lives at `webapp/.oxlintrc.json`; the task command's repo-root path does not exist):
```
$ nice -n19 npx oxlint -c .oxlintrc.json src/components/viz/HrDiagram.tsx
(no output, exit 0)
```

Typecheck:
```
$ nice -n19 npx tsc -p tsconfig.app.json --noEmit
(no output, exit 0)
```

Scratch behavioral test (`webapp/src/components/viz/__tests__/HrDiagram.test.tsx`, scratch only, not in the patch because of strict file ownership). It renders the real Recharts chart (only `ResponsiveContainer` is stubbed to a fixed 640x340 size) and drives animation deterministically through Recharts' exported `AnimationControllerProvider`:
1. reduced motion on → 4 circles after main-filter with synth off, all at full radius, zero animation handles;
2. motion on → animation duration is 350 ms; after settling all 182 marks have full radius; switching to the main filter leaves 124 marks and the table caption immediately reports 124 while marks stay at full radius; switching back to "Vše" renders 182 marks with added points starting at radius 0 and growing to partial radii before settling at the final geometry.
```
$ nice -n19 npx vitest run --maxWorkers=1 src/components/viz/__tests__/HrDiagram.test.tsx
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

Full webapp suite (existing 427 tests + 2 scratch tests):
```
$ nice -n19 npx vitest run --maxWorkers=1
 Test Files  50 passed (50)
      Tests  429 passed (429)
```

Patch:
```
$ git diff --stat -- webapp/src/components/viz/HrDiagram.tsx
 webapp/src/components/viz/HrDiagram.tsx | 10 ++++++++--
 1 file changed, 8 insertions(+), 2 deletions(-)
```

## Risks / Q flags

- Recharts' JS animation re-renders scatter symbols per frame. The chart caps at 182 points (12 presets + 170 synthetic). No rendered visual/perf pass was done in this slice; real-device 60fps is not measured here (standing rule: motion changes need a rendered check).
- Recharts' default interpolator drops removed points immediately (no exit interpolation); added points grow in. Accepted limitation of the conservative slice.
- `matchByDataKey` requires recharts >= 3.9; installed 3.10.1 (`^3.10.1` in webapp/package.json).
- `animationEasing` is typed as a cubic-bezier template literal; the constant is annotated accordingly and derived from the shared `easeOutExpo` token.
- Q-COPY: no copy touched. Q-PUSH: not pushed; deliverable is the patch only.
