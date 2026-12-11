# impl3 — 60fps error state with retry (rank 12)

## Changes
- `webapp/src/components/ui/ErrorBoundary.tsx` only.
- Retry now bumps `retryKey` in state; children render inside `<Fragment key={retryKey}>`, so a successful retry resets the error state and remounts the subtree instead of reusing the failed instance.
- Chunk-load errors keep the existing reload path (primary button reloads); the secondary "Obnovit stránku" reload escape hatch is unchanged.
- Fallback wrapped in a small `ErrorFallback` function component: `motion.main` fades/translates in (`opacity 0→1`, `y 8→0`) over 200 ms using the existing `fade200` token.
- No new copy: existing i18n keys `Zkusit znovu` / `Obnovit stránku` (and the existing heading/body keys) are reused. No illustration added (brand decision open). No comments added.

## Reduced motion
- `useReducedMotion()` from framer-motion (repo pattern, same as `EmptyState.tsx`).
- When reduced motion is preferred, `initial={false}` so the fallback renders directly in its final state; the 200 ms transition never runs.

## Verification (scratch copy, never the worktree)
Setup: HEAD archive of `.worktrees/pwa-ipad` at `40d23ab` in `$SCRATCH`, node_modules symlinked.

Lint (note: oxlint config lives at `webapp/.oxlintrc.json`, not repo root):
```
$ nice -n19 npx oxlint -c webapp/.oxlintrc.json webapp/src/components/ui/ErrorBoundary.tsx
EXIT=0
```
(no findings)

Tests (`ErrorBoundary.test.tsx` extended in scratch with a remount proof: a child with `useState(() => ++mounts)` throws, then after retry the recovered instance id is greater than the mount count at error time, alert is gone, reload not called):
```
$ nice -n19 npx vitest run --maxWorkers=1 src/components/ui/__tests__/ErrorBoundary.test.tsx
 Test Files  1 passed (1)
      Tests  7 passed (7)
```
The test-file change is scratch-only and intentionally excluded from `patch.diff`.

Patch validity:
```
$ git -C /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad apply --check patch.diff
APPLY_CHECK_OK
```

## Risks / Q flags
- Q-COPY: no new user-visible string was introduced; only existing keys reused.
- Brand illustration decision remains open (Q flag from patterns.md rank 12) — nothing invented.
- Fade uses framer-motion inside a class-component fallback via a wrapper component; no hook is called inside the class.
- No full build run, per instructions.
