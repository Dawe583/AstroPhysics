# Reduced-motion test coverage (motion waves 1–5)

Work item: add reduced-motion tests for every animated component family shipped in today's motion work.
Deliverable: 7 new test files only (no source or existing-test changes).

## Baseline facts

- Briefed HEAD: `7d2445c`. Actual worktree HEAD when this ran: `e4f8af5` (`git rev-parse --short HEAD`). Work was done against the actual archived HEAD; `7d2445c` is an ancestor.
- Scratch tree: archive of the worktree HEAD at `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/rm-tests`, node_modules symlinked from the worktree.
- The repo's `webapp/vitest.setup.ts` mocks `matchMedia` with `matches: false`. Each new file overrides it so only `prefers-reduced-motion` queries match, and proves the override is live through framer-motion's public `useReducedMotion()` hook (a real preference query, not an internal mock).
- framer-motion caches the reduced-motion preference per module graph, hence one test file per component family (fresh module graph per file, vitest isolation).

## New test files

| File | Tests |
| --- | --- |
| `webapp/src/components/ui/__tests__/motion-reduced.test.tsx` | 9 |
| `webapp/src/components/planner/__tests__/motion-reduced.test.tsx` | 7 |
| `webapp/src/components/surge/__tests__/motion-reduced.test.tsx` | 4 |
| `webapp/src/components/viz/__tests__/motion-reduced.test.tsx` | 4 |
| `webapp/src/components/widgets/__tests__/motion-reduced.test.tsx` | 3 |
| `webapp/src/components/layout/__tests__/motion-reduced.test.tsx` | 4 |
| `webapp/src/pages/__tests__/motion-reduced.test.tsx` | 3 |

Total: 34 new tests.

## Coverage matrix

"Static" means the reduced-motion branch applies the final value synchronously at mount (measured: the non-reduced branch instead shows the hidden/initial value).

| Component family | Test | Assertion |
| --- | --- | --- |
| EmptyState | `ui: EmptyState renders its content and the breathing icon is static` | Title/text render; the breathing icon span has no inline `transform`/`opacity`, i.e. no infinite breathing keyframes. |
| ErrorBoundary | `ui: ErrorBoundary fallback starts at its final position` | Fallback `<main>` is immediately `opacity: 1; transform: none`. Measured non-reduced: `opacity: 0; translateY(8px)`. |
| NeuButton | `ui: NeuButton presses without scheduling a tap transform` | No `nm-magnetic` without hover capability; `pointerdown` leaves the style attribute `null` (no tap target); click still fires. |
| NeuProgress | `ui: NeuProgress shows the final fill and digits immediately` | Fill is immediately `scaleX(0.4)`; every digit span is `opacity: 1; transform: none` (non-reduced starts at `opacity 0, y 8, scale .82`). |
| NeuTabs | `ui: NeuTabs keeps the active pill static and moves it on change` | Active pill has no inline style (no spring/transform); pill is under the new tab after change; `onChange` fires. |
| NeuModal | `ui: NeuModal enters with opacity only and no translate or scale` | Panel inline style never contains `translate`/`scale` (reduced initial is opacity-only), reaches `opacity: 1`, content and close handler work. |
| Skeleton | `ui: Skeleton keeps the CSS reduced-motion opt-out` | `animate-pulse` + `motion-reduce:animate-none` class contract (CSS-only branch; jsdom has no CSS engine). |
| App toast (sonner Toaster) | `ui: toaster renders toasts without an inline transform or transition` | Toast renders with `[data-sonner-toast]`/`[data-sonner-toaster]` (the selectors targeted by the reduced-motion rules in `index.css`); no inline `transform`/`transition`. |
| ProgressRing | `planner: ProgressRing skips the sweep and disables the stroke transition` | `style.transition === "none"`; `stroke-dashoffset` is the final 45 %-of-circumference value immediately (non-reduced starts at full circumference until rAF). |
| SuccessBurst | `planner: SuccessBurst renders the static check mark instead of the burst` | Static `svg.lucide-check`, zero `<span>` burst elements. Non-reduced renders nothing on its first render. |
| SuccessBurst | `planner: SuccessBurst renders nothing with mark=false or active=false` | Both edge cases stay empty. |
| TaskKanban | `planner: TaskKanban draws final plus/check paths immediately` | Done task path is the final check `M6 12L11 18L20 4`; todo path is the plus. Non-reduced starts from plus and springs. |
| TaskKanban | `planner: TaskKanban toggles a task back to the plus path` | Click flips `aria-pressed` and the path back to plus immediately. |
| FocusTimer | `planner: FocusTimer keeps the motion-safe scroll class and renders the timer` | `motion-safe:scroll-smooth` class contract (CSS-only branch) and timer controls render. |
| SnrCalculator | `surge: SnrCalculator shows tactile values at rest and drops the field grow class` | Tactile values are `transform: none`; all 5 field wrappers lack `transition-transform`/`focus-within:scale`. |
| LightcurveLab | `surge: LightcurveLab shows tactile values at rest and drops the textarea grow class` | Textarea lacks the grow classes, keeps the sample CSV; tactile values are `transform: none`. |
| OnboardingTour | `surge: OnboardingTour keeps its panel and logo free of 3D offsets on every step` | Panel style never contains `rotateX`/`translateY`, logo never `rotateY`, across all 5 steps; step links stay correct. |
| HrDiagram | `viz: HrDiagram disables chart series animation` | All 3 `Scatter` series receive `isAnimationActive={false}` (recharts mocked to capture props); chart `role=img` present. |
| HrDiagram | `viz: HrDiagram keeps filters interactive` | Filter button toggles `aria-pressed`. |
| MassRadiusPanel | `viz: MassRadiusPanel reveal has no initial offset` | Reveal div style is exactly `transform: none;` (measured non-reduced: `translateY(-4px)`), table rows render, stays static after re-open. |
| OverviewCharts | `widgets: OverviewCharts cards start without the vertical entrance offset` | Card entrance style contains no `translateY` (measured non-reduced: `opacity: 0; translateY(8px)`), headings and text-alternative table rows render. |
| StudyHeatmap | `widgets: StudyHeatmap renders every status and never applies the tap scale` | All three status titles, `motion-safe:scroll-smooth`, `pointerdown` leaves the style untouched (no `scale`), click calls `onToggle`. |
| DockBar | `layout: DockBar keeps the active pill static and the opener labelled` | Active pill has no inline style; dot has `motion-reduce:transition-none`; opener label/`aria-expanded` and click. |
| DockBar | `layout: DockBar marks the opener as expanded when open` | Open state exposes `aria-expanded=true` and the close label. |
| MenuSheet | `layout: MenuSheet renders the drawer that the reduced-motion CSS targets` | Drawer has `data-vaul-drawer` + `data-state=open` (selectors of the `index.css` reduced rules), all section links, close calls `onClose`. |
| InstallPage | `pages: renders the install instructions and distribution heading` | Page renders under reduced motion. |
| InstallPage | `pages: renders the reveal panel statically enough to keep its content` | With `appinstalled`, the reveal panel renders installed-state content and carries no inline CSS transition. |

