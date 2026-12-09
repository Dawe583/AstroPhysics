# N46 — performance verification plan + baseline (byte counts only)

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`.
Roadmap contract: `papers/astrophysics-roadmap.tex:208-209` — owner `performance child`,
goal "Measured improvements without regression", inputs "build output; SW precache; lazy;
payloads; rendering; baseline", dependencies **N34, N43**, output contract "measurement plan;
baseline/after; byte counts; runtime; budgets", acceptance "same conditions; no invented
speedup; no test output truncation; no large unverified additions", verifier "build; artifact
wc/gzip; browser perf when available; checks", stop rule "**stop if no clean baseline or
resources unavailable**".

## Measurement provenance (read this before quoting any number)

- **No build was run by this node** (coordinator builds; building forbidden here). All byte
  counts come from the **existing** `webapp/dist/` artifact tree, measured read-only with
  `nice -n19 python3` (`gzip -9 -c` per JS/CSS file for compressed sizes; raw = file size).
- Dist mtime: **2026-12-09T01:20:54+01:00** (`webapp/dist/sw.js`, `index.html`, all assets).
  Measurement window: 2026-12-09 ~01:20–01:24 +01:00.
- HEAD moved during measurement: session start `af44e7e`, coordinator commits landed and the
  coordinator rebuilt dist at 01:20:54; final HEAD at last check **`d29f96e`**. Top chunk
  **sizes are identical** between the 01:20:19 and 01:20:54 builds (only hashes of a few
  chunks changed, e.g. `ResearchPage-CNtuhnzj` → `ResearchPage-DBXxIpD7`, same 242920 B);
  this report uses the 01:20:54 / `d29f96e` snapshot throughout.
- Gzip figures are `gzip -9` of the individual asset file — a stated method, reproducible
  by the coordinator protocol below, **not** a wire measurement (host compression, HTTP/2,
  and brotli are not measured here). **No timing, FPS, LCP, or speedup claim is made anywhere
  in this report** — runtime protocol is specified for the coordinator, not executed.

## 1. Chunk table — `webapp/dist/assets` (2026-12-09T01:20:54+01:00, HEAD `d29f96e`)

Exists: yes. 149 files in `dist/assets`, 4,086,233 B total. JS: 48 files, 2,354,647 B raw /
720,787 B gzip-9. CSS: 2 files, 119,130 B. Build config: `webapp/vite.config.ts:22-31`
(`sourcemap:false`, `chunkSizeWarningLimit: 500`, manual vendor chunks at `:9-16`);
build script `webapp/package.json:8` (`tsc -b && vite build && node scripts/generate-sw-precache.mjs`).

| JS chunk | raw B | gzip-9 B |
|---|---:|---:|
| vendor-recharts-C4_s_1rh.js | 416880 | 115326 |
| MassRadiusPanel-CrNqyaC-.js | 267551 | 59779 |
| katex.min-DoyOXnA3.js | 258225 | 75873 |
| ResearchPage-DBXxIpD7.js | 242920 | 83286 |
| vendor-react-1xrS1myb.js | 221416 | 70007 |
| vendor-motion-DQJPfgyd.js | 125479 | 40436 |
| LearnPage-BvqB5s8G.js | 121154 | 46319 |
| TessLightCurvePanel-CO9c5LmW.js | 95015 | 23823 |
| LabPage-CxR3AkJo.js | 71560 | 21764 |
| MenuSheet-CD0TViu4.js | 69125 | 21455 |
| index-mM52dmTC.js (entry) | 63770 | 19457 |
| ui-DRkRui64.js | 59241 | 20161 |
| ObservatoryPage-Dua0DdBb.js | 51055 | 17297 |
| SettingsPage-DWz5ilm1.js | 30729 | 8814 |
| VizPage-BVLvWjbO.js | 22750 | 9760 |
| format-WB84kCAz.js | 19331 | 5495 |
| OverviewPage-dZ6TNm1R.js | 16895 | 5870 |
| LadderPage-EQ9LDicq.js | 15540 | 5554 |
| GwEventsPage-1gmaSsEg.js | 13707 | 4567 |
| planner-ByjJai4Z.js | 13491 | 4934 |
| LayoutPage-DpnvrSDH.js | 13303 | 4408 |
| TasksPage-Ya93PJA3.js | 12829 | 4205 |
| cs-CbD2CBVF.js (date-fns locale) | 10479 | 2537 |
| RoadmapPage-SxXda6y8.js | 9036 | 3149 |
| vendor-data-DzCfgEr7.js | 8481 | 3306 |
| InstallPage-CTxNBuvV.js | 8092 | 2839 |
| SystemsPage-B9qMxZpb.js | 7479 | 2645 |
| OrbitSimulator-CHORBKuf.js | 7384 | 2917 |
| OrbitPanel-DWZu32DI.js | 7239 | 2976 |
| StudioCharts-Cn6AnPhH.js | 7221 | 3247 |
| StudiesPage-CweilncZ.js | 7210 | 2393 |
| CommandPalette-CD91rZ5E.js | 7118 | 2835 |
| ProjectsPage-DIt3MKpD.js | 6947 | 2549 |
| ResourcesPage-DGFzrFiI.js | 6253 | 2483 |
| MonthlyGoals-C1s9xHDt.js | 5022 | 1679 |
| StudioPanel-D5xPMZTb.js | 4632 | 1898 |
| LightCurveAnalyzer-D1aV_HRr.js | 4198 | 1880 |
| LightcurveLab-ViGeylFV.js | 3825 | 1757 |
| HrDiagram-7OCKX541.js | 3793 | 1763 |
| BlackbodyChart-BtQPFz7U.js | 3305 | 1662 |
| SpectrumExplorer-DiGlgUTe.js | 3207 | 1599 |
| surge-CWf1G3eO.js | 3035 | 1479 |
| CosmologyGraph-Bq-VeiJR.js | 2915 | 1385 |
| OverviewCharts-DXLdY5Pn.js | 2283 | 1031 |
| MathFormula-D6oSVxmY.js | 1133 | 680 |
| NotFoundPage-CCeiKvbN.js | 945 | 541 |
| useKeyboardShortcut-lgWTTXdR.js | 733 | 508 |
| rolldown-runtime-hePW80VL.js | 716 | 459 |

CSS: `index-DoIChQ8A.css` 89333 B / 16761 B gzip-9; `katex-D1Bj3pDB.css` 29797 B / 7899 B gzip-9.
Fonts in `dist/assets` (not JS): `.woff2` 39 files / 490108 B; `.woff` 40 / 608684 B; `.ttf` 20 / 513664 B.
Note the 500 kB warning limit (`vite.config.ts:25`): the largest chunk (416880 B) is under it,
so "no chunk-size warning" must never be quoted as "chunks are small" — it only means < 500000 B.

**CommandPalette fixed:** `CommandPalette-CD91rZ5E.js` is a real 7118 B lazy chunk (gzip 2835 B),
consistent with coordinator commit `68349b9` ("drop static CommandPalette re-export from layout
barrel … yields a real 7.11 kB chunk"). Current `webapp/src/components/layout/index.ts` has no
CommandPalette export; the dynamic import is `Shell.tsx:18`, mounted only when
`paletteMounted` (`Shell.tsx:108-112,160-164`). This node did not re-verify the absence of the
`INEFFECTIVE_DYNAMIC_IMPORT` warning — that requires reading a fresh coordinator build log.

### Initial (entry) load set — from `dist/index.html` modulepreload refs

`index.html` preloads exactly: entry `index-mM52dmTC.js` 63770 + `rolldown-runtime` 716 +
`vendor-data` 8481 + `vendor-react` 221416 + `vendor-motion` 125479 + `index-*.css` 89333
= **509195 B raw / 150426 B gzip-9**. JS-only portion: 419862 B raw / 133665 B gzip-9.
Neither `vendor-recharts` nor `katex.min` is preloaded — correct. But **vendor-motion
(125479 B) is preloaded unconditionally**, forced by `main.tsx:3` (`MotionConfig`) and the
`ui` barrel (`NeuCard/NeuButton/…` import `framer-motion`, e.g. `NeuCard.tsx:3`).

### Per-route first-load JS closure (static import graph of dist chunks + initial set)

Method: parsed `./*.js` import specifiers inside each dist chunk, took transitive closure
from the page chunk, added the initial set once. Nested *dynamic* imports that mount
unconditionally on the page are added separately where noted. All figures JS only (excl. CSS/fonts).

| Route (chunk) | Closure incl. initial, raw B | gzip-9 B | Incremental over initial, raw / gzip-9 B |
|---|---:|---:|---|
| ProjectsPage | 486050 | 156375 | 66188 / 22710 |
| ResourcesPage | 485356 | 156309 | 65494 / 22644 |
| InstallPage | 487195 | 156665 | 67333 / 23000 |
| NotFoundPage | 480048 | 154367 | 60186 / 20702 |
| SettingsPage | 509832 | 162640 | 89970 / 28975 |
| RoadmapPage | 512492 | 164149 | 92630 / 30484 |
| StudiesPage | 535369 | 171372 | 115507 / 37707 |
| TasksPage | 540988 | 173184 | 121126 / 39519 |
| OverviewPage (static only) | 547356 | 175820 | 127494 / 42155 |
| **ObservatoryPage `/` (default)** | 530158 | 171123 | 110296 / 37458 |
| VizPage (shell only, panels excluded) | 442612 | 143425 | 22750 / 9760 |
| SystemsPage (static only) | 745940 | 233024 | 326078 / 99359 |
| GwEventsPage | 752168 | 234946 | 332306 / 101281 |
| LadderPage | 754001 | 235933 | 334139 / 102268 |
| LabPage (static only) | 813056 | 253622 | 393194 / 119957 |
| LearnPage | 859615 | 276698 | 439753 / 143033 |
| ResearchPage | 1013093 | 322496 | 593231 / 188831 |

Corrected first-screen totals (parent `LayoutPage` 13303 B + unconditional nested lazy panels):

- **Default `/`** = initial + `LayoutPage` + `ui` + `ObservatoryPage`
  = **543461 B raw / 175531 B gzip-9** JS (+ `index.css` 89333/16761 on top).
  Observatory does **not** depend on katex or recharts (chunk import list), so the default
  route is clean of both heavy vendors.
- **`/systems`** = SystemsPage static closure 745940 + LayoutPage 13303 + both unconditional
  panels `TessLightCurvePanel` 95015 + `MassRadiusPanel` 267551
  = **1121809 B raw / 321034 B gzip-9** JS. The two `lazy()` boundaries in
  `SystemsPage.tsx:6-7` mount unconditionally (`SystemsPage.tsx:130-151`), so they split
  parse/Suspense timing only — they do **not** save bytes on `/systems`.
- **`/prehled` (Overview)** = static closure 547356 + LayoutPage 13303 +
  `OverviewCharts` 2283 + `vendor-recharts` 416880 (pulled by the unconditional render at
  `OverviewPage.tsx:157`) = **979822 B raw / 296585 B gzip-9** JS.
- **`/research`** incl. LayoutPage = **1026396 B raw / 326904 B gzip-9** JS.

## 2. SW precache — `dist/sw.js` SHELL list

Generator: `webapp/scripts/generate-sw-precache.mjs:7-19` walks **all** dist files except
`*.map`, `*.woff`, `*.ttf` (line 11) and `/sw.js`, sorted, priority shell entries first.
Runtime: `webapp/public/sw.js:18-25` (`Promise.all(SHELL.map(c.add))` at install).

Measured on the 01:20:54 snapshot:

| Class | entries | raw B |
|---|---:|---:|
| JS (all 48 chunks incl. every lazy route/panel and both heavy vendors) | 48 | 2354647 |
| woff2 fonts | 39 | 490108 |
| CSS | 2 | 119130 |
| SVG (3 icons) | 3 | 15712 |
| PNG icons | 4 | 12882 |
| HTML (`/`, `/index.html`, `/offline.html`) | 3 | 5231 |
| webmanifest | 1 | 895 |
| **SHELL total (100 entries, `/` counted as its own fetch)** | **100** | **2998605** |
| Distinct-file total (`/` ≡ `/index.html`, subtract 2167) | 99 files | 2996438 |

JS+CSS+HTML+SVG+manifest gzip-9 sum ≈ 751444 B (method as §1; fonts counted raw).
Excluded from precache: 60 files / 1122348 B = all `.woff` (608684 B) + `.ttf` (513664 B) —
these remain in `dist` for on-demand font fallback but are **not** installed offline.

Consequences (byte facts, not timing claims):

1. **Lazy loading does not reduce install download.** SW install fetches all 48 JS chunks
   (2354647 B = 78.6% of distinct precache bytes) including routes the user may never open
   (`katex.min` 258225 B, `MassRadiusPanel` 267551 B, `vendor-recharts` 416880 B).
   Lazy boundaries still save *initial parse/eval* on routes that don't mount them — the
   precache saving is zero. Whether full-offline precache of every chunk is the desired
   trade-off is **Q-N46-PRECACHE** below (N34 owns SW lifecycle; flagged, not decided here).
2. Fonts are 490108 B (16.4% of precache): KaTeX woff2 19 files / 256168 B, sora 8 / 89708 B,
   jetbrains-mono 6 / 87256 B, chakra-petch 6 / 56976 B. `main.tsx:6-25` statically imports
   18 `@fontsource` CSS files (3 families × latin/latin-ext × weights) into the entry CSS,
   so font *CSS* is eager even where font *files* load lazily by use.
3. Precache count 100 matches the roadmap baseline claim (`astrophysics-roadmap.tex:41`
   "Build output has 100 precached files") — verified, still true at `d29f96e`.

## 3. Lazy-route inventory (source grep, `webapp/src`)

33 `lazy()` boundaries total. Classification = whether the component mounts unconditionally
on its parent's first render ("effective" = byte-saving on that route; "split-only" = bytes
still fetched on first render of the parent).

| Site | Boundaries | Lazy targets | Mount condition | Verdict |
|---|---|---|---|---|
| `App.tsx:9-26` | 18 | all pages incl. `LayoutPage`, `NotFoundPage` | per route (`App.tsx:47-66`) | effective per route; `LayoutPage`+`ui` (72544 B) paid by every route |
| `components/layout/Shell.tsx:17-18` | 2 | `MenuSheet` 69125 B, `CommandPalette` 7118 B | conditional (`menuMounted`/`paletteMounted`, `Shell.tsx:87-92,108-112,150-164`) | **effective** — fetched only on open |
| `pages/SystemsPage.tsx:6-7` | 2 | `MassRadiusPanel` 267551 B, `TessLightCurvePanel` 95015 B | **unconditional** (`:130-151`) | split-only on `/systems` |
| `pages/VizPage.tsx:6-13` | 8 | OrbitSimulator, OrbitPanel, HrDiagram, LightCurveAnalyzer, SpectrumExplorer, CosmologyGraph, StudioPanel, StudioCharts | per tab (`VizPage.tsx:74-89`) | **effective** — one panel (+shared recharts once) per tab |
| `pages/LabPage.tsx:9,15` | 2 | `BlackbodyChart`, `LightcurveLab` | per tab (`LabPage.tsx:112-130`) | effective for the panels; but see static-defeat below |
| `pages/OverviewPage.tsx:21` | 1 | `OverviewCharts` 2283 B (+ recharts dep) | **unconditional** (`:157`) | split-only; drags 416880 B recharts onto `/prehled` |

Static imports that defeat a neighbouring lazy boundary (chunk-graph evidence from dist):

- `LabPage.tsx:8` statically imports `MathFormula` → chunk graph shows `LabPage` depends on
  `MathFormula-D6oSVxmY.js` → `katex.min-DoyOXnA3.js` (258225 B). **Every `/lab` visit pulls
  KaTeX even on tabs that render no formula.** Same pattern: `SystemsPage.tsx:4`
  (`MathFormula` for two table headers, `:91-92`) pulls KaTeX onto `/systems`;
  `GwEventsPage`, `LadderPage`, `LearnPage` chunks likewise depend on `MathFormula`.
  `ResearchPage` depends on `katex.min` directly (via `lib/research/markdown.ts:2`, imported
  by Research panels) — legitimate for note rendering, still a per-route 258225 B cost.
- `ResearchPage.tsx:20-27` statically imports all seven research panels
  (NotesTools, Diary, Library, Catalog, Externals, Radar, ObsLog, JournalExport);
  tab-conditional *rendering* does not split the chunk. ResearchPage own chunk is 242920 B.
- Vendor manual chunks (`vite.config.ts:9-16`): `vendor-recharts` also captures any `d3-*`
  dep. Recharts importers (source): `StatTrend.tsx:2`, `OverviewCharts.tsx:7-11`,
  `BlackbodyChart.tsx:3-4`, `LightcurveLab.tsx:5`, `CosmologyGraph.tsx:2`,
  `HrDiagram.tsx:2`, `LightCurveAnalyzer.tsx:2`, `SpectrumExplorer.tsx:2`,
  `StudioCharts.tsx:2` — all inside lazy routes/panels, none in the entry path. Good.
- Entry path static imports: `main.tsx:3-5,29` (framer-motion, App, SW registration),
  `App.tsx:2-7` (store→zustand+sonner, Skeleton, ErrorBoundary, Toaster/sonner,
  InstallPromptProvider). `vendor-data` (8481 B, `@tanstack`/zustand/clsx per
  `vite.config.ts:14`) is tiny; `vendor-motion` is the expensive eager vendor.

## 4. Heavy data payloads (JSON statically imported into JS chunks)

All payloads below are imported as JSON modules — they are **embedded in JS chunks**, not
fetched. "Share" = source JSON bytes / host chunk raw bytes (indicative; JSON→JS encoding
differs slightly).

| Source JSON | raw B | gzip-9 B | Entries | Imported by | Host chunk (raw B) | Share |
|---|---:|---:|---:|---|---:|---:|
| `webapp/src/data/exo-mass-radius.json` | 263809 | 57211 | 6402 planets (`planets` array; `n_total`/`n_plotted` in file) | `MassRadiusPanel.tsx:2` | MassRadiusPanel 267551 | 98.6% |
| `webapp/src/data/paper-catalog.json` | 217691 | 70250 | 281 entries | `lib/research/catalog.ts:1` → `CatalogPanel` | ResearchPage 242920 | 89.6% |
| `webapp/src/data/l98-59-s2.json` | 88528 | 20396 | 3579 series points | `TessLightCurvePanel.tsx:1` | TessLightCurvePanel 95015 | 93.2% |
| `webapp/src/data/trappist1-b-fold.json` | 33941 | 10583 | 1088 epoch-scan offsets | `ObservatoryPage.tsx:3` | ObservatoryPage 51055 | 66.5% |
| `webapp/src/data/gw-events.json` | 8509 | 2454 | 17 events | `GwEventsPage.tsx:2` | GwEventsPage 13707 | 62.1% |
| `webapp/src/data/recent-results.json` | 6928 | 2871 | 12 results | `ObservatoryPage.tsx:4` | (same chunk) | — |
| `webapp/src/data/target-systems.json` | 2154 | 627 | 6 systems | `SystemsPage.tsx:2` | SystemsPage 7479 | 28.8% |

Other embedded data (TS modules, in LearnPage chunk 121154 B): `lib/learn/glossary.ts`
52108 B source (~117 terms), `lib/learn/quizbank.ts` 27009 B, `lib/learn/timeline.ts`
25416 B — all statically imported at `LearnPage.tsx:10-22`; no per-tab split inside Learn.

Key structural fact: the three biggest "code" chunks are really **data chunks in disguise** —
MassRadiusPanel is 98.6% JSON, ResearchPage ~90% JSON. Any chunk budget (§6) must budget
data separately from code, or these routes will always appear to "fail" a code budget.

## 5. Render-cost hot spots (static analysis only — no timings measured)

Ordered by structural cost driver; each item states the code path, not a millisecond figure.

1. **281-card catalog, no windowing** — `CatalogPanel.tsx:19` recomputes `filterCatalog` per
   keystroke (now over the precomputed `SEARCH_INDEX`, `catalog.ts:30-35` — the N18 sketch
   landed, so per-keystroke *folding* cost is gone), then renders **all** shown entries as
   inline JSX cards (`CatalogPanel.tsx:61-102`), each a `NeuCard` = `motion.div`
   (`NeuCard.tsx:75`) with badges/link/button. Unfiltered view mounts 281 `motion.div`
   subtrees + 281 links + 281 buttons. No pagination/virtualization/"show more", no
   `useDeferredValue` (grep: zero occurrences in `webapp/src`). Stable keys
   (`catalog.ts:46-48` area `catalogEntryKey`) limit remounts to reconciliation. (N18 report
   §"Performance shape" reaches the same shape verdict; updated here for the landed index.)
2. **MassRadiusPanel recomputes on every render, unmemoized tail** — module-level
   6402-row `map` at import (`MassRadiusPanel.tsx:4-9`); main derivation memoized (`:37-53`,
   decimation `step` caps plotted points at ~1200, `:45`), but `transit` filter + two
   `median()` sorts (`:64-66`, sorts copies via `median` `:24-29`) and the
   `[...planets].sort(...)` table derivation (`:129`) run **per render** — and the component
   re-renders when the `<details open>` state toggles (`:35,120`). SVG renders ≤~1200
   `<circle>` nodes (`:98-104`).
3. **TessLightCurvePanel has no memoization at all** — no React import; `series.points.map`
   (3579 points, measured) + segment segmentation loop + full SVG path string built per
   render (`TessLightCurvePanel.tsx:15,28-36`); table alternative renders every 10th bin
   (`:177`). Any parent re-render (SystemsPage has no state, but Suspense/remount churn
   applies) redoes all of it.
4. **ObservatoryPage epoch-scan O(n·k) `indexOf` inside `map`** — derivation is memoized
   (`ObservatoryPage.tsx:41`) but inside it, `offsets.indexOf(p.x)` is called per selected
   point (`:63`) and per table row (`:77`) over 1088 offsets; decimation by `step` bounds
   the selected set. Static shape only.
5. **Recharts `ResponsiveContainer` ×7 components** — every chart re-measures and re-renders
   its SVG subtree on resize and on data identity change. Data derivations are mostly
   `useMemo`-guarded (`BlackbodyChart.tsx:11`, `LightCurveAnalyzer.tsx:9-13` synth 300-pt
   curve + dip detect + fit per slider change, `SpectrumExplorer.tsx:9-10`,
   `HrDiagram.tsx:8`), but slider `onChange` feeds state directly — grep confirms **no
   `useDeferredValue`/`startTransition` anywhere in `webapp/src`**, so each input event
   synchronously recomputes synth data and reconciles the Recharts tree.
6. **Perpetual canvas/SVG animation loops** — `Starfield` (mounted by Shell,
   `Shell.tsx:146`) runs a continuous `requestAnimationFrame` redraw loop
   (`Starfield.tsx:97-139`; ≤90 stars desktop cap `:33-44`/`makeStars`, ≤40 on coarse/mobile
   pointers; static single frame only under `prefers-reduced-motion` `:83-93`) behind
   **every** route. `OrbitSimulator` likewise rAF-loops (`OrbitSimulator.tsx:50,77,125`)
   while its tab is mounted. These are designed-in continuous costs; flagged as static
   facts for the coordinator's runtime pass, not measured here.
7. **Route transition remount** — `Shell.tsx:156` wraps `<Outlet/>` in
   `motion.div key={pathname}`: every navigation mounts a fresh motion subtree and runs the
   `fadeUp` variant. Combined with item 2/3 panels, first-render work on `/systems` is the
   largest single-route render in the app (chunk evidence §1).
8. **LearnPage list renders** — glossary/quiz/timeline tabs render filtered arrays with
   `useMemo` derivations (`LearnPage.tsx:84-85,229,279-282,358-359,399`); unfiltered
   glossary view mounts ~117 term cards. Smaller than the 281-card catalog; same
   no-windowing shape. `buildQueue` sorts due cards per topic change (`:42-53`).

What is already disciplined (so budgets don't regress it): page-level `lazy()` everywhere
(`App.tsx:9-26`); heavy vendors never in entry preload; JSON decimation in place for the
6402-planet plot (`MassRadiusPanel.tsx:45-49`) and 1088-point scan
(`ObservatoryPage.tsx:57-59`); memoized chart data in most Recharts panels; `memo()` on
`CatalogPanelInner`, `OverviewCharts`, several viz panels; KaTeX/MathFormula isolated in a
1133 B wrapper chunk (`MathFormula` itself) so the 258225 B engine is a separate fetch.

## 6. Proposed budgets per chunk class (PROPOSAL — coordinator/user decides, Q-N46-BUDGET)

Budgets are **ceilings at the stated measurement method** (raw + gzip-9 per file, dist
snapshot). "Baseline" = §1 table. A budget is not a target to grow to; exceeding it requires
Coordinator acknowledgement in the change description, not silence.

| Class | Baseline (raw / gzip-9 B) | Proposed budget (raw / gzip-9 B) | Status at baseline |
|---|---|---|---|
| Entry + preload JS (entry, runtime, vendor-data, vendor-react, vendor-motion) | 419862 / 133665 | ≤ 430000 / ≤ 140000 | pass |
| Entry CSS (`index-*.css`) | 89333 / 16761 | ≤ 95000 / ≤ 18000 | pass |
| `vendor-react` | 221416 / 70007 | ≤ 230000 / ≤ 75000 | pass |
| `vendor-motion` | 125479 / 40436 | ≤ 130000 / ≤ 42000 | pass (growth = re-audit `ui` barrel motion use) |
| `vendor-recharts` (+d3) | 416880 / 115326 | ≤ 430000 / ≤ 120000, **never in entry preload** | pass |
| `katex.min` (+ its CSS 29797/7899) | 258225 / 75873 | ≤ 265000 / ≤ 79000, **never in entry preload; route-gated** | pass on preload; route-gating partial (Lab/Systems pull it via static `MathFormula` — §3) |
| Page chunks, code-only routes (own chunk) | largest ≤ 71560 (LabPage) | ≤ 80000 / ≤ 25000 each | pass |
| Page chunks, data routes (`ResearchPage`, `LearnPage`) | 242920 / 83286; 121154 / 46319 | ≤ 250000 / ≤ 86000; data embedded must be itemised separately per §4 in the change report | pass as-is; **any new embedded JSON > 20000 B in a page chunk requires the §4 table row** |
| Nested viz/lab panels (own chunk, excl. shared deps) | largest data panel 267551 (MassRadiusPanel — 98.6% JSON) | code panels ≤ 30000 / ≤ 12000; data panels ≤ 280000 / ≤ 65000 **with JSON share stated** | pass with data caveat |
| Shell overlays (`MenuSheet`, `CommandPalette`) | 69125 / 21455; 7118 / 2835 | ≤ 72000 / ≤ 22000; ≤ 8000 / ≤ 3200; **must stay mount-gated** | pass |
| Shared `ui` chunk | 59241 / 20161 | ≤ 62000 / ≤ 21000 | pass |
| First-screen `/` total JS (initial+Layout+ui+Observatory) | 543461 / 175531 | ≤ 560000 / ≤ 185000 | pass |
| Any single route first-screen JS closure | worst: `/systems` 1121809 / 321034 | warn ≥ 900000 / ≥ 260000; hard stop ≥ 1200000 / ≥ 340000 pending Q-N46-PRECACHE/route decision | `/systems`, `/research` (1026396/326904), `/prehled` (979822/296585) sit in the warn band — **being in the band is baseline truth, not a failure of this node** |
| SW precache | 100 entries / 2998605 B (2996438 distinct) | ≤ 100 entries and ≤ 3050000 B until Q-N46-PRECACHE decides scope; report JS/fonts split every build | pass (no growth) |
| Font files in precache (woff2) | 490108 B | ≤ 500000 B; KaTeX woff2 subset decision belongs to Q-N46-FONTS | pass |

Rationale for the warn band: the three fattest first-screens are fat because of **embedded
data + two heavy vendors**, not page code. Shrinking them means product decisions (fetch
JSON on demand instead of embedding; defer MassRadius/Tess panels below fold; drop KaTeX
from Systems/Lab static paths) — all flagged below, none decided by this node.

## 7. Measurement protocol for before/after (coordinator executes; this node ran none of it)

### 7.1 Byte-count protocol (mandatory, deterministic, same conditions)

1. Record `git rev-parse HEAD`, `date -Iseconds`, `node --version`, `npm --version`.
   Confirm the tree state the build represents (`git status --porcelain` for `webapp/src`).
   **Stop rule (roadmap:209): if dist cannot be tied to a clean HEAD, there is no baseline —
   stop and say so; do not compare against a stale dist.**
2. Build once, captured untruncated: `nice -n19 npm run build` in `webapp/`
   (`tsc -b && vite build && node scripts/generate-sw-precache.mjs`, `package.json:8`).
   Keep the full log; explicitly grep it for `INEFFECTIVE_DYNAMIC_IMPORT` and chunk-size
   warnings and quote the result either way.
3. Chunk table: for every `dist/assets/*.js` and `*.css`, record raw size and
   `gzip -9 -c <file> | wc -c`, sorted descending. Totals per class in §6. (This report's
   table is the baseline instance of exactly this step, 2026-12-09T01:20:54+01:00.)
4. Precache audit: parse `const SHELL = [...]` out of `dist/sw.js`; count entries; sum raw
   bytes per extension (count `/` as one fetch of `index.html`, and also report the
   distinct-file total); list files in `dist` **excluded** from precache with bytes
   (generator rule `generate-sw-precache.mjs:11`). Verify every SHELL entry exists on disk.
5. Initial-load audit: extract `src`/`href` asset refs from `dist/index.html`; sum raw+gzip
   of that set; assert `vendor-recharts` and `katex.min` are absent from it.
6. Route-closure audit: parse `./*.js` imports inside each dist chunk; compute transitive
   closure per page chunk + initial set; add unconditional nested lazy panels by source
   inspection (the `/systems`, `/prehled` corrections in §1). Report per §1 table format.
7. Diff discipline: before/after tables side-by-side per chunk **name stem** (hashes change
   between builds — compare by stem, never by filename). Any chunk appearing/disappearing
   is reported as such. No truncation of low-end rows in the archived report.

### 7.2 Runtime protocol (only when a browser is available; roadmap verifier "browser perf when available")

Per-file isolated Playwright runs (shared-browser launch is known-unavailable in the agent
session — roadmap:47; coordinator's own browser is the fallback). Cold profile, SW disabled
for byte-attribution runs and enabled for a second labelled set. Scenarios, each ≥5 runs,
report **median + all raw values**, same device/viewport/throttling for before and after:

| # | Scenario | Byte gate from §1 | Static cost driver (§5) |
|---|---|---|---|
| R1 | Cold load `/` | 543461 raw JS | Starfield loop start |
| R2 | Navigate `/systems` | 1121809 raw JS | Tess+MassRadius mounts, 3579-pt path, ≤1200 SVG circles |
| R3 | `/research` → type query in catalog, then clear | 1026396 raw JS | 281-card reconcile per keystroke |
| R4 | `/lab` → `spektrum` tab, move blackbody slider | LabPage + Blackbody lazy | Recharts recompute per input event |
| R5 | `/viz` → `hr` tab | VizPage + HrDiagram + recharts | ScatterChart first mount |
| R6 | Open CommandPalette (Cmd-K), open MenuSheet | 7118 B; 69125 B on demand | mount-gated lazy proof |

Acceptance wording for any future "improvement" claim: name the scenario, the before/after
byte counts (§7.1, same method), and the median runtime delta with raw runs attached.
**A claim without those three pieces is not a claim** (roadmap:209 "no invented speedup").

## 8. Open questions flagged (never decided here)

- **Q-N46-BUDGET** — Are the §6 ceilings (esp. the ≥900000 B route warn band) accepted as
  the standing budget, tightened, or replaced? Owner: coordinator/user.
- **Q-N46-PRECACHE** — Should SW precache continue to install **all** 48 JS chunks
  (2998605 B / 100 entries) for full offline, or shrink to a shell-critical set and let
  other routes runtime-cache on first visit? Directly trades offline completeness (N34)
  against install size. Owner: coordinator (with N34).
- **Q-N46-DATA** — Should the three embedded JSON payloads (`exo-mass-radius` 263809 B,
  `paper-catalog` 217691 B, `l98-59-s2` 88528 B) move from static import to fetched
  `public/` JSON (smaller JS chunks, cacheable/precache-optional, but async states and
  offline semantics change)? Owner: coordinator.
- **Q-N46-KATEX-STATIC** — May `MathFormula` be `lazy()`-gated in `SystemsPage`/`LabPage`
  so KaTeX (258225 B) is not pulled by routes/tabs that render no math? Affects header
  rendering states. Owner: coordinator.
- **Q-N46-FONTS** — Precache currently installs all 39 woff2 (490108 B) incl. 19 KaTeX
  faces (256168 B) most routes never render. Subset or accept-first-use runtime caching?
  Owner: coordinator (with N30/N31 font decisions).
- **Q-VERCEL** (existing, roadmap:47) — Production URL/base path affects precache absolute
  `/assets/…` SHELL entries (`generate-sw-precache.mjs:15-19`, `vite.config.ts:20` base `/`).
  Any future deployment-path change must re-run §7.1 step 4. Not decided here.
- Dependency note: **N34** (SW cache safety) output was not present in
  `.ua/swarm-2026-12-07/agents/` at measurement time (directory listing ends at N39/N44);
  §2 therefore audits the generator+runtime code as-is. **N43** (data pipeline) similarly
  pending; §4 payload provenance (sha256/source fields inside the JSON files) is reported,
  not re-verified — that is N43's verifier.

## 9. Terminal state

**Complete** as a measurement plan + byte baseline (this report). Runtime verification is
**not executed** by this node (no build, no browser, per node constraints) — it is specified
in §7.2 for the coordinator. Next node to consume: coordinator applies §7.1 at the next
build and diffs against §1/§2; any post-change claim must carry §7.2's three pieces.
No source files were modified by N46; only this report was written.
