# Impl 4 - Card-ready 3D reveal (60fps research rank 14)

- Base: `fd84107` (worktree `.worktrees/pwa-ipad`).
- Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl4-card3d`.
- `patch.diff`: applies clean on base (`git -C .worktrees/pwa-ipad apply --check ...` -> `PATCH_APPLIES_CLEAN`).

## Changes

### webapp/src/components/surge/OnboardingTour.tsx

- `OnboardingTourInner` reads `useReducedMotion()` and derives `isFinalStep`.
- The tour `NeuCard` is wrapped in a `perspective: 900` parent and a `motion.div` with `transformStyle: preserve-3d`.
- Variants: `idle` = identity; `ready` (final step) = keyframes opacity 0->1, y 24->0, rotateX 12->0 over 0.55 s with `easeOutExpo` from `@/lib/motion`.
- No key change / remount: `PwaCheckPanel` and `ShortcutsHelpSurge` keep their state. Copy, ARIA and flow logic untouched.
- One-shot per entry: plays when the last step is reached, settles, never loops. Re-entering the last step (Zpet -> Dalsi) replays it through variant re-entry (noted below, not a loop).

### webapp/src/pages/InstallPage.tsx

- `Panel` gains an optional `reveal` prop. When true, the same `NeuCard` is wrapped in the perspective parent + `motion.div`: initial rotateX 12 / y 24 / opacity 0 -> rotateX 0 / y 0 / opacity 1, 0.55 s `easeOutExpo`.
- `reveal` is set on both ready-state panels ("AstroLab je nainstalovany": standalone and installed branches). Those branches mount only in the ready state, so the reveal is genuinely one-shot.
- Copy, ARIA and branch logic unchanged. Transform-only: no layout shift (the wrapper divs carry no margins/size).

## Reduced motion

Both reveals branch on framer-motion `useReducedMotion()` (repo pattern: `LogoFlip` in the same file, `OrbitSimulator`, `MonteCarloPiLab`). The reduced variant is a plain 150 ms opacity fade with `y`/`rotateX` pinned to 0 and no perspective-dependent motion.

## Verification (scratch, nice -n19)

Lint:

```
$ cd webapp && npx oxlint -c .oxlintrc.json src/pages/InstallPage.tsx src/components/surge/OnboardingTour.tsx
src/components/surge/OnboardingTour.tsx:33:40: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
src/pages/InstallPage.tsx:29:5: warning react(set-state-in-effect): Calling setState synchronously within an effect can trigger cascading renders help: Effects should synchronize React with external systems. Calling setState synchronously inside an effect starts another render and is usually unnecessary. Derive the value during render, initialize state directly, or update it from the event that caused the change. Use an effect only when synchronizing with an external system.
OXLINT_EXIT=0
```

Base comparison (same command on the read-only worktree files) shows the same two warnings, so no new findings:

```
$ cd .worktrees/pwa-ipad/webapp && npx oxlint -c .oxlintrc.json src/pages/InstallPage.tsx src/components/surge/OnboardingTour.tsx
src/components/surge/OnboardingTour.tsx:32:40: warning react(set-state-in-effect): ...
src/pages/InstallPage.tsx:27:5: warning react(set-state-in-effect): ...
BASE_OXLINT_EXIT=0
```

Tests (`grep -rl 'InstallPage|OnboardingTour' webapp/src --include='*.test.*'` finds only the tour test):

```
$ cd webapp && npx vitest run --maxWorkers=1 src/components/surge/__tests__/OnboardingTour.test.tsx

 RUN  v5.1.2 /private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl4-card3d/webapp

 Test Files  1 passed (1)
      Tests  4 passed (4)
```

## Risks / Q flags

- Q-MOTION-RENDERED: no rendered visual check. The brief forbids a full build and the shared Playwright browser is broken in this environment; perspective 900 and the 0.55 s curve need a look in both themes before merge.
- InstallPage has no unit test; the e2e spec `webapp/e2e/06-math-layout-install.spec.ts` (standalone confirmation visible) was not run here. The 550 ms reveal should still satisfy `toBeVisible`, but this is unverified.
- jsdom's `useReducedMotion()` returns null, so the unit tests exercise only the full-motion branch; the 150 ms reduced branch is not covered automatically.
- Onboarding reveal replays if the user goes back and returns to the last step; it is one-shot per entry and never loops.
