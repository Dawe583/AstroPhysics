# N26 — Accessible charts (Recharts audit, static only)

- Worktree: `.worktrees/pwa-ipad`, HEAD `139dce9`, clean except untracked `.ua/` swarm output.
- Method: static code audit only. **No browser launched** (shared-browser launch known broken in this
  session), no server, no full gates, nothing installed, nothing committed. `nice -n19` used for reads.
  Rendered claims (focus visibility, SR announcements, log-axis zero rendering) are explicitly marked
  UNVERIFIED.
- Contract sources: `papers/astrophysics-roadmap.tex` N26 (line 148–149) and
  `papers/astrophysics-design-system.tex` §Charts (line 118–119): *title, description, axis labels,
  units, legend, source/provenance, uncertainty/contested note, empty/error/loading, faithful
  data-table alternative; no meaning by color/animation only; NaN/infinity not plotted as zero;
  reduced-motion disables chart animation.*
- Recharts version: `^3.10.1` (`webapp/package.json:34`). Library defaults verified in
  `webapp/node_modules/recharts/lib/` (see §1) — several accessibility wins already exist by default
  and are unnamed/unfinished in app code.

---

## 1. Recharts 3.10.1 defaults (library evidence, not app code)

| Behaviour | Evidence | Consequence for this repo |
|---|---|---|
| `accessibilityLayer` defaults `true` | `lib/chart/CartesianChart.js:31`, `lib/state/rootPropsSlice.js:14` | Keyboard tooltip navigation is on unless a chart disables it (none do). |
| SVG surface gets `tabIndex=0`, `role="application"` when layer on | `lib/container/RootSurface.js:47-64` | Every chart SVG is a Tab stop and an **unnamed application region** unless the app passes a name. App passes none (except Blackbody wrapper, §3.7). |
| ArrowLeft/ArrowRight/Enter drive the tooltip when focused | `lib/state/keyboardEventsMiddleware.js` (keyDown effect) | Keyboard-only users *can* step through points and toggle tooltip with Enter. |
| Tooltip content is a live region | `lib/component/DefaultTooltipContent.js:147-148` (`role="status"`, `aria-live="assertive"`) | Stepped values are announced, assertively (verbose: one announcement per arrow step). UNVERIFIED in a real SR. |
| `isAnimationActive` default `'auto'` | `lib/cartesian/Line.js:136`, `lib/cartesian/Area.d.ts:265` type | Charts without the prop animate by default. |
| `'auto'` respects reduced motion in the JS animator | `lib/animation/JavascriptAnimate.js:44-45` (`isActive = … && !prefersReducedMotion`) | Missing `isAnimationActive={false}` is **not** per se a reduced-motion violation in 3.10.1 — but the repo CSS block (`src/styles/neumorphism.css:289-293`, `* { animation: none }`) does **not** stop JS-driven Recharts animation; only the library's own check does. |
| Charts accept `title`/`desc` props → SVG `<title>`/`<desc>` | `lib/chart/CategoricalChart.js:14,26,41,64`; `lib/container/RootSurface.d.ts:5` | The correct naming hook exists and is unused everywhere in app code. |
| No focus style shipped by repo CSS | grep `recharts` in `src/styles/*.css`, `src/index.css` → no matches | Focus on the auto-focusable SVG has no repo-defined `:focus-visible` treatment. Browser-default SVG outline behaviour UNVERIFIED without a browser. |

## 2. Inventory (all Recharts consumers + the two named non-Recharts surfaces)

Recharts files (8): `components/viz/StudioCharts.tsx`, `components/viz/SpectrumExplorer.tsx`,
`components/viz/LightCurveAnalyzer.tsx`, `components/viz/HrDiagram.tsx`,
`components/viz/CosmologyGraph.tsx`, `components/lab/BlackbodyChart.tsx`,
`components/surge/LightcurveLab.tsx`, `components/widgets/OverviewCharts.tsx`,
`components/widgets/StatTrend.tsx` (9 with StatTrend; it has **no consumer** — only re-exported at
`components/widgets/index.ts:2`, grep finds no usage in pages).

