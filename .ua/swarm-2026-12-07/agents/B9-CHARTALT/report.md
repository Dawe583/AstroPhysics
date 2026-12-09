# B9-CHARTALT — HR diagram: axis units, text alternative, ARIA

- Worktree `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `e6beb06`.
- Input: `.ua/swarm-2026-12-07/agents/N26/report.md` §3.4 and S1#1–#5.
- Deliverable: `patch.diff` (76 lines, one file: `webapp/src/components/viz/HrDiagram.tsx`).
  No source file in the worktree was modified; no dependency added; no test weakened, skipped or removed.
- Other worktree state: the worktree carries other swarm agents' uncommitted changes (`server/`, `webapp/src/store/useDashboard.ts`) and untracked `.ua/` output; none of it was touched by this node, and `HrDiagram.tsx` itself is unmodified in the worktree.

## Verification (evidence)

| Check | Result |
|---|---|
| `git apply --check patch.diff` | passes ("PATCH APPLIES CLEANLY") |
| TypeScript on the patched file | 0 diagnostics. Run in memory: Node script loads the real `webapp/tsconfig.app.json` options (`paths @/*`, `verbatimModuleSyntax`, `noUnusedLocals`, `noEmit`), feeds the patched content through a virtual compiler host, `ts.getPreEmitDiagnostics` |
| oxlint | not runnable: no stdin mode, and the patched file was never materialized on disk (strict write scope). Static review only |
| vitest | not run: no chart test exists (`src/**` has only lib tests) and the patch is not applied, so the suite cannot exercise it |
| Browser / screen reader | not run (out of scope, no browser) |

## Changes (line numbers in the patched file)

1. **Axis labels with units** — `:41` XAxis `label={{ value: "Teplota [K]", position: "insideBottom", offset: -4 }}`; `:42` YAxis `label={{ value: "Svítivost [L☉] (log)", angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }}` (+ `width={72}`, `margin.bottom` 10→20 at `:39`). The `unit` props on both tick sets were removed because the unit now lives in the axis label (tooltip formatter untouched).
2. **Collapsible text alternative** — `:59` `<details className="obs-details">` → `:60` `<summary>Tabulka hodnot (textová alternativa)</summary>` → `:61` `.ap-table-scroll` region (`tabIndex={0}`, `role="region"`, `aria-label`) → `:62` `<table className="obs-table">` → caption `:63–69` → `thead` `:71` → `tbody` `:74–80`.
   Columns: Hvězda (`th scope="row"` per row, `:75`), Teplota [K] (`:77`), Svítivost [L☉] (`:78`), Třída (`:79`, = `CLS_LABEL` of the main/giant/dwarf group that the point colour encodes).
   Rows come from `filtered` (`:25`) — the exact same array the chart plots, same order (named presets first, then synthetic main/giant/dwarf), not re-sorted.
3. **Sampling** — `TABLE_MAX = 60` (`:5`), `tableStep = max(1, ceil(n / 60))` (`:24`), rows taken at `i % tableStep === 0` (`:25`). The caption is explicit (`:65–67`): when sampled it prints `Vzorkováno: každý {step}. bod, {rows} z {total} bodů v grafu.`, otherwise `Všech {total} bodů v grafu.` The chart always plots everything; only the table samples.
4. **ARIA** — `:8–12` `chartImg = { role: "img", "aria-label": "HR diagram: teplota [K] … hodnoty jsou v tabulce pod grafem." }` spread onto `ScatterChart` (`:39`). Recharts 3.10.1 forwards `role`/`aria-label` to the SVG surface (`CategoricalChart` → `svgPropertiesNoEvents` → `RootSurface` honours an explicit `role` over `application`). `accessibilityLayer` is left at its default so the existing keyboard stepping + live tooltip keep working. Tick text gets `aria-hidden` (`:41–42`); `CartesianGrid` cannot receive `aria-hidden` through any public Recharts prop (it does not spread extra props) and with `role="img"` the whole subtree is presentational anyway.

## Row counts (default data: 12 presets + 170 synthetic = 182 points; the `slice(0, 300)` cap never triggers)

| Filter | Points plotted | Step | Table rows |
|---|---|---|---|
| Vše (synthetic on) | 182 | 4 | 46 |
| Hlavní posloupnost | 124 | 3 | 42 |
| Červení obři | 29 | 1 | 29 (full) |
| Bílí trpaslíci | 29 | 1 | 29 (full) |
| Vše, synthetic off | 12 | 1 | 12 (full) |

What is sampled: table rows only, uniformly by index within the currently filtered set (so a filter change re-samples). Named presets are not guaranteed a row; at step 4 the first entries (indices 0, 4, 8) are Slunce, Betelgeuse, Sirius B. The 12 named stars are also always listed as text chips above the table.

## Remaining Q

- **Q-COPY**: new Czech strings need the copy pass ("Tabulka hodnot (textová alternativa)", "Teplota [K]", "Svítivost [L☉] (log)", caption wording, "Třída").
- **"Spectral class" interpretation**: the 4th column is the chart's group (`Hlavní posloupnost / Červení obři / Bílí trpaslíci`), because that is what the colour encodes. If OBAFGKM spectral type was meant, it must be derived from `tempK` (not in the source data) — decision for the coordinator.
- **role="img" + accessible layer**: the SVG is a named image but still a Tab stop with arrow-key tooltip stepping. If N29 prefers a purely static image, pass `accessibilityLayer={false}`; the table is then the keyboard path.
- **CartesianGrid aria-hidden**: not expressible via Recharts public props; covered by `role="img"` semantics.
- **Rendered verification**: label placement/overlap (no browser) and screen-reader behaviour are unverified.
- Existing Y log ticks still show raw numbers (no `tickFormatter`) — pre-existing, untouched.
