# 60fps success burst (confetti-lite) - implementation report

Work item: rank 7 (success burst) from `.ua/60fps-research/patterns.md` §5 / `motion.md` A8.
Base worktree: `.worktrees/pwa-ipad` at HEAD `5157ebe`. Work done in a fresh scratch checkout; only the patch below touches the repo.

## Changes

New file `webapp/src/components/planner/SuccessBurst.tsx` (49 lines) - one small shared component:

- `active` prop: plays exactly once on the false→true transition (previous value kept in state during render; no effect-setState, oxlint clean).
- One-shot 600 ms burst, transform/opacity only: a ring (`scale 0.5→1.8`, `opacity 0.5→0`) plus the mark pulse (`scale 1→1.06→1`), `easeOutExpo` from `lib/motion.ts`.
- Never infinite (single animate target, no `repeat`), root is `pointer-events-none absolute` - it never blocks input.
- `mark` prop (default true) lets a host that already renders its own check skip the extra mark.

Hosts:

- `FocusTimer.tsx`: `celebrate` flips when `doneToday` increments (focus session finished); cleared when the timer is started again. Burst sits absolutely at the right of the clock, no layout shift.
- `WeeklyReview.tsx`: `celebrate` flips when the selected week transitions to "all due tasks done" (`weeklyTasks.length > 0 && done === weeklyTasks.length`). Burst sits at the right of the existing summary line. The component has no submit action, so this is the only milestone moment it owns.
- `MonthlyGoals.tsx`: per-goal burst inside the existing check button (`mark={false}`, `inset-0`); fires when a goal becomes done via the check toggle or via `+1` reaching the target.

## Reduced-motion handling

Uses the repo pattern `useReducedMotion()` from framer-motion (same as `ProgressRing`, `NeuProgress`, `NeuTabs`):

- `prefers-reduced-motion: reduce` → the burst is replaced by a static `Check` icon (no ring, no pulse, no timeout) in FocusTimer/WeeklyReview.
- MonthlyGoals passes `mark={false}`: the goal row already shows a static check when done, so under reduced motion nothing is added (no duplicate check) - the existing static check is the reduced-motion state.
- Verified with a throwaway scratch test (not part of the patch, deleted afterwards) forcing `matchMedia("(prefers-reduced-motion: reduce)")` to match: static `svg.lucide-check` present, ring absent.

## Accessibility / copy

- All burst markup is `aria-hidden`; no new live region was added.
- No new copy: no strings added or changed (Q-COPY untouched). WeeklyReview keeps its existing single `aria-live="polite"` region; MonthlyGoals relies on the existing `aria-pressed`; FocusTimer keeps its existing alert/notification path.
- At most one polite announcement: zero new announcements.

## Commands and outputs

Run in the scratch checkout, sequentially, `nice -n19`.

`cd webapp && nice -n19 npx oxlint -c .oxlintrc.json src/components/planner/FocusTimer.tsx src/components/planner/WeeklyReview.tsx src/components/planner/MonthlyGoals.tsx src/components/planner/SuccessBurst.tsx`

```
(no output)
exit=0
```

`cd webapp && nice -n19 npx vitest run --maxWorkers=1 src/components/planner/__tests__/FocusTimer.test.tsx`

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  22:12:38
   Duration  3.42s
```

`nice -n19 node webapp/scripts/check-weekly-review.mjs` (from scratch root)

```
PASS: weekly due-date boundaries, current completion counts, undated exclusion, empty state, native input label, reflection disclosure.
exit=0
```

Scratch-only reduced-motion check (`npx vitest run --maxWorkers=1 src/components/planner/__tests__/zz-scratch-burst.test.tsx`, file deleted afterwards):

```
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  4.43s
```

## Patch generation note

`git add -N .` in the scratch checkout would also have recorded the `node_modules` symlinks (untracked in the scratch, not ignored). Intent-to-add was therefore scoped: `git add -N webapp/src/components/planner && git diff -- webapp/src/components/planner > patch.diff`. The patch contains exactly the four owned files and nothing else (166 lines).

## Risks / Q flags

- No unit tests exist for `MonthlyGoals` or `WeeklyReview`; their burst transitions are covered only by the manual/SSR check above. `FocusTimer` reduced-motion branch was verified only with the throwaway test.
- No full build or typecheck was run (per instructions); oxlint and the Vite SSR render exercise the code, but a `tsc -b` type error in the new file would only surface in a later gate.
- The ring is drawn with `border-[var(--nm-accent)]`; contrast was not measured in both themes (visual check deferred).
- Under reduced motion the static check stays visible while the milestone state holds (until the timer restarts / the week is no longer all-done). If a transient check is preferred, that is a product choice.
- `WeeklyReview` has no submit action - if "weekly review submitted" refers to a flow that does not exist in this component, that flow would need a separate work item.
- Q-COPY remains open: the burst adds no text, so nothing depends on it; if a future announcement is wanted, it needs an existing-string decision.