Named but **not Recharts**: mass–radius is hand-written SVG
(`components/viz/MassRadiusPanel.tsx:80-107`); GW page has **no chart at all** — it is a sortable
table + detail panel (`pages/GwEventsPage.tsx`). Both are audited in §3.9–3.10 because the task names
them; both already contain the patterns the Recharts files lack.

Adjacent hand-drawn charts (out of N26 scope, cited only as in-repo positive patterns):
`components/viz/TessLightCurvePanel.tsx`, `components/viz/OrbitPanel.tsx`,
`components/viz/OrbitSimulator.tsx` (canvas), `pages/ObservatoryPage.tsx:86`,
`components/viz/RoadmapRadar.tsx`, `components/planner/ProgressRing.tsx`.

No component tests exist for any chart (glob of `src/**/*.{test,spec}.*` → only lib tests, incl.
`src/lib/viz/__tests__/lightcurve.test.ts`). Coverage gap feeds §5.

## 3. Per-component evidence

Dimensions: **T**itle/desc, **U**nits, **L**egend, **T**able alternative, **NaN**/unknown,
**RM** reduced motion, **C**olor-only, **K** keyboard/ARIA. K-row baseline for every Recharts chart:
library keyboard tooltip works (Tab to unnamed `role="application"` SVG, arrows step, Enter toggles,
assertive announcements) — see §1; per-component notes only add deviations.

### 3.1 `components/viz/StudioCharts.tsx` (VizPage Studio tab, 1–2 charts per preset)

- **T**: Visual `h4` + sub prose per card (`:9-14`, built at `:63-146`) — readable text, but not
  associated with the chart (no `figure`/`aria-labelledby`, no Recharts `title`/`desc` at `:39`).
  SR reaches an unnamed application region after the heading.
- **U**: Axes carry **no labels at all** (`:41-42` — no `label`, no `unit`). Units live scattered in
  sub prose / series names: e.g. `T_H [K]` (`:66`), `δ [ppm]` (`:105`), but wormhole series
  `ρ+p_r (škál.)` (`:124`) never states the scale numerically, GW `h` (`:82`) is unitless strain
  without saying so, tooltip label is unitless `` `x = ${x}` `` (`:43`).
- **L**: Present (`:44`). Reference line at Thorne limit (`refY: 0.321`, `:70`, rendered `:45`) has
  **no label** — its meaning exists only in the sub sentence.
- **T**: None. 40–60 points per series are reachable only via tooltip stepping.
- **NaN**: Slider ranges preclude div-by-zero in the visible presets (`accelG` min 0.2,
  `lib/studio/presets.ts:385`; `bptEfficiency` clamps spin `presets.ts:72`). Silent clamp artefact:
  quasar chart plots `a* ∈ [-0.2, 0)` as a flat segment (`StudioCharts.tsx:69` + clamp) without
  disclosing it. `capRows` 300-point cap (`:26-31`) never triggers (max 60 rows built) — dead guard.
- **RM**: `isAnimationActive={false}` on every Line (`:47`). Pass.
- **C**: Series distinguished by legend text + color; two series share one Y axis with different
  units — orbital `Δv [km/s]` + `TOF [h]` (`:112`) and timemachine years + dimensionless `γ`
  (`:134`). Magnitudes happen to overlap (both ~1–4), so the chart reads as comparable quantities.
  This is a meaning problem, not just color.
- **K**: Baseline. Log-X ticks are a fixed decade list (`:22`) reused for every log chart regardless
  of domain (e.g. warp `1e-6…3`, `:115`) — tick/domain mismatch risk, UNVERIFIED rendered.

### 3.2 `components/viz/SpectrumExplorer.tsx`

- **T**: `h3` + sub (`:14-15`); chart unnamed (§1 baseline).
- **U**: X has `unit=" nm"` (`:32`) but no axis label; Y has **no label or unit** (`:33`) —
  intensity is peak-normalized (`lib/viz/spectrum.ts:31-33`), dimensionless, never stated.
  Tooltip names it `intenzita` (`:34`). Numeric λmax is never printed (formula only, `:18`).
