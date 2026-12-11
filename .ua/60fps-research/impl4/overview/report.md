# Visual hierarchy polish - /prehled (OverviewPage)

Date: 2026-12-11. Worktree: `.worktrees/pwa-ipad`, HEAD fd84107. Patch: `patch.diff` (133 lines, 2 files).

## Files changed (exactly the ownership set)

- `webapp/src/pages/OverviewPage.tsx`
- `webapp/src/components/widgets/OverviewCharts.tsx`

No CSS file, no `motion.ts`, no new dependency, no behavior/state/ARIA/copy change.

## Changes

### OverviewPage.tsx

- **Section rhythm unified on the `--sp-*` scale.** Metrics block `mt-10` -> `mt-12`, so every major section after the hero (metrics, Dnes, Grafy, Tydenni plan) uses the same 48px (`--sp-12`) step instead of 40/48/48/48. Hero CTA row `mt-7` (28px, off-scale) -> `mt-8` (`--sp-8`).
- **Entrance order.** `custom` stagger indices were `0,1,2,2,3`; the charts section reused 2. Now `0,1,2,3,4` (Dnes 2, Grafy 3, Plan 4) so delays follow document order. Same `fadeUp` variant, no new motion.
- **Overflow-safe columns.** `min-w-0` on the Grafy and Plan section wrappers so grid children cannot blow the column width out (page root and Dnes already had it).
- **Week toggle grid breakpoint.** `grid-cols-3 sm:grid-cols-6` -> `grid-cols-3 md:grid-cols-6`. Between 640-767px the plan cards live in the `.ap-charts` horizontal carousel at `flex-basis: min(84vw, 340px)` (inner width ~292px after `p-6`), while the global button contract is `min-width: 44px` - 6 x 44 + 5 x 8 gap = 304px > 292px, a guaranteed grid overflow. At `md` the carousel is gone and the card is full width (inner ~656px at 768), so 6 columns fit. Below `md` it stays 3 columns.
- **Tabular numbers.** `tnum` on the week-progress caption (dynamic percent) and on the milestone period line.
- **Wrapping rules.** `text-balance` on the hero `h1` (two-line heading), `text-pretty` on the hero paragraph (no orphan last line), `text-center` on the quick-actions grid so wrapped button labels center instead of left-aligning inside centered buttons.

### OverviewCharts.tsx

- **Double gap removed.** Container `mt-8` dropped: `SectionHeader` already ends with `mb-6`, so header -> charts was 24 + 32 = 56px here versus 24px in the plan section. Now 24px everywhere.
- **`min-w-0`** on the grid and on both card wrappers (Recharts `ResponsiveContainer` measures its parent; this keeps the measured width honest inside grid tracks).
- **Card title pattern.** `h3` gets `mb-1` to match the "Tydenni pokrok" card (title, 4px, muted sub-line, 16px) instead of title/sub touching.
- **X axis tick policy.** `interval="preserveStartEnd"` + `minTickGap={16}`: at 320px the plot is ~168px wide and up to 12 `T1..T12` ticks at 10px collide; first and last ticks now stay and middle ticks are dropped when they do not fit.
- **Responsive pie radii.** `innerRadius={60} outerRadius={85}` -> `"55%"` / `"78%"`. At the current chart box (220px height -> max radius 110) this is 60.5 / 85.8, visually identical; when the wrapped legend eats height on narrow cards the donut scales down instead of overlapping it.
- **Legend size.** `wrapperStyle={{ fontSize: 12 }}` - legend text was inheriting the 16px body size, outranking the 12px sub-lines; 12px matches the chart typography and reduces legend wrapping at 320.

## Hierarchy problems this fixes

- Uneven vertical rhythm across sections (28 / 40 / 48px mixed).
- Charts section had a double gap under its heading compared to every other section.
- 6-column week grid overflowed its carousel card at 640-767px.
- Overlapping X-axis ticks on narrow charts.
- Oversized legend and a pie that could collide with a wrapped legend.
- Inconsistent title/sub spacing between cards.
- Wrapped quick-action labels left-aligned inside centered buttons.
- Dynamic numeric lines without tabular figures.
- Duplicated entrance-stagger index.

## Verification (scratch checkout of HEAD, no full build)

Scratch: `/private/var/folders/7x/j48g50ds3qb8vwhsfcbccl5c0000gn/T/opencode/impl4-overview` (`git archive HEAD` + `git init` + base commit, `node_modules` symlinked from the worktree).

1. Lint. The task command assumed a repo-root `.oxlintrc.json`; the config lives at `webapp/.oxlintrc.json`, so it was run from `webapp/`:

```
$ nice -n19 npx oxlint -c .oxlintrc.json src/pages/OverviewPage.tsx src/components/widgets/OverviewCharts.tsx
oxlint-exit=0
```

No findings (empty output).

2. Type check (`nice -n19`, from `webapp/`; `tsc -b` equivalent for the app project, avoids emitting):

```
$ nice -n19 npx tsc -p tsconfig.app.json --noEmit
tsc-exit=0
```

3. Tests. There are no existing OverviewPage tests:

```
$ grep -rl "OverviewPage" webapp/src --include='*.test.*'
(zsh exit 1 - no matches)
```

So the full suite was run instead (only component test touching this page's tree is OnboardingTour, which the suite covers):

```
$ nice -n19 npx vitest run --maxWorkers=1
 Test Files  49 passed (49)
      Tests  427 passed (427)
   Duration  57.38s
```

(The `getContext()` canvas warnings are pre-existing jsdom noise, not failures.)

4. Patch integrity against the read-only worktree:

```
$ git -C .worktrees/pwa-ipad apply --check patch.diff
apply-check: patch applies cleanly to worktree HEAD fd84107
```

Not run: full build (excluded by the task), Playwright/rendered check (the shared Playwright browser launch is broken in this environment and the task forbids a build).

## Risks and Q flags

- **No rendered verification.** The 320/390/768/1440 claims come from layout math (container widths, `min-width: 44px` button contract, carousel `flex-basis`), not screenshots. Recommended: one rendered pass at those widths before merging, per the standing rule for visual changes.
- **Hardcoded chart colors left untouched** (out of hierarchy scope, pre-existing): X/Y tick fill `#7b8194`, area stroke `#6366f1`, tooltip `contentStyle` background `#edf0f6`. The tooltip stays light in dark theme; a token pass (and dark-mode tooltip contrast) is a separate node.
- **Pie center overlay** is centered on the whole 220px chart box including the legend area, so with a two-row legend the total can sit a few px below the donut center. Pre-existing, not changed here.
- **`.ap-charts` mobile bleed** assumes 16px page padding (`margin-inline: -16px`); at 640-767px the main padding is 32px, so the strip insets 16px instead of aligning at 32. Pre-existing CSS in `index.css`, outside this node's ownership.
- `text-balance` / `text-pretty` are progressive enhancements, ignored by older engines (no fallback needed).
- No Q-COPY item touched; all strings and i18n keys are unchanged.
