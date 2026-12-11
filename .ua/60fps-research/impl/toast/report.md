# Toast motion (60fps.design N1) — implementation report

Work item: adopt the 60fps.design TOAST motion (research rank 1, motion.md A1 / patterns.md rank 1).
Base: worktree `.worktrees/pwa-ipad`, branch pwa-ipad, HEAD f84702d. Scratch copy at
`/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl-toast` (git init, base commit da0c0b8).

## What changed

Only `webapp/src/App.tsx` and `webapp/src/index.css` (toast rules), as mandated.

1. `webapp/src/index.css` (new block right after the z-index contract):
   - Toast-scoped duration tokens on `[data-sonner-toaster]` following the existing
     `--dur-*` style: `--toast-rise: 200ms`, `--toast-fall: 230ms`, `--toast-expand: 170ms`,
     `--toast-exit: 170ms`, `--toast-text: 70ms`.
   - `[data-sonner-toaster] [data-sonner-toast]` transition override: enter transform/opacity
     200 ms `--ease-out-expo` (rise), height 170 ms `--ease-out-expo` (expand/collapse),
     box-shadow 200 ms.
   - Exit (`[data-removed="true"]`): transform/opacity 170 ms (fall), height 170 ms (collapse).
   - Collapsed toast behind the front one (`[data-removed="true"][data-front="false"][data-expanded="false"]`,
     specificity 0,5,0 to beat sonner's own 0,4,0 rule): transform 230 ms (`--toast-fall`), opacity 170 ms.
   - Toast content (`[data-sonner-toast] > *`): opacity 70 ms (`--toast-text`).
2. `webapp/src/App.tsx`: `toastOptions` gains `duration: 5000` (hold ≈5 s per the recipe).
   `Toaster` props otherwise untouched: `position="top-center"`, `theme`, `closeButton`,
   `richColors`, font class.

No copy was touched (Q-COPY stays an owner decision), no Czech strings added or changed.
Sonner's geometry (`--y`, stacking, swipe) is kept; only the timing/easing layer is adopted,
because the researched hop+widen is an iOS dot-toast shape that does not map onto sonner's
list toast without rewriting the component.

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  [data-sonner-toaster] [data-sonner-toast],
  [data-sonner-toaster] [data-sonner-toast] > * {
    transition: opacity 120ms linear !important;
  }
  [data-sonner-toaster] [data-sonner-toast][data-swipe-out="true"] {
    animation: none !important;
  }
}
```

`transition-property` is narrowed to opacity, so transform and height change instantly
(no motion) while the toast still fades in/out over 120 ms. The post-swipe fly-out keyframe
animation is also disabled under reduce; sonner removes the node from state, not from
`animationend`, so nothing can get stuck (verified in sonner dist source). `!important` is
used only here, consistent with the existing reduced-motion blocks in index.css.

## WCAG 2.2.1

Unchanged and kept: auto-dismiss (now 5 s default), sonner's close button (`closeButton` prop),
pause on hover (sonner's built-in timer pause, confirmed in `sonner/dist/index.js`), and the
existing `role="status"`/aria-live semantics. The pwaUpdate toast keeps `duration: Infinity`
and its action/cancel buttons (`toast.duration || ...` short-circuit), so it is unaffected by
the 5 s default.

## Exact commands and outputs (scratch)

```
$ cd $SCRATCH && nice -n19 npx oxlint -c webapp/.oxlintrc.json webapp/src/App.tsx
(no output, exit code 0)
```

Note: the brief said `.oxlintrc.json` at the scratch root; in this repo it lives at
`webapp/.oxlintrc.json`, so that path was used.

```
$ cd $SCRATCH/webapp && nice -n19 npx vitest run --maxWorkers=1 src/lib/__tests__/pwaUpdate.test.ts
 RUN  v5.1.2 /private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl-toast/webapp

 Test Files  1 passed (1)
      Tests  13 passed (13)
   Start at  21:28:20
   Duration  1.14s (environment 50%, tests 38%, setup 8%, transform 4%)
```

`grep -rl toast webapp/src --include='*.test.*'` returns only that file, so it is the whole
toast-related test surface. No full build was run, per instructions.

## Risks / Q flags

- Not rendered in a browser: the motion was verified by lint + unit tests only. Sonner
  injects its CSS at runtime, so the overrides rely on specificity (documented above), not
  source order; a visual check on the iPad PWA is still recommended before merge.
- `duration: 5000` changes the default toast lifetime from sonner's 4000 ms. It is a timing
  change, not copy, but it is user-visible; revert that one line if the 5 s hold is not wanted.
- No standing owner decision (Q-COPY, Q-DEL, Q-PENTAD, ...) is decided or depended on here.