- **L**: No Legend. Emission vs absorption lines: violet vs red, **same dash pattern** (`:37`);
  kind is stated only in the checkbox list text (`:24`), not at the line itself. ReferenceLine
  labels give names in-chart (`:37`) — partial pass.
- **T**: None.
- **NaN**: `planck()` returns 0 for `x>60` (`spectrum.ts:10`, legitimate underflow on a linear axis);
  `intensity: Math.max(0, base+mod)` (`spectrum.ts:39`) silently flattens sub-zero absorption —
  synthetic teaching chart, low severity, undisclosed.
- **RM**: Area has no `isAnimationActive` (`:35`) → library `'auto'` (§1). Animates by default.
- **K**: Sliders/checkboxes are native labelled controls (`:17`, `:22-24`) — good. Chart baseline.

### 3.3 `components/viz/LightCurveAnalyzer.tsx`

- **T**: `h3` + sub with honest provenance "Syntetická křivka" (`:17-18`); chart unnamed.
- **U**: X label `čas` with **no unit** (`:28`); `t` is a sample index (`lib/viz/lightcurve.ts:25`),
  period slider shows bare number (`:21`). Y label absent (`:29`); tooltip says `tok` (`:30`).
  Depth slider is in % (`:20`) — the only unit on the panel besides stats.
- **L**: No Legend. Detected-dip dots are red ReferenceDots (`:32-34`) — meaning carried by red +
  position only; the stats grid below (`:38-43`) states counts textually, which partially rescues it.
- **T**: None (300 synth points). Stats grid is a partial text alternative for the *derived* numbers.
- **NaN**: `estimatePeriod` null renders `—` (`:42`) — correct unknown-not-zero. `fitDepth` clamps
  depth ≥ 0 (`lightcurve.ts:64`). Synthesized data is finite by construction.
- **RM**: `isAnimationActive={false}` (`:31`). Pass.

### 3.4 `components/viz/HrDiagram.tsx`

- **T**: `h3` + sub (`:17-18`); sub explicitly says *"Najetí myší ukáže detail"* (hover shows detail)
  — an honest admission of a mouse-first design. Chart unnamed.
- **U**: Best axis units of the set: `name="Teplota" unit=" K"` (`:29`), `name="Svítivost" unit=" L☉"`
  (`:30`). Log Y stated in sub (`:18`).
- **L**: **No Legend component.** Class color (`CLS_COLOR`, `lib/viz/hr.ts:67-71`) is the only
  chart-internal class signal; `Scatter name={CLS_LABEL[c]}` (`:37`) never reaches the tooltip
  because the formatter maps only `tempK`/`lum` (`:33`). Filter buttons (`:20-22`) have no color
  swatches linking them to point colors.
- **C**: main/giant/dwarf differ by color (+ opacity 0.55 vs 0.9 for main only, `:37`). Color-blind
  users cannot separate giant vs dwarf in-chart. **Color-only meaning: fail.**
- **Filter state**: buttons toggle via class `nm-inset font-bold` only (`:21`) — no `aria-pressed`,
  no `aria-selected`. State is visual-only. **Fail (also N29 territory).**
- **T**: Partial — the 12 named preset stars are listed as text chips with T and L (`:42-46`);
  the ~170 synthetic background points have no text form.
- **RM**: `isAnimationActive={false}` (`:37`). Pass.

### 3.5 `components/viz/CosmologyGraph.tsx`

- **T**: `h3` + sub (`:20-21`); chart unnamed.
- **U**: X labelled `t (1/H₀)` (`:31`); **Y has no label** (`:32`) — `a` dimensionless unstated.
  Custom-series endpoint printed as text `a(fin)` (`:25`) — good partial alternative.
