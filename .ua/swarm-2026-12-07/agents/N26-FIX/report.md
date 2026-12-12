# N26-FIX — chart accessibility (names, data tables, marks)

- Worktree: `.worktrees/pwa-ipad`, actual HEAD at run time `e4f8af5` (the brief said `7d2445c`; the
  brief's value was stale). Patch is generated against `e4f8af5`.
- Scratch: `$TMP/opencode/n26-fix` (archive of HEAD + `git init` + `node_modules` symlinks).
- Scope: only `webapp/src/components/viz/**` and `webapp/src/components/widgets/**` plus their test
  files. `RoadmapRadar.tsx` untouched (owned by another agent). No comments added, no new i18n keys,
  no behavior changes.
- Input inventory: `.ua/swarm-2026-12-07/agents/N26/report.md`. Much of its patch sketch was already
  landed in HEAD by earlier FIX waves (tables in StudioCharts, CosmologyGraph, HrDiagram, Overview,
  MassRadius, Tess, OrbitPanel; `aria-pressed` on HR filters; Czech MassRadius heading; mass-sorted
  MassRadius rows). This patch closes what was still missing in the owned files.

## Per-chart status (owned files, state after this patch)

Legend: ✔ present, ✚ added by this patch, – not applicable / already fine.

| Chart | role="img" + name | Data table | Marks / color-only |
|---|---|---|---|
| `viz/HrDiagram.tsx` (Recharts) | ✔ chart-level `role="img"` + `aria-label` (HEAD) | ✔ `<details>` table + region, class column (HEAD) | filter buttons `aria-pressed` (HEAD); ✚ `<Legend/>` names each class (was color-only) |
| `viz/SpectrumExplorer.tsx` | ✚ `role="img"`, SVG `title` + `desc` from existing title/sub | ✚ `<details>` table, 60 sampled rows, region labelled `Tabulka hodnot: {title}` | ✚ line labels now carry `· emise/absorpce` (was color-only); sliders/checkboxes labelled (HEAD) |
| `viz/LightCurveAnalyzer.tsx` | ✚ `role="img"`, SVG `title` + `desc` from existing title/sub | ✚ `<details>` table, 60 sampled rows | ✚ red-dot / line text key under chart (was color-only); sliders labelled (HEAD) |
| `widgets/OverviewCharts.tsx` area | ✚ `role="img"`, `title` + `desc` | ✔ table (HEAD) | animation off (HEAD) |
| `widgets/OverviewCharts.tsx` pie | ✚ `role="img"`, `title` + `desc` | ✔ table with count + share (HEAD) | `role="status"` empty state (HEAD); slices not focusable |
| `viz/MassRadiusPanel.tsx` (hand SVG) | ✔ `svg role="img"` + full `aria-label` (HEAD) | ✔ `<details>` table + region (HEAD) | filled vs open marker + shape/color legend with counts (HEAD); rows are mass-sorted at HEAD, caption true |
| `viz/TessLightCurvePanel.tsx` (hand SVG) | ✔ `svg role="img"` + `aria-label` (HEAD) | ✔ transit-depth table + sampled-bins table (HEAD) | no interactive marks |
| `viz/OrbitPanel.tsx` (hand SVG) | ✔ `svg role="img"` + `aria-label` (HEAD) | ✔ sr-only sample list + `<details>` table (HEAD) | periapsis/apoapsis/Earth colors also stated in text caption (HEAD) |
| `viz/OrbitSimulator.tsx` (canvas) | ✔ `canvas role="img"` + `aria-label` + fallback text (HEAD) | ✔ energy / angular momentum text (HEAD) | all controls labelled (HEAD) |
| `viz/StudioCharts.tsx` (Recharts) | ✔ wrapper `role="img"` + `aria-label` (HEAD) | ✔ per-card `<details>` table, 60-row cap (HEAD) | legend present (HEAD); Thorne reference line still unlabeled (Q below) |
| `viz/CosmologyGraph.tsx` (Recharts) | ✔ wrapper `role="img"` + `aria-label` incl. current Ωm/ΩΛ/a(fin) (HEAD) | ✔ `<details>` table (HEAD) | legend present (HEAD) |

Not a chart / out of scope: `widgets/StudyHeatmap.tsx` (buttons carry `title` with status text),
`viz/ReportedOrbitUncertainty.tsx` (form/text panel), `viz/RoadmapRadar.tsx` (another agent owns it).

## Files changed

Source (4):
- `webapp/src/components/viz/SpectrumExplorer.tsx` — chart `role="img"` + `title`/`desc`, kind in line labels, sampled data table.
- `webapp/src/components/viz/LightCurveAnalyzer.tsx` — chart `role="img"` + `title`/`desc`, text key for the red dip dots, sampled data table.
- `webapp/src/components/viz/HrDiagram.tsx` — `<Legend/>` so star class is not color-only.
- `webapp/src/components/widgets/OverviewCharts.tsx` — `role="img"` + `title`/`desc` on the area and pie charts.

Tests (2, new):
- `webapp/src/components/viz/__tests__/ChartAccessibility.test.tsx` (6 tests: accessible names for MassRadius, OrbitPanel, TESS, Spectrum, LightCurve, HR; table row counts; HR `aria-pressed` toggle; legend text). `ResponsiveContainer` is mocked to a fixed-size wrapper so Recharts surfaces actually render under jsdom.
- `webapp/src/components/widgets/__tests__/OverviewChartsAccessibility.test.tsx` (2 tests: chart names, area/pie table rows and cells, empty-state status).

## Commands and outputs (scratch, `nice -n19`)

```
npx oxlint -c .oxlintrc.json src/components/viz/HrDiagram.tsx \
  src/components/viz/LightCurveAnalyzer.tsx src/components/viz/SpectrumExplorer.tsx \
  src/components/widgets/OverviewCharts.tsx \
  src/components/viz/__tests__/ChartAccessibility.test.tsx \
  src/components/widgets/__tests__/OverviewChartsAccessibility.test.tsx
→ exit 0, no findings

npx tsc -p tsconfig.app.json --noEmit
→ exit 0, no output

npx vitest run --maxWorkers=1 src/components/viz/__tests__/ChartAccessibility.test.tsx \
  src/components/widgets/__tests__/OverviewChartsAccessibility.test.tsx
→ Test Files 2 passed (2) · Tests 8 passed (8)

npx vitest run --maxWorkers=1   # full suite
→ Test Files 52 passed (52) · Tests 456 passed (456) · Duration 65.41s
```

Notes: Vitest prints a pre-existing `poolOptions` deprecation notice (config predates this change,
not touched). jsdom logs the known `HTMLCanvasElement.getContext` not-implemented notice from the
orbit simulator; all 456 tests still pass.

## Q flags

- **Q-COPY** (existing): no new strings were added; every new label reuses an existing key
  (`Tabulka hodnot (textová alternativa)`, `Tabulka hodnot: {title}`, `Vzorkováno: každý …`,
  `Všech {total} bodů.`, `intenzita`, `čas`, `tok`, `emise`, `absorpce`, `Detekováno bodů`).
  Still copy-blocked: axis units/labels on several charts, the unlabeled Thorne reference line in
  StudioCharts, and the English method names in the MassRadius legend.
- **ARIA contract**: `StudioCharts` and `CosmologyGraph` still name the chart via a `role="img"`
  wrapper around the focusable Recharts SVG (`role="application"`); N29 owns whether that surface
  should be `application` (keeps tooltip announcements) or `img` (keeps a name). Not changed here.
- **Rendered verification**: no browser was launched (shared Playwright launch is broken in this
  session). Accessible names were verified in jsdom with a sized `ResponsiveContainer` mock, not in a
  real browser/SR. Focus visibility and live-region behavior remain unverified.
- **Playwright snapshots**: none affected — the screenshot matrix covers `/`, `/lab`, `/learn`,
  `/install`; the changed components live on `/viz` and `/prehled`.
- **MassRadius**: the N26 report's caption/sort defect is already fixed at HEAD (rows are sorted by
  mass before sampling, heading is Czech) — report was written against an older HEAD.
