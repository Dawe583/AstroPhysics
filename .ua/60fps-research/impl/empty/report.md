# Empty-state breathing illustration (60fps.design rank 11)

Work item: adopt the EMPTY-STATE breathing illustration (research rank 11, small effort).
Owner file: `webapp/src/components/ui/EmptyState.tsx` (only file changed).
Base: worktree `.worktrees/pwa-ipad`, HEAD `f84702d`. Implementation done in scratch `/private/var/.../opencode/impl-empty`.

## What changed

- `EmptyState.tsx` only, API unchanged (`EmptyStateProps` identical, `EmptyState` still `memo`).
- New internal `EmptyStateIcon` renders the existing `nm-raised-sm` circle (unchanged classes) and wraps the icon glyph in a `motion.span` (`inline-flex`).
- Idle "breathing" on the glyph: `scale [1, 1.03, 1]` + `opacity [1, 0.82, 1]`, `duration: 5`, `ease: "easeInOut"`, `repeat: Infinity`. Transform/opacity only; the neumorphic surface itself does not move.
- New internal `useDocumentVisible` hook: `visibilitychange` listener keeps a boolean in sync; while `document.hidden` the motion target is the static `{ scale: 1, opacity: 1 }` (0.2 s ease), so no animation runs in a hidden tab.
- Icon circle still `aria-hidden="true"`; outer `role="status"` untouched. No copy changes (Q-COPY stays open). No code comments added.

## Reduced-motion handling

- `useReducedMotion()` from framer-motion (same repo pattern as `NeuProgress.tsx`, `StudyOdeExercise.tsx`). When true, the static target is used: no keyframes, no loop.
- Hidden tab: same static target via `useDocumentVisible`, so the loop stops (it snaps to rest rather than freezing mid-cycle - see risks).

## Verification (scratch copy, `nice -n19`)

`oxlint` (config actually lives at `webapp/.oxlintrc.json`, so run from `webapp/`; the task's root-level path does not exist):

```
$ npx oxlint -c .oxlintrc.json src/components/ui/EmptyState.tsx
oxlint exit=0
```

Existing EmptyState tests: none in the repo (`grep -rln "EmptyState" webapp/src --include='*.test.*'` returns no files, exit 1), so a scratch-only test was written at `webapp/src/components/ui/__tests__/EmptyState.test.tsx` (4 cases: icon render + aria-hidden, no icon, reduced-motion render via matchMedia mock, visibilitychange dispatch) and deleted before the patch was generated:

```
$ npx vitest run --maxWorkers=1 src/components/ui/__tests__/EmptyState.test.tsx
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Duration  899ms
```

Full build intentionally not run (per instructions). Patch: `patch.diff` (1 file, +29/-5, `git add -N . && git diff` with node_modules excluded).

## Risks / Q flags

- The 60fps shot exposes no numeric breakdown (PRO-only); 5 s / 1.03 / 0.82 is a derived recipe. Needs a rendered visual check before shipping (standing rule: motion/typography visual changes need rendered check).
- Pause-on-hidden snaps to rest instead of freezing the current keyframe (framer keyframes without animation controls cannot be paused mid-cycle). No CPU is spent while hidden; a true freeze would need `useAnimationControls` and more state - deferred as not worth it.
- One `visibilitychange` listener per mounted EmptyState (typically 0-1 per panel); negligible, but a shared external store would be the move if this pattern spreads.
- `useReducedMotion()` can return `null` on the first render in some framer versions; worst case is one brief cycle before the static target applies.
- No Q-COPY, Q-DEL or other standing user decision touched.