- **L**: Present with Ω values inside preset names (`:34`; names at `lib/viz/cosmology.ts:29-34`).
- **T**: None.
- **NaN/data validity**: `Prázdný (0.0/0.0)` preset (`cosmology.ts:32`) integrates to a flat line at
  `a=0.05` forever (H=0, `cosmology.ts:10-24`) — an empty (Milne-like) universe should coast
  linearly; the flat line is a modelling artefact presented as data. Sliders `Ωm`, `ΩΛ` are
  independent 0–1 (`:23-24`) while the sub claims *"Plochý ΛCDM model"* (`:21`) — non-flat
  combinations are plotted under a flatness claim with no normalization or warning.
  Science flag for N15/N23; accessibility consequence: no text states the plotted combination.
- **RM**: `isAnimationActive={false}` both Lines (`:36,38`). Pass.

### 3.6 `components/lab/BlackbodyChart.tsx` — best Recharts example, one structural defect

- **T**: Wrapper `role="img"` + rich `aria-label` (temperature, Wien peak, out-of-range note, flux)
  (`:39-43`); page-level `h3` + formula in `LabPage.tsx:122-129`. **Structural defect**: the
  focusable SVG (tabIndex 0 from §1) becomes a *presentational child* of `role="img"` — ARIA
  semantics conflict; keyboard tooltip (§1) lives inside a node SRs treat as a single image.
