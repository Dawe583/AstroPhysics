# Progress fill + counter tick (60fps research rank 5)

Work item: adopt the 60fps.design PROGRESS fill + counter tick.
Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl-progress` (git archive of worktree HEAD f84702d).
Patch: `patch.diff` (151 lines, 2 files).

## What changed

`webapp/src/components/ui/NeuProgress.tsx`
- Fill now animates `scaleX` (transform, origin-left) instead of `width`, so no layout per frame. 0.35 s `easeOutExpo` (Score Ring Fill Count sweep).
- New exported `DigitReveal`: splits the value into per-character `motion.span`s keyed by `index-char`; each glyph animates opacity 0→1, y 8→0, scale 0.82→1 over 0.2 s with a 17 ms per-index stagger (Circle Progress Fill Interaction). Because the key includes the character, only changed glyphs re-reveal on value updates.
- `showLabel` percentage now renders through `DigitReveal` with the same text content (`N %`, nbsp preserved).

`webapp/src/components/planner/ProgressRing.tsx`
- Ring fill is a clock-driven dash sweep: on mount the dash offset starts at the empty ring, flips to the target on the next frame, and CSS-transitions `stroke-dashoffset` for 0.63 s linear (matches the source `sweep = (time - 0.03) / 0.63`). Subsequent value changes reuse the same transition.
- The visible `N %` moved from the SVG `<text>` to an HTML overlay span (same font classes/size/color) so `DigitReveal` can render per-character spans. Copy unchanged.
- ARIA unchanged: wrapper keeps `role="progressbar"`, `aria-valuenow/min/max`, `aria-label`.

## Reduced-motion handling

Both components use framer-motion `useReducedMotion()` (the repo pattern already used in NeuProgress).
- Reduce: ring renders at the final dash offset with `transition: none`; bar renders at the final scale with duration 0; `DigitReveal` uses `initial={false}` and `{ duration: 0 }`, so final values appear instantly with no stagger.

## Verification (scratch)

`cd webapp && nice -n19 npx oxlint -c .oxlintrc.json src/components/ui/NeuProgress.tsx src/components/planner/ProgressRing.tsx`

```
exit=0
```

Scratch behavioral tests (removed before generating the patch; two files because framer-motion caches the reduced-motion media query at module init):
- `progress-motion.scratch.test.tsx`: progressbar/aria semantics for both components, clamping, percentage text, ring sweep reaching the final dash offset after a frame.
- `progress-motion-reduced.scratch.test.tsx`: with `matchMedia` matching reduce, ring is at the final offset instantly with `transition: none`, bar is at `scaleX(0.72)` instantly.

`nice -n19 npx vitest run --maxWorkers=1 <both scratch files>`

```
 Test Files  2 passed (2)
      Tests  6 passed (6)
```

Existing UI suite (no existing ProgressRing/NeuProgress tests exist - `grep -rl` found none):

`nice -n19 npx vitest run --maxWorkers=1 src/components/ui/__tests__/ErrorBoundary.test.tsx src/components/ui/__tests__/MathText.test.tsx src/components/ui/__tests__/mathTextParser.test.ts src/components/ui/__tests__/ThemeToggle.test.tsx`

```
 Test Files  4 passed (4)
      Tests  17 passed (17)
```

No full build was run (per instructions), so no `tsc` type check either.

## Risks / Q flags

- `scaleX` on the bar scales the pill radius horizontally, so at very low percentages the right cap looks slightly tapered. The alternative (animating `width`) is layout-per-frame and was rejected for the cheap-properties constraint.
- The source's blur 3.2→0 was dropped to keep the reveal to transform/opacity only; it uses opacity + y + scale instead.
- Ring sweep is linear (source formula); bar is ease-out (score-ring source). Both durations (0.63 s / 0.35 s) are inside the requested 0.35-0.63 s range.
- `DigitReveal` is exported from `NeuProgress.tsx` and becomes public through the ui barrel. If the team prefers it as a separate primitive, it can move later without behavior change.
- ProgressRing's `plannerRing` gradient id is still non-unique across multiple instances - pre-existing issue, untouched.
- Q-COPY untouched: all visible strings are byte-identical (`N %`, nbsp).
