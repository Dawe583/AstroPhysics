# Skeleton → staggered content (60fps.design rank 4) — implementation report

Work item: 60fps SKELETON → STAGGERED CONTENT (research rank 4).
Worktree: `.worktrees/pwa-ipad` (branch `pwa-ipad`, HEAD `5157ebe`). Patch: `patch.diff` (2 files, +114/−102; the large count is re-indentation of the chart JSX).
Scratch tree: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl2-skeleton` (archive of HEAD + symlinked node_modules).
`git apply --check --reverse patch.diff` passes against the scratch state, so the patch applies cleanly to HEAD.

## What changed

### webapp/src/components/widgets/OverviewCharts.tsx
- The grid is now `motion.div` with `variants={listVariants} initial="hidden" animate="show"`; each of the two chart cards is wrapped in `motion.div variants={itemVariants}`. This is the content side of the skeleton swap: the skeleton is the Suspense fallback in `OverviewPage.tsx` (outside this patch's file ownership), and the stagger plays the moment the lazy chunk mounts, so the load reads as skeleton → staggered cards instead of skeleton → pop.
- `h-full` added to both `NeuCard`s so the two grid cards keep equal row height after the extra wrapper element (the wrappers are the grid items now).
- No copy changes, no ARIA changes: both `role="region"` text-alternative tables and the `role="status"` empty-pie branch are untouched; no new live regions (one polite announcement max is preserved).
- Chart entrance is container-only (opacity + y on the wrapper). Recharts stays `isAnimationActive={false}`; no SVG path data is animated.

### webapp/src/components/ui/Skeleton.tsx
- Added `motion-reduce:animate-none` next to `animate-pulse`. The shimmer itself is already cheap: `.nm-skeleton::after` (neumorphism.css) is a `translateX` gradient sweep (transform only) and `animate-pulse` is opacity only. The shimmer is already paused under `prefers-reduced-motion` by the global block in `neumorphism.css` (`.nm-skeleton::after { animation: none; }`); this class makes the pulse pause explicit at the component level too, using the repo's Tailwind `motion-reduce:` pattern (cf. `DockBar.tsx`).
- `role="status"` + Czech default label / explicit `label` prop semantics unchanged.

## Reduced-motion handling
`OverviewCharts` calls framer-motion `useReducedMotion()` (repo pattern: `NeuTabs`, `EmptyState`, `NeuProgress`, …). Under `prefers-reduced-motion` the container variants become `{ hidden: {}, show: {} }` and each card only fades (`opacity 0→1`, 150 ms) with no y-slide and no stagger. `Skeleton` relies on CSS: the global reduced-motion block plus the new `motion-reduce:animate-none` class.

## Verification (scratch only, no full build)

Existing coverage for the two files: `grep -rln "Skeleton\|OverviewCharts" webapp/src --include='*.test.*'` returned nothing, so scratch behavioral tests were added in the scratch tree only (excluded from `patch.diff`):
- `webapp/src/components/ui/__tests__/Skeleton.test.tsx` — status role + Czech default label, explicit label, `animate-pulse` present together with `motion-reduce:animate-none`.
- `webapp/src/components/widgets/__tests__/OverviewCharts.test.tsx` — both card headings and both text-alternative regions render; the two card wrappers start hidden (`opacity: 0`, `translateY(8px)`) and reach `opacity: 1` (stagger); under a mocked reduced motion they start without any `translateY` and only fade.

### oxlint
```
$ cd $SCRATCH/webapp && nice -n19 npx oxlint -c .oxlintrc.json src/components/ui/Skeleton.tsx src/components/widgets/OverviewCharts.tsx
exit=0
```
(no findings)

### TypeScript (typecheck only, `noEmit` is already set in tsconfig.app.json)
```
$ cd $SCRATCH/webapp && nice -n19 npx tsc -p tsconfig.app.json
exit=0
```

### vitest (scratch behavioral tests)
```
$ cd $SCRATCH/webapp && nice -n19 npx vitest run --maxWorkers=1 src/components/ui/__tests__/Skeleton.test.tsx src/components/widgets/__tests__/OverviewCharts.test.tsx
 Test Files  2 passed (2)
      Tests  6 passed (6)
```

### vitest (full existing suite in scratch)
```
$ cd $SCRATCH/webapp && nice -n19 npx vitest run --maxWorkers=1
 Test Files  51 passed (51)
      Tests  433 passed (433)
```
51 files / 433 tests = the 49 existing files / 427 existing tests plus the 2 scratch test files / 6 scratch tests. No regressions.

## Risks / Q flags
- **Stagger trigger**: it runs on mount of the lazy `OverviewCharts` chunk; there is no internal data-loading state to hook (props are computed synchronously by `OverviewPage`). The skeleton→content swap itself lives in `OverviewPage.tsx`'s Suspense fallback, which is outside this patch's ownership.
- **Q-COPY untouched**: no user-visible strings changed (the diff with `-w` shows only structural lines).
- **Visual check pending**: the stagger timing (listVariants 45 ms, itemVariants 320 ms) is not visually verified here; Playwright/browser launch is broken in this environment. Values are the already-established tokens from `lib/motion.ts`, not new numbers.
- **Reduced motion is fade-only**: `useReducedMotion` also makes framer-motion drop transform animations automatically; the explicit branch keeps the fallback deterministic (150 ms opacity).
- `nm-skeleton` shimmer pause depends on the existing global CSS block in `neumorphism.css` (not modified, per file ownership).
