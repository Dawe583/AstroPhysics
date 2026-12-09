# C1-OVCHARTS — OverviewCharts: honest empty pie, chart alternatives, area axes

## Scope and sources

- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `f9b1df5`; source file `webapp/src/components/widgets/OverviewCharts.tsx`, clean before patch.
- Deliverables only: `patch.diff` + this report. No repo source was edited, no test was changed, weakened, skipped or removed, no dependency was added, no commit/push/install/server/full-gate run, no browser.
- Inputs read: N26 `report.md` §3.8 + S1 (especially S1#1, S1#3, S1#4, S2#10; patterns §3.9 + “Positive patterns already in repo”); B9-CHARTALT `report.md` + `patch.diff`; `webapp/src/components/viz/MassRadiusPanel.tsx` (`details.obs-details`, `table.obs-table`, `caption`, `scope`, `.ap-table-scroll`, `mono`, sampled-caption pattern); `webapp/src/pages/OverviewPage.tsx`.
- Existing classes verified: `obs-details`, `obs-table`, `ap-table-scroll`, `mono`, `tnum`; no new CSS or package is required.
- `nice -n19` used. Proposed commands were run against a temporary cloned checkout with `patch.diff` applied; symlinked existing `webapp/node_modules`; the real worktree source remained untouched.

## OverviewPage pie usage checked

- `pieData` is built in `OverviewPage.tsx` from project counts, in order: `Dokončeno`, `Aktivní`, `Plánováno`, `Pozastaveno`, then `.filter((d) => d.value > 0)`. Therefore `pieData=[]` when no listed project status has a positive count; in current `OverviewPage`, that means `stats.total===0`. Zero-count categories are not passed.
- `stats.total = projects.length`; `stats.completed`, `stats.active`, `stats.planned`, `stats.paused` are status counts. `total={stats.total}`; `pieData` covers all projects in current usage. Each `fill` is hardcoded in `OverviewPage`; untouched, per scope.
- `<OverviewCharts areaData={areaData} pieData={pieData} total={stats.total} />`. `areaData` is `weeks.map(...)`; week `name` is `T${w.number}`; `hodnota` is cumulative number of `done` weeks through that point. Seeded store has 12 weeks, but the component itself accepts arbitrary arrays. Actual `areaData` length equals `weeks.length`, not a hardcoded 12 in `OverviewCharts`.
- `areaData=[]` renders the empty area table state added below; the pie receives `pieData=[] total={stats.total}` in current `OverviewPage`, but `OverviewCharts` also handles `total>0 pieData=[]` honestly without claiming “0 projektů”.

## Per chart

### 1. `Postup studia` — area chart (`AreaChart`, one `Area`, `XAxis`, `Tooltip`, `YAxis` added)

**What existed**

- Recharts `AreaChart`, one `Area dataKey="hodnota"`, `XAxis dataKey="name"`, `Tooltip`, `ResponsiveContainer height={220}`; gradient and hardcoded colors `#6366f1` / `#7b8194` / `#edf0f6`; `isAnimationActive={false}`; h3 + cumulative subtitle.
- `XAxis` ticks were week names (`T1`, `T2`, …); no X/Y axis labels; no `YAxis`; no faithful data-table alternative; no chart-level empty message. Hardcoded colors and Recharts `title`/`desc` / `role="application"` naming are untouched / not added.
- `cappedArea`: when `areaData.length > 300`, original sampling `filter((_, i) => i % Math.ceil(areaData.length / 300) === 0)`; otherwise `areaData`. No other data transformation.

**What was added**

- `YAxis`; `allowDecimals={false}`; integer counts; `width={56}`. `AreaChart` margins set to `top=8 right=8 bottom=18 left=8`.
- X-axis label `Týden`. Y-axis label `Počet dokončených týdnů`. X label uses `position="insideBottom" offset={-4}`; Y label uses `angle=-90 position="insideLeft" style.textAnchor="middle"`. The chart remains `height={220}`; rendered overlap at narrow widths is not verified.
- Collapsible `<details className="obs-details">` + `<summary>Tabulka hodnot (textová alternativa)</summary>`.
- Scrollable `<div className="ap-table-scroll" tabIndex={0} role="region" aria-label="Tabulka hodnot Postup studia">`.
- `<table className="obs-table">`, `<caption>`, `scope="col"`, `scope="row"`; `thead`, `tbody`. Columns: `Týden`, `Dokončené týdny`. One `<th scope="row">{d.name}</th>` + `<td className="mono">{d.hodnota}</td>` per plotted point. `key={d.name}`.
- `<caption>` starts `Kumulativní počet dokončených týdnů.` and explicitly says:
  - full: `Všechny hodnoty v grafu (počet: N).`
  - sampled: `Vzorkováno: každý K. bod, zobrazeno S z N.`
- `cappedArea.length===0` renders a `Žádná data.` row with `colSpan={2}`; the chart itself remains mounted. No data loss is hidden when sampling; dropped points are disclosed.

**Sampled or full**

- Table rows are exactly `cappedArea`, i.e. exactly what the chart plots, in original order. **Full** when `areaData.length <= 300`, **sampled** when `areaData.length > 300`.
- `areaStep = max(1, ceil(areaData.length / 300))` in code; it is `1` for full data. Condition for `areaData.length > 300`, original `Math.ceil(areaData.length / 300)`, `i % areaStep === 0`, and `i=0` first point preserved. Original component never adds a sampled row that the chart does not plot; when it samples, it does not preserve unsampled points in a separate table.
- Refactor only extracts `areaStep`; original `cappedArea` semantics are unchanged. `cappedArea.length===areaData.length` chooses full caption; `cappedArea.length===0` chooses empty table row; otherwise table is generated from `cappedArea.map(...)`.
- Table is **not** truncated separately. `<details>` is collapsible, not a reduced alternative. Current seeded `OverviewPage` passes at most `weeks.length` points (12 in seeded store); normally **full**.

### 2. `Stav projektů` — pie chart (`PieChart`, `Pie`, `Legend`, center total; table + empty added)

**What existed**

- Recharts `PieChart`; `Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={85} paddingAngle={5} stroke="none" isAnimationActive={false}`; `<Legend />`. No `Tooltip`, no percentages/values table, no values in legend.
- Center overlay prints `total` + `projektů`; it was rendered even when `pieData=[]`, yielding an empty pie + empty legend + `0 projektů` in current usage.
- Slice colors come from per-item `fill`, hardcoded upstream in `OverviewPage`; not changed.
- `pieData` entries: `{ name: string; value: number; fill: string }`. `value` is a project count. Category names currently `Dokončeno`, `Aktivní`, `Plánováno`, `Pozastaveno`; only positive-value entries are passed.

**What was added**

- `pieTotal = pieData.reduce((sum, d) => sum + d.value, 0)`.
- `hasPieData = pieTotal > 0`.
- **Honest empty state** when `hasPieData` is false (`pieData=[]`, or no positive total):
  - no `PieChart`, no empty pie circle, no empty `Legend`, no center `0 projektů`, no `projektů`, no pie data table;
  - `<div className="flex h-[220px] items-center justify-center px-4 text-center text-sm text-[var(--nm-muted)]" role="status">Žádné projekty k zobrazení.</div>`.
- When `hasPieData`:
  - original pie + legend + center remain;
  - collapsible `<details className="obs-details">` + `<summary>Tabulka hodnot (textová alternativa)</summary>`;
  - `<div className="ap-table-scroll" tabIndex={0} role="region" aria-label="Tabulka hodnot Stav projektů">`;
  - `<table className="obs-table">`, `<caption>Počet a podíl pro každou kategorii; podíly se počítají ze součtu zobrazených hodnot.</caption>`, `scope="col"`, `scope="row"`.
  - Columns: `Stav`, `Počet`, `Podíl`. One row per `pieData` category, `key={d.name}`, `th scope="row"` category name, `td.mono` count `d.value`, `td.mono` share.
  - Share = `d.value / pieTotal`, rendered with module `nfPct = new Intl.NumberFormat("cs-CZ", { style: "percent", maximumFractionDigits: 1 })`. Example actual output: `nfPct.format(0.25)="25 %"`, `nfPct.format(1 / 3)="33,3 %"` (space before `%` in output is Czech non-breaking space).

**Sampled or full**

- **Full**: every category already in `pieData` / every rendered slice gets one table row; no sampling, no top-N, no aggregation of other categories. Zero-value categories are absent only if the caller filters them; `OverviewCharts` itself does not add or remove them in this patch.
- Both counts and shares are rendered; share denominator `pieTotal` is sum of rendered `pieData`, not necessarily `total`. Caption says shares use rendered values. In current `OverviewPage`, `pieTotal===total===stats.total`. Displayed shares can total slightly differently from 100 % because `maximumFractionDigits:1`, not because values are sampled.
- Center `total` is existing project total, not replaced by `pieTotal`.

### 3. Bar chart — none in `OverviewCharts`

- No `BarChart`, `Bar`, bar `Cell`, or bar-specific renderer exists in `webapp/src/components/widgets/OverviewCharts.tsx`. `Area`, `Pie`, `XAxis`, `YAxis`, `Tooltip`, `Legend`, `AreaChart`, `PieChart`, `ResponsiveContainer` are the only chart components imported. No bar table was invented.
- `OverviewPage` weekly progress uses buttons + `NeuProgress`, not Recharts `BarChart`; `StatCard`, `TodayPanel`, `WeatherScoringWidget`, etc. are not bar charts in `OverviewCharts`. Repo-wide bar charts outside `OverviewCharts` are not in scope.
- Therefore no bar-chart patch or sampled/full table for bars. The reusable table shape added here (`details.obs-details` + `.ap-table-scroll` + `table.obs-table` + `caption` + `scope`) is the pattern to use if a bar chart is added.

## Czech UI strings added (minimal)

`Týden`, `Počet dokončených týdnů`, `Dokončené týdny`, `Kumulativní počet dokončených týdnů.`, `Všechny hodnoty v grafu (počet: …).`, `Vzorkováno: každý … bod, zobrazeno … z ….`, `Žádná data.`, `Tabulka hodnot (textová alternativa)`, `Tabulka hodnot Postup studia`, `Stav`, `Počet`, `Podíl`, `Počet a podíl pro každou kategorii; podíly se počítají ze součtu zobrazených hodnot.`, `Tabulka hodnot Stav projektů`, `Žádné projekty k zobrazení.`

No existing Czech string was reworded. No English UI string was added. No comment was added.

## Verification evidence

Run on temporary patched checkout, `nice -n19`; repo source in real worktree unchanged. `patch.diff` itself checked with `git apply --check` in real worktree and applied in temp checkout.

| Check | Result |
|---|---|
| `git apply --check patch.diff` | passed |
| `npx oxlint src/components/widgets/OverviewCharts.tsx` on patched temp checkout (actual binary `node_modules/.bin/oxlint`, no install) | passed, 0 findings |
| TypeScript `tsc -b` on patched temp checkout (`webapp`, existing `node_modules` symlink) | passed, 0 diagnostics |
| `npx vitest run --maxWorkers=1` on patched temp checkout, no temporary test present | **17 test files passed, 243 tests passed** |
| Temporary render test (not part of patch; removed from scope, outside real repo): empty pie no `0 projektů` + honest empty + no pie table; non-empty pie rows/shares `25 %` + `75 %`; area `T1`/`T2` + values + collapsible table + caption + header | **3 passed** after correcting temporary jsdom scaffolding |
| No repo source diff | `git diff -- webapp/src/components/widgets/OverviewCharts.tsx webapp/src/pages/OverviewPage.tsx` empty |
| No bar chart search | no `BarChart`, `<Bar`, `BarChart.` in `OverviewCharts.tsx` |

### Verification notes / honest failures during checking

- Full vitest in repo has **no existing `OverviewCharts` test**; full green does not exercise the patch. Temporary render tests were run separately, not added to repo, and not used to weaken any existing test.
- Full vitest printed `DEPRECATED test.poolOptions was removed in Vitest 4. All previous poolOptions are now top-level options. Please, refer to the migration guide...`; the run still passed. No test-pool configuration was changed.
- First temporary render probe failed in test scaffolding: repo `vitest.setup.ts` `ResizeObserver` mock is an arrow `vi.fn()` returning `{ observe, unobserve, disconnect }`, but Recharts calls `new ResizeObserver(...)`. Temporary probe replaced it with a class. This is not a patch regression.
- In jsdom `ResponsiveContainer` remains `width:0`, so chart SVG axis output was not proven rendered. The final temporary render check used the always-rendered table + source-rendered table headers, not SVG axis rendering. Static TypeScript + oxlint passed.
- Oxlint was run on patched file; Build, full gates, server, Playwright, screenshots, screen reader, `check-contrast`, `check-docs`, and seed/SW checks not run.
- No full repo test was run in real worktree; no patch applied in real worktree; no test was created in real repo.

## Remaining Q

- **Rendered verification** (blocked by no browser in scope): actual Recharts placement of `XAxis` `insideBottom`, `YAxis` `insideLeft`, legend + added margins + `height=220` at narrow/iPad widths; X/Y label clipping/overlap; axis readability in dark/light themes; screen reader output. B9 rendered verification pattern can reuse per-file Playwright + one SR pass.
- **Copy pass**: Czech wording for `Týden`, `Počet dokončených týdnů`, `Dokončené týdny`, `Stav`, `Počet`, `Podíl`, `Žádné projekty k zobrazení.`, `Žádná data.`, summary/caption text, empty-state wording. Empty pie says `Žádné projekty k zobrazení.`, not literally `0 projektů`, and does not claim projects don't exist if only `pieData` is empty while `total>0`.
- **A11y scope not completed**: Recharts SVG `role="application"` remains unnamed; Recharts `title`/`desc` not added; reduced-motion `isAnimationActive={false}` already passes for area + pie; color-only meaning / legend / contrast / focus-visible and other N26 items unchanged. This node only satisfies data-table + axis + pie-empty scope.
- **Sampling**: area sampling >300 preserved but table lists only `cappedArea` (points plotted); sampled caption discloses `K. bod` + counts. Full table in current seeded `OverviewPage`. Pie table full for rendered slices; `pieTotal` vs `total` only differs if caller passes incomplete `pieData`; current `OverviewPage` does not.
- **Hardcoded colors** deliberately unchanged: existing `#6366f1`, `#7b8194`, `#edf0f6`, stop colors; pie `fill`s in `OverviewPage`; N26 S3#15 / N30 owns token conversion + contrast.
- **Bar chart**: none currently; no separate bar patch. Add table with counts + percentages only if a bar chart is introduced; percentage denominator then must match actual bar scaling (e.g. stacked vs grouped vs normalized).
- **Empty chart region**: pie has explicit empty state. Area empty `areaData` renders blank chart + `Žádná data.` table row, but no chart-level “nothing to plot” overlay was added; only pie empty was in scope. Loading/error states not added.
- **Source/provenance** not added; `OverviewPage` passes no source field; uncertainty/contested note not applicable to project counts; no NaN/infinity handling added beyond honest empty `pieTotal > 0`, which renders empty for non-positive/NaN totals. Non-finite per-slice percentage rendering is not separately guarded because current caller passes integer project counts.
- **Patch only**: coordinator owns applying `patch.diff`, adding permanent regression tests, rendered verification, commit/push, and resolving copy/N26 cross-node Qs. No other Q-* decision taken.
