# 60fps rank 10 - timeline scrub momentum (StudyHeatmap, FocusTimer)

Date: 2026-12-11. Worktree: `.worktrees/pwa-ipad`, HEAD 40d23ab. Patch: `patch.diff` (84 lines, 2 files).

## Files changed (exactly the ownership set)

- `webapp/src/components/widgets/StudyHeatmap.tsx`
- `webapp/src/components/planner/FocusTimer.tsx`

No new dependency, no gesture library, no JS scroll listener.

## Changes

### StudyHeatmap

- The week grid became a native horizontal snap strip: `grid grid-flow-col auto-cols-[minmax(2.75rem,1fr)] gap-2 overflow-x-auto overscroll-x-contain snap-x snap-proximity motion-safe:scroll-smooth`, each week button `snap-start`.
- `auto-cols-[minmax(2.75rem,1fr)]` keeps the previous 6 equal columns whenever they fit (wide cards: identical layout, 1fr tracks) and clamps each track at the 44 px touch target when the container is narrower, so the row overflows and can be scrubbed instead of squashing the buttons. 6 x 44 px + 5 x 8 px gap = 304 px minimum.
- Native momentum only (iOS inertia); no inertia code, no per-frame transform, no layout reads.
- Click handler untouched: `onToggle(week.id)` fires immediately, the scroll container does not intercept taps.
- `whileTap` scale is now gated on framer's `useReducedMotion` (same rule NeuButton already uses: `tapTarget = isDisabled || reduceMotion ? undefined : pressTarget`).

### FocusTimer

- There is no duration picker in this component (25/5 min are constants); creating one would need new Czech copy and Q-COPY is open. The only horizontally scrubbable cluster is the control row, so it became a snap strip: outer `flex snap-x snap-proximity gap-2 overflow-x-auto overscroll-x-contain pb-1 motion-safe:scroll-smooth`, inner `mx-auto flex w-max flex-none gap-2`, each `NeuButton` `snap-start`.
- The inner `mx-auto w-max flex-none` wrapper centers the buttons when they fit and overflows to the left edge when they do not, avoiding the `justify-center` + overflow trap where the first item becomes unreachable.
- Timer state, interval, persistence and all onClick handlers are untouched; the value updates on the same tick as before.

## Reduced motion

- `motion-safe:scroll-smooth` is the only animation this patch adds: it compiles to `@media (prefers-reduced-motion: no-preference)`, so under `reduce` there is no smooth scroll animation (verified in the generated CSS below).
- Snapping stays under reduced motion (it is a scroll positioning rule, not an animation), matching the existing `.ap-charts` snap strip in `webapp/src/index.css`.
- `whileTap` scale is disabled under reduced motion.
- Native fling inertia is an OS/browser behavior, not something CSS can disable; no attempt was made to fake or override it.

## Accessibility / keyboard

- Both strips are plain overflow containers around native `<button>` elements. Tab order and keyboard activation are unchanged; focusing a button scrolls it into view. No new tab stop, no ARIA change, no copy change.
- `overscroll-x-contain` stops horizontal chaining into the page/back-swipe.

## Verification (scratch checkout of HEAD, no full build)

Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl3-scrub` (`git archive HEAD` + `git init` + base commit, `node_modules` symlinked from the worktree).

1. Lint (`nice -n19`, from `webapp/`):

```
$ npx oxlint -c .oxlintrc.json src/components/widgets/StudyHeatmap.tsx src/components/planner/FocusTimer.tsx
exit=0
```

No findings (empty output).

2. Tests (`nice -n19`, existing FocusTimer tests + a scratch behavioral test for StudyHeatmap):

```
$ npx vitest run --maxWorkers=1 src/components/planner/__tests__/FocusTimer.test.tsx src/components/widgets/__tests__/StudyHeatmap.scratch.test.tsx
 Test Files  2 passed (2)
      Tests  4 passed (4)
   Duration  4.50s
```

The scratch test rendered StudyHeatmap, asserted 6 native buttons, `onToggle` called exactly once with the clicked week id (synchronous, no animation delay), and the container carrying `snap-x`, `overflow-x-auto`, `overscroll-x-contain`, `motion-safe:scroll-smooth` with every button `snap-start`. It was deleted after the run and is not part of `patch.diff`.

3. CSS utility generation (Tailwind 4.3.3 via `@tailwindcss/node` compile, not a full build):

```
.snap-x { scroll-snap-type: x var(--tw-scroll-snap-strictness);
.snap-proximity { --tw-scroll-snap-strictness: proximity;
.snap-start { scroll-snap-align: start;
.overscroll-x-contain { overscroll-behavior-x: contain;
.motion-safe\:scroll-smooth { ... inside @media (prefers-reduced-motion: no-preference) }
.auto-cols-\[minmax\(2\.75rem\,1fr\)\] { grid-auto-columns: minmax(2.75rem,1fr);
```

4. Patch integrity: `git apply --check -R patch.diff` in the scratch tree -> "patch matches working tree".

Not run: full build, Playwright. The shared Playwright browser launch is broken in this environment, so no rendered snap/momentum check was possible.

## Risks and Q flags

- No visual browser check of the snap feel (environment limit, see above). The change is CSS-only and class generation is verified, but detent strength is a feel decision that needs a rendered pass on iPad.
- `snap-proximity` instead of `snap-mandatory`: mandatory snap can leave the end of the strip unreachable when the overflow is smaller than the last snap offset (common at 360-400 px widths); proximity keeps momentum and avoids the trap. Flag if mandatory detents are wanted.
- FocusTimer has no picker to scrub; the control row is the substitute. A real duration picker is a separate feature needing copy (Q-COPY open).
- No copy changes, no commits, no push (Q-PUSH untouched). Deliverable is the patch only.
- StudyHeatmap still renders 6 columns on wide cards; only narrow containers become a strip, so the iPad split view keeps the current look.