## Verification

Per-file runs (all green) were executed first, then the full suite.

Full suite, after adding the 7 files:

```
$ cd webapp && nice -n19 npx vitest run --maxWorkers=1
 Test Files  57 passed (57)
      Tests  482 passed (482)
   Duration  73.09s
```

Baseline before adding the files (same command): `50 passed (50)` files, `448 passed (448)` tests. Delta: +7 files, +34 tests, all passing.

Environment note: vitest config emits the pre-existing `DEPRECATED test.poolOptions` warning and jsdom prints `HTMLCanvasElement.getContext()` notices from unrelated existing tests; neither affects results.

## Limits and observations (no source changes made)

- jsdom has no CSS engine and framer-motion animations do not progress there. Assertions therefore use the synchronous mount state: reduced branches that use `initial={false}` + duration-0 apply final values immediately, while non-reduced branches show the hidden/initial value. This was measured in scratch probes before writing the assertions.
- CSS-only reduced-motion branches (`Skeleton`, `FocusTimer`, sonner toast, vaul drawer, `#main-content`) can only be asserted as class/attribute contracts; the media query itself is in `index.css` and cannot be evaluated by jsdom.
- `EmptyState`'s outer `fadeUp` and `StudyHeatmap`'s parent stagger are not reduced-motion-aware at HEAD (they still set the hidden offset). Tests target only the branches that exist (breathing icon, `whileTap`). Not changed: this work order allows new test files only.
- `WeeklyReview`, `MonthlyGoals`, `MenuSheet` and `App` have no JS reduced-motion branch at HEAD. `WeeklyReview`'s animated part is `SuccessBurst` (covered); `MenuSheet` and the toast are covered structurally above; `MonthlyGoals` has no motion code.
- `OnboardingTour` and `InstallPage` reduced branches only shorten durations (0.15 s vs 0.55 s), which jsdom cannot measure; their tests cover the reduced path rendering and static inline styles only.
- HEAD discrepancy: the brief said `7d2445c`, the worktree was at `e4f8af5`. No rebase or checkout was performed (read-only worktree); all results are for `e4f8af5`.
