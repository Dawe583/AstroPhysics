# Plus→check morph in TaskKanban (60fps research rank 6)

Work item: 60fps PLUS→CHECK MORPH in the task kanban.
Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl2-check` (git archive of worktree HEAD 5157ebe).
Patch: `patch.diff` (123 lines, 1 file: `webapp/src/components/planner/TaskKanban.tsx`).

## What changed

`webapp/src/components/planner/TaskKanban.tsx` only.

- New local `TaskCheck` component: the kanban card now has the same checkbox affordance as the list view (`nm-inset-sm h-6 w-6 rounded-lg`, `aria-pressed`, `title={t("Přepnout")}`, `aria-label` switches between the existing `Splnit úkol {title}` / `Znovu otevřít úkol {title}` keys, click calls the existing store `toggleTask`). No new strings.
- The icon is one SVG path driven by a single motion value, a direct port of the 60fps "Plus to Tick" `WatchlistStroke` timeline: plus arms contract with `(1 - p/0.28)²` (0–28 %), the dot travels left (28–35 %), then the check is trimmed along its two legs (35–100 %) so the short leg completes before the rising leg appears. Geometry is scaled to a 24×24 viewBox (center 12,12; check `M6 12 L11 18 L20 4`).
- The progress value is animated with `animate(progress, done ? 1 : 0, springCheck)`; `useTransform(progress, morphPath)` writes the `d` attribute, so the morph is one timeline, not two crossfaded icons. Toggling done→open plays the same path backwards.
- Stagger: a check arriving on mount waits `checkStagger.delayChildren + checkStagger.staggerChildren * min(index, 5)` (from `checkStagger`, cap `CHECK_STAGGER_CAP = 6`). This covers the initial done column and batches of cards that arrive in the done column together (e.g. bulk complete). A toggle that keeps the card in place (task has an explicit status) uses no delay after mount.
- Color is not the only signal: the plus/check shape differs, the check is a drawn stroke, and the existing line-through title stays. Color changes instantly with state (no color animation).

## Reduced-motion handling

`useReducedMotion()` from framer-motion (repo pattern, also backed by the global `MotionConfig reducedMotion="user"` in `main.tsx`).

- Reduce: the motion value starts at the final state (`reduceMotion && task.done ? 1 : 0`) and the effect animates with `{ duration: 0 }`, so the check/plus is final instantly with no trim and no stagger.
- Verified in a separate scratch test file because framer-motion caches the media query at module init.

## Verification (scratch)

Lint (from `webapp/`, the repo's only oxlint config lives there):

`nice -n19 npx oxlint -c .oxlintrc.json src/components/planner/TaskKanban.tsx`

```
(no output) exit=0
```

Scratch behavioral tests (removed before generating the patch):
- `TaskKanban.scratch.test.tsx`: open task renders the plus path `M5 12L19 12M12 5L12 19` with `aria-pressed=false` and `Splnit úkol …`; done task initially renders plus (stagger delay) then draws to `M6 12L11 18L20 4`; clicking the checkbox flips the store `done`, `aria-pressed`, the accessible name and the path.
- `TaskKanban-reduced.scratch.test.tsx`: `matchMedia` matches reduce before the dynamic import; a done task renders the final check path synchronously and toggles back to the plus instantly.

`nice -n19 npx vitest run --maxWorkers=1 src/components/planner/TaskKanban.scratch.test.tsx src/components/planner/TaskKanban-reduced.scratch.test.tsx`

```
 Test Files  2 passed (2)
      Tests  2 passed (2)
```

Existing test that touches this page (`grep -rl` found only TasksPage):

`nice -n19 npx vitest run --maxWorkers=1 src/pages/__tests__/TasksPage.test.tsx`

```
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

Scoped type check (no full build):

`nice -n19 npx tsc -p tsconfig.check.json --noEmit` (temp config extending `tsconfig.app.json` with only `src/components/planner/TaskKanban.tsx` included)

```
exit=0
```

The patch was also checked against a clean base: `git apply --check patch.diff` → applies cleanly.

## Risks / Q flags

- The kanban had no done checkbox before; the new control mirrors the list view (`toggleTask`). Because `taskKanban` prefers an explicit `status`, a task with a status stays in its column while the check morphs in place, while a statusless task moves to the done column and the check draws on mount. Pre-existing store semantics, untouched.
- Click target is 24×24 px (`h-6 w-6`), identical to the list-view checkbox and at the WCAG 2.5.8 minimum, but below the 44 px touch guidance. Enlarging it is a design decision (Q).
- Stagger is observable on mount batches; a single in-place toggle has no delay. The cap is derived from `checkStagger` with `Math.min(index, 5)`, so items 7+ share the 6th delay (max ≈0.63 s + spring ≈0.19 s).
- `springCheck` is a duration/bounce spring and can overshoot 1; the path mapping clamps progress to [0,1], so the check never overdraws.
- No full build was run (per instructions); the scoped `tsc` check passed.
- Q-COPY untouched: no copy added or changed, the checkbox reuses existing dictionary keys.
