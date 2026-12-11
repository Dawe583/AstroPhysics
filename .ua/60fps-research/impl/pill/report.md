# Segmented pill morph (60fps.design rank 3) — implementation report

Worktree: `.worktrees/pwa-ipad` (branch `pwa-ipad`, HEAD `f84702d`). Patch: `patch.diff` (2 files, +30/−14).
Scratch tree: `/private/var/.../opencode/impl-pill` (repo archive of HEAD + symlinked node_modules).

## What changed

### webapp/src/components/ui/NeuTabs.tsx
- The active-tab pill (already a shared `layoutId` element) now uses the new `springPill` token from `@/lib/motion` instead of an inline `{ stiffness: 480, damping: 38 }` spring. The pill morphs position **and width** between tabs of different widths (labels/counts differ), so the segmented indicator travels and stretches as one element.
- Added `useReducedMotion()` from framer-motion: `pillTransition = reduceMotion ? { duration: 0 } : springPill`.
- No ARIA/DOM changes: `role=tablist/tab`, `aria-selected`, `aria-controls`, roving `tabIndex`, Arrow/Home/End handling, ids and labels untouched. No copy changes.

### webapp/src/components/layout/DockBar.tsx
- New shared active capsule: the active `NavLink` renders `<motion.span layoutId={`dock-active-pill-${pillId}`} aria-hidden>` with `nm-inset`, rounded-full and the accent ring. Previously each active link painted `nm-inset` + ring on itself with no shared-element travel; now the capsule morphs between dock slots (including across the center FAB between the left and right halves).
- `pillId` from `useId()` keeps the layoutId unique per instance; `aria-current="page"` still marks the active link, `aria-label`/`title` unchanged.
- Icon + dot wrapped in a `relative` span so they paint above the absolutely positioned capsule. Dot opacity transition gets `motion-reduce:transition-none`.
- Same reduced-motion gate: `pillTransition = reduceMotion ? { duration: 0 } : springPill` (indicator jumps instantly, stays mounted).

## Reduced-motion handling
Both components call framer-motion `useReducedMotion()` (the repo pattern used by `NeuProgress`, `StudyDerivativeExercise`, …). Under `prefers-reduced-motion` the shared indicator keeps its `layoutId` but animates with `{ duration: 0 }` → instant jump, no travel/width morph. The DockBar dot also loses its CSS fade via `motion-reduce:transition-none`. Covered by a scratch test that asserts the media query is consumed and both indicators remain mounted.

## Settle time of springPill (0.22–0.30 s requirement)
`springPill = { type: "spring", stiffness: 420, damping: 34 }` (mass 1). Numeric integration of the spring (1 ms step):

```
$ node -e '...simulate x(0)=1, v(0)=0, k=420, c=34, m=1...'
{ omega0: '20.494', zeta: '0.8295', settle1pct: '0.266', settle05pct: '0.424' }
```

Settles within 1 % at **0.266 s** → inside the required 0.22–0.30 s window.

## Verification (scratch only, full build not run)

Existing coverage: `grep -rl "NeuTabs\|DockBar" webapp/src --include='*.test.*'` returned **nothing** (no direct unit tests). The only indirect test is `Shell.test.tsx` (renders DockBar), run below. Scratch behavioral tests were therefore added in the scratch tree only (excluded from the patch):
- `webapp/src/components/ui/__tests__/NeuTabs.pill.test.tsx` (tablist semantics, roving tabindex, one pill inside the selected tab, arrow/Home/End)
- `webapp/src/components/layout/__tests__/DockBar.pill.test.tsx` (4 links + opener, aria-current, pill moves after click, opener expanded state)
- `webapp/src/components/ui/__tests__/pill-reduced-motion.test.tsx` (reduced-motion branch)

### oxlint
```
$ cd $SCRATCH/webapp && nice -n19 npx oxlint -c .oxlintrc.json src/components/ui/NeuTabs.tsx src/components/layout/DockBar.tsx
exit=0
src/components/layout/DockBar.tsx:17:14: warning react(only-export-components): Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.
src/components/layout/DockBar.tsx:104:17: warning react(only-export-components): Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components.
```
Both warnings are pre-existing (`ALL_SECTIONS`, `recordDockUsage` exports) and unchanged by this patch.

### vitest (scratch tests)
```
$ cd $SCRATCH/webapp && nice -n19 npx vitest run --maxWorkers=1 src/components/ui/__tests__/NeuTabs.pill.test.tsx src/components/layout/__tests__/DockBar.pill.test.tsx src/components/ui/__tests__/pill-reduced-motion.test.tsx
 Test Files  3 passed (3)
      Tests  8 passed (8)
```

### vitest (existing indirect test)
```
$ cd $SCRATCH/webapp && nice -n19 npx vitest run --maxWorkers=1 src/components/layout/__tests__/Shell.test.tsx
 Test Files  1 passed (1)
      Tests  4 passed (4)
```

## Risks / Q flags
- **Q-60FPS-TABS-LABEL (open)**: the X-tabs pattern also collapses inactive tabs to icon-only and expands the active pill's label. Not implemented — it hides labels, changes layout, and needs a rendered visual check + a product decision. Current change keeps all labels visible.
- **Q-60FPS-DOCK-LABEL (open)**: DockBar stays icon-only 48 px circles; measured label-width expansion (Bottom Tabs Active Tab Expansion) would resize the dock and needs a rendered check.
- **Visual check pending**: the capsule travels across the center FAB when moving between the left/right halves (FAB paints above the left pill, right pill above FAB). Needs a rendered before/after check; Playwright is not runnable in this environment.
- Framer-motion corrects border-radius/box-shadow during layout scale, so `nm-inset` + ring should not distort mid-flight; not visually verified here.
- No e2e run (browser launch broken in this env); ARIA contracts were checked by the unit tests plus unchanged ids/attributes.