- **U**: X labelled `λ [nm] (log)` (`:48`); Y ticks exponential (`:50`) but **Y unit never stated**
  (`B_λ` per nm; formula text at `:59` gives the quantity, chart itself doesn't).
- **L**: Present but redundant (single series named `${temp} K`, `:52-53`).
- **T**: Partial and good: peak + flux printed as prose with constants (`:61-65`); full 120-point
  curve has no table.
- **NaN**: `sampleBlackbody` throws on non-positive T (`lib/astro/spectra.ts:7-9,37`) — unreachable
  via slider (500–40000, `:29-31`). Real edge: `planckRadiance` returns 0 for exponent>700
  (`spectra.ts:16`); at T=500 K most short-λ points are exactly 0 on a **log Y axis** (`:49-50`) —
  zero is not representable on log scale, so Recharts must drop/gap those points. Rendered result
  UNVERIFIED (no browser). Text alternative (peak/flux) stays correct regardless.
- **C**: Peak dot hardcoded `#e11d48` (`:54`, bypasses tokens) but prose explains "červený bod značí
  Wienovo maximum" (`:65`) — color + text. Partial pass.
- **RM**: Line has no `isAnimationActive` (`:53`) → `'auto'` (§1).

### 3.7 `components/surge/LightcurveLab.tsx` (LabPage "analýza")

- **T**: `h2` (`:16`); chart unnamed, no axis labels at all (`:25-26`).
- **U**: `t` unit is whatever the user's CSV uses — unstated in chart; `mag` appears only in the
  stats list (`:33`). Y is `reversed` (`:26`, correct for magnitudes) with no on-chart note.
- **L**: Single series, none needed; tooltip default shows raw `mag` name (`:27-28`).
- **T**: Partial — stats list (n, mean, median, σ, min–max, amplitude, all in mag) is a real text
  summary (`:33`); the CSV `<textarea>` with `aria-label` (`:36`) is itself a fully accessible
  data alternative/edit surface. Best accidental pattern in the set.
- **NaN**: Parser drops non-finite rows (`lib/surge/lightcurve.ts:32`), caps 20000 pts (`:33`);
  empty input → `lightStats` null → *"Žádná platná data"* text (`LightcurveLab.tsx:33`). **Pass**
  for data handling; chart region itself still shows blank axes with no empty-state text.
- **K**: File input is `className="hidden"` inside a label (`:18`) — display:none removes it from
  tab order; keyboard upload path is dead (textarea + sample button remain as workarounds).
- **RM**: Line has no `isAnimationActive` (`:28`) → `'auto'`.

### 3.8 `components/widgets/OverviewCharts.tsx` + `StatTrend.tsx`

- Overview area chart: `h3`+sub (`:31-32`), **no YAxis at all** (not imported, `:33-44`) — values
  exist only in hover tooltip; X ticks are week names. No empty state (`weeks=[]` → blank plot;
  derivation `OverviewPage.tsx:60-62`).
- Overview pie: `h3`+sub (`:48-49`), Legend present (`:54`) with names, **no Tooltip** (`:52-55`)
  and no values anywhere — slice size is visual-only; center total text (`:57-60`) is the only
  number. Empty filtered `pieData` (`OverviewPage.tsx:64-69` filters `value>0`) → empty pie +
  empty legend, center `0 projektů` remains.
- Hardcoded colors bypass tokens: `#6366f1/#7b8194` (`:37,41-42`), fixed light tooltip surface
  `#edf0f6` (`:21-26`) regardless of theme. Contrast is N30's call; token bypass is noted here.
- RM: both series `isAnimationActive={false}` (`:41,53`). Pass.
- `StatTrend.tsx`: title + value text (`:27-29`) with a decorative sparkline (`:30-40`) that is
  **not** `aria-hidden`: if ever mounted it contributes an unnamed focusable `role="application"`
  SVG (§1) conveying nothing. Currently **dead code** (no consumer, §2). RM off (`:38`).

### 3.9 `components/viz/MassRadiusPanel.tsx` — hand SVG, the in-repo exemplar (with 3 defects)

Passes most of the §Charts contract already: `figure` + `svg role="img"` with a full `aria-label`
explaining filled vs open markers (`:79-85`), axis labels with units and log note (`:105-106`),
legend chips coupling shape+color+count (`:109-119`), caption with plotted/in-range/out-of-range
counts and Transit-only medians (`:73-78`), `<details>` data table with caption + `scope`
(`:120-140`), SHA-256 source line (`:141`). Non-finite/range filtering is explicit (`:46-52`).

Defects found:
1. Table caption claims *"seřazený podle hmotnosti"* (sorted by mass, `:124`) but code samples
   source order unsorted (`planets.filter((_, i) => i % 500 === 0)`, `:129`) — factual caption bug.
   Cross-ref N14/N25; flagged here because it is the chart's data alternative.
2. Heading is English in Czech UI: `Mass–radius diagram` (`:72`) — Q-COPY territory (§6).
3. Legend shows top-6 methods only (`slice(0, 6)`, `:112`); any further method in data is plotted
   but unlegend ed. `median()` returns `NaN` on empty input (`:27`) which `Intl` would render as
   text "NaN" — latent only (Transit subset non-empty in current snapshot).

### 3.10 `pages/GwEventsPage.tsx` — no chart; the table *is* the alternative

No charting code exists on this page (grep: no Recharts import). Audit result is therefore about
the pattern a future GW chart must not fall below: caption (`:59`), `scope="col"` + `aria-sort`
(`:63-67`), real `<button>` sort controls (`:68`), row-selection buttons with `aria-pressed`
(`:84`), detail panel `aria-live="polite"` (`:104`), and exemplary unknown handling — nullable
`mf/far/pastro` (`lib/astro/gwCatalog.ts:19-21`) render as `nevydáno`, never 0 (`:124,142`),
ambiguous class carries `(nejistá)` + explainer (`:97,129-134`). Caveats: uncertainties
(`m1lo/m1hi` etc., `gwCatalog.ts:6-16`) exist in data but are not displayed (N08/N25);
numeric cells via `cs.format(row.m1)` are safe only because those fields are typed non-null
(`gwCatalog.ts:5-18`) — a future null would format as `0`. If a GW scatter (m₁–m₂) is ever added,
it inherits every §4 requirement; today there is nothing to patch visually.

## 4. Findings ordered by severity

### S1 — contract failures (design-system §Charts, line 119)

1. **No faithful data-table alternative for any Recharts chart.** All 8 Recharts surfaces;
   the pattern exists twice in-repo (`MassRadiusPanel.tsx:120-140`, `TessLightCurvePanel.tsx:165-186`)
   and was never ported. SR/keyboard users get tooltip-stepping only — no browsable, skimmable data.
2. **Every Recharts SVG is an unnamed `role="application"` Tab stop** (§1). No chart passes
   `title`/`desc`; repo CSS defines no `:focus-visible` for the chart surface. Focus is at best
   browser-default, at worst invisible. Renders UNVERIFIED (no browser permitted).
3. **Color-only meaning** in: HR class (`HrDiagram.tsx:29-37`, no Legend), Spectrum
   emission/absorption (`SpectrumExplorer.tsx:37`), LightCurve dip dots
   (`LightCurveAnalyzer.tsx:32-34`), Overview pie proportions (`OverviewCharts.tsx:52-55`, no
   values at all), StudioCharts unlabeled reference line (`StudioCharts.tsx:45`).
4. **Axis units missing** on: both StudioCharts axes (`:41-42`), LightCurveAnalyzer y + x-unit
   (`:28-29`), LightcurveLab both axes (`:25-26`), Spectrum y (`:33`), Cosmology y (`:32`),
   Blackbody y (`:49-50`), Overview area y (axis absent, `OverviewCharts.tsx:33-44`).
5. **HR filter state and hover-only detail**: buttons expose no pressed/selected state
   (`HrDiagram.tsx:20-22`); copy instructs mouse hover (`:18`) while the keyboard path (§1) is
   undiscoverable from the UI.

### S2 — misleading or fragile

6. **Dual-unit shared axes** in StudioCharts orbital/timemachine (`:112,134`) — two quantities, one
   axis, no differentiation.
7. **Blackbody `role="img"` wrapper swallows the focusable SVG** (`BlackbodyChart.tsx:39-44`).
8. **Zero/underflow on log axes**: Blackbody radiance=0 points at low T (`spectra.ts:16` +
   log Y `BlackbodyChart.tsx:49`); Spectrum negative-clamp flattening (`spectrum.ts:39`);
   StudioCharts undisclosed negative-spin clamp segment (`StudioCharts.tsx:69`).
9. **Cosmology flatness claim vs free Ω sliders + `Ω=0,0` flat-line artefact**
   (`CosmologyGraph.tsx:21-24`, `lib/viz/cosmology.ts:10-24,32`) — chart text states a combination
   the data doesn't enforce. (Science verification belongs to N15/N23; N26 notes the missing text.)
10. **No empty/error states in chart regions**: LightcurveLab blank axes on invalid CSV
    (`LightcurveLab.tsx:22-31` vs explanatory stats panel `:33`); OverviewCharts `weeks=[]` /
    `pieData=[]` blank plots. Loading exists only as Suspense skeletons
    (`VizPage.tsx:26-33,72`, `LabPage.tsx:115,130`) — no chart-level error boundary anywhere.
11. **Animation inconsistency**: explicit-off in 5 files; library `'auto'` in Spectrum (`:35`),
    Blackbody (`:53`), LightcurveLab (`:28`). `'auto'` honours reduced motion (§1), so this is a
    consistency/determinism issue, not a proven violation — but repo CSS cannot be relied on to
    stop JS animation, and the contract (line 119) says reduced-motion *disables* chart animation,
    which today depends on a library-internal detail with no test.
12. **MassRadius caption falsely claims mass-sorted table** (`MassRadiusPanel.tsx:124` vs `:129`),
    English heading (`:72`), top-6 legend truncation (`:112`).
13. **Dead `StatTrend`** sparkline without `aria-hidden`, no consumer (§3.8). If revived as-is it
    adds an unnamed Tab stop; if kept dead it is maintenance noise.
14. **LightcurveLab file input keyboard-dead** (`display:none`, `LightcurveLab.tsx:18`).

### S3 — polish / consistency

15. OverviewCharts token bypass + fixed light tooltip surface (`OverviewCharts.tsx:21-26,37,41-42`);
    Blackbody peak dot hardcoded `#e11d48` (`BlackbodyChart.tsx:54`).
16. StudioCharts fixed log-tick list reused across domains (`StudioCharts.tsx:22`); dead 300-pt cap
    (`:26-31`); `void AU; void schwarzschildRadius;` dead imports kept alive (`:152-153`).
17. Assertive tooltip announcements (§1) will be verbose per arrow-step — acceptable, but a
    rendered SR check should confirm it doesn't stutter; consider `shared` tooltip where series
    are compared (none set today).

### Positive patterns already in repo (reuse, don't reinvent)

- Blackbody aria-label prose + peak/flux text (`BlackbodyChart.tsx:42,61-65`) — minus the wrapper defect.
- MassRadius/ Tess figure + role=img + details-table + source-hash pattern (§3.9).
- GW `nevydáno` unknown rendering + ambiguous-class explainer (`GwEventsPage.tsx:97,124,129-142`).
- LightcurveLab parser finite-filter + stats text + labelled textarea (`:33,36`).
- LightCurveAnalyzer `—` for unknown period (`:42`); HR named-star text chips (`HrDiagram.tsx:42-46`).
- Recharts defaults (§1): keyboard stepping, assertive live tooltip, reduced-motion-aware `'auto'`.

## 5. Patch sketch (ordered; NOT a patch.diff — coordinator applies)

A literal `patch.diff` is deliberately omitted: fixes 1–2 need one shared wrapper (new component,
owner decision N25/N29), and a blind diff across 8 files would be guesswork. Sketch in dependency
order; each step is independently landable.

**P0 — shared chart frame + naming (fixes S1#1 partial, S1#2).** New `ChartFrame` (co-located with
existing `neu-` primitives): renders `<figure>`, heading (`aria-labelledby` target id), description
paragraph, children, `<details>` data table (caption states sampling honestly, e.g. "každý N. bod"),
source line. Pass through to Recharts: `title`/`desc` props on the chart element (confirmed surface,
§1) instead of any `role="img"` wrapper. Add CSS:
`.recharts-wrapper:focus-visible, .recharts-surface:focus-visible { outline: 2px solid var(--nm-ring); outline-offset: 2px; }`
(contrast of the ring itself is N30's verification).

```tsx
// sketch only — signatures to be fixed by coordinator with N25 (tables) / N29 (ARIA)
<figure aria-labelledby={titleId} aria-describedby={descId}>
  <h4 id={titleId}>{title}</h4>
  <p id={descId}>{desc}</p>
  {children /* chart receives title={title} desc={desc} */}
  <details><summary>Data (tabulka)</summary>…sampled rows…</details>
  <p className="obs-source">{source}</p>
</figure>
```

**P1 — HR diagram semantics (S1#3, S1#5).** Add `aria-pressed={filter===v}` to filter buttons
(`HrDiagram.tsx:21`); add `<Legend/>` (or shape-per-class via `Scatter shape=`) so class is not
color-only; drop "Najetí myší" copy (`:18`) in favour of "šipkami ←/→ po zaostření grafu".

**P2 — axis labels/units (S1#4).** Add `label` to every bare axis, Czech strings:
StudioCharts derive from existing `sub`/series names per preset (also split orbital/timemachine
dual-unit series onto labeled axes or two charts, S2#6); LightCurveAnalyzer X `čas [vzorky]`,
Y `relativní tok`; LightcurveLab X `t [jednotka CSV]`, Y `mag`; Spectrum Y `relativní intenzita
(normalizováno na max=1)`; Cosmology Y `a(t) (bezrozměrný)`; Blackbody Y `B_λ [W·sr⁻¹·m⁻²·nm⁻¹]`;
Overview area add `<YAxis/>` + label `počet dokončených týdnů`.

**P3 — Overview pie values (S1#3).** Add `<Tooltip formatter={…}/>` to Pie
(`OverviewCharts.tsx:52-55`) and render value+share in legend formatter, or an adjacent text list
of `name: value`. Replace hardcoded fills/tooltip surface with tokens (S3#15, N30 verifies contrast).

**P4 — reference-line/dot labelling (S1#3, S2#7).** `ReferenceLine label=` for Thorne limit
(`StudioCharts.tsx:45`) and Spectrum kinds (`SpectrumExplorer.tsx:37`, extend label with
`· emise/absorpce`); LightCurve dip dots: add Legend entry or text note adjacent to chart
(`LightCurveAnalyzer.tsx:32-34`); Blackbody: remove `role="img"` wrapper (`:39-44`), move its
`aria-label` content into chart `title`/`desc`.

**P5 — animation determinism (S2#11).** Add `isAnimationActive={false}` to Spectrum Area (`:35`),
Blackbody Line (`:53`), LightcurveLab Line (`:28`). One line each; matches majority convention and
removes reliance on library `'auto'` internals (N28 owns the rendered reduced-motion test).

**P6 — data-integrity text (S2#8, S2#9).** Blackbody: filter `radiance>0` before charting and state
"body pod rozsahem" count when >0 (or clamp domain note); Spectrum: disclose clamping in sub;
Cosmology: either normalize sliders to flat (ΩΛ=1−Ωm) or drop "Plochý" from sub and print current
Ωm/ΩΛ + `a(fin)` per preset — **decision belongs to N23/N15, flagged not fixed here**; StudioCharts
quasar sub: note flat segment for `a*<0` is the clamp, or start axis at 0.

**P7 — small fry.** MassRadius: fix caption sort claim (sort copy or sort data — N14 decides which,
§6), Czech heading (Q-COPY), legend truncation note; LightcurveLab: make file input visually-hidden
but focusable (not `hidden`); StatTrend: delete or `aria-hidden="true"` wrapper + focusable-svg
guard; remove dead `void` imports (`StudioCharts.tsx:152-153`).

**Tests to add with the patch (coordinator gates, not run here):** Vitest render per chart asserting
(a) svg has accessible name via title/desc, (b) details/table exists with caption, (c) HR buttons
expose pressed state, (d) `isAnimationActive={false}` everywhere (static grep test). Playwright
per-file (isolated, per repo blocker note): Tab reaches chart, arrows move tooltip, tooltip visible;
reduced-motion emulation → final frame identical.

## 6. Blockers, dependencies, Q-* flags

- **Rendered verification blocked**: shared-browser launch is broken in this agent session; focus
  visibility (§1, S1#2), SR announcement behaviour, log-zero rendering (S2#8) and reduced-motion
  `'auto'` behaviour are code-derived only. Coordinator must run per-file Playwright + one SR pass.
  This node does not block on it — code fixes P0–P7 are specifiable without rendering.
- **Cross-node**: N25 (tables) owns the details-table pattern; N29 (ARIA contracts) owns
  `role="application"` acceptability; N28 (motion tokens) owns the reduced-motion rendered test;
  N30 (contrast) owns ring/focus and OverviewCharts token-pair ratios; N14 owns the MassRadius
  sort-caption truth; N15/N23 own cosmology flatness + clamp-disclosure science decisions (S2#9,
  P6). GW chart absence (§3.10) is a product decision, not a defect.
- **Q-COPY** (existing, untouched): new Czech strings in P1/P2/P4 ("Data (tabulka)", axis labels)
  and the English MassRadius heading (`MassRadiusPanel.tsx:72`) need the copy pass; cardinals like
  *"nevydáno/—"* already set the unknown-wording precedent. No new Q-* invented; Q-DEL/Q-VERCEL/
  Q-PUSH/Q-PENTAD unaffected.
- **Stop rule**: satisfied for static audit. If coordinator wants rendered evidence before applying
  P0, the blocker above is the stop point — do not substitute static claims for rendered ones.

## 7. Verdict

Recharts 3.10.1 gives this repo a working keyboard + live-region + reduced-motion substrate for
free; the app layer currently wastes it: every chart is unnamed, unitless on at least one axis,
table-less, and in three places color-only. The fixes are mechanical and mostly patterned on code
already in the repo (MassRadius/Tess hand-SVG siblings, GW table). No dependency change justified.
