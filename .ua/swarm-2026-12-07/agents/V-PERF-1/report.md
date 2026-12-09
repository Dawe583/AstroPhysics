# V-PERF-1 — ResearchPage tab panels → React.lazy (patch + byte baseline)

Worktree: `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad` (branch `pwa-ipad`).
Node type: performance node with measurement. **No build, lint, test or server was run**
(coordinator owns builds). Everything below is read-only static analysis of source + the
existing `webapp/dist` artifact, plus the patch this node wrote.

Deliverable: `.ua/swarm-2026-12-07/agents/V-PERF-1/patch.diff`
(sha256 `b8bf9d67a20586f2e111a420ffa3574381bfe68266f9f3e6772a2a2a08438fb8`,
1 file changed, +51/−17, `git apply --check` clean at HEAD `1499465`).

## 0. Verdict in one paragraph

`ResearchPage.tsx` statically imports all eight tab panels, so they are all inside the
242876 B / 83265 B gzip-9 `ResearchPage-*.js` chunk (verified: every panel's UI strings and
the paper-catalog JSON are present in that chunk, and it has **zero** dynamic imports).
The patch turns each panel into a per-tab `React.lazy` boundary wrapped in `Suspense` with
the existing `Skeleton` loading pattern (a11y label per panel), keeping all types via
inference. **PROJECTED** (not measured — no build here): the paper catalog JSON
(217634 B source / 70231 B gzip-9 standalone) and the seven non-default panels leave the
entry chunk; the exact after-chunk sizes must be produced by the coordinator's build.
No speedup is claimed anywhere in this report.

## 1. Measurement provenance (read before quoting numbers)

- **No build was run by this node.** All chunk numbers come from the existing
  `webapp/dist` tree, read-only.
- Two coordinator builds landed while this node ran. Snapshot A: `index.html`/`sw.js`
  mtime **2026-12-09T15:54:20+01:00**; snapshot B: **2026-12-09T15:58:28+01:00**.
  §2 uses snapshot B (all 11 closure files re-measured there); A→B deltas are stated
  where they exist. The measurement script for A verified sha256 of every dist JS/CSS +
  `index.html` + `sw.js` before and after the run: **STABLE** (one snapshot, no torn reads).
- HEAD moved during measurement (`c13318c` → `1499465`). The dist is owned by the
  coordinator; **this node cannot prove which commit the dist was built from**. At the
  last `git status` check there were no modified `webapp/src` files (only an untracked
  `webapp/src/store/__tests__/`). Figures are tied to the dist mtime snapshot, not to a
  commit. N46 §7.1 stop rule applies to any before/after comparison the coordinator runs.
- Method: raw = file size; gzip-9 = `len(gzip.compress(data, 9))` (same result as
  `gzip -9 -c <file> | wc -c`); import graph = regex over `from "./*.js"` / side-effect
  `import "./*.js"` specifiers inside each dist chunk; closure = transitive from
  `ResearchPage-*.js`.
- The git tree keeps moving (active coordinator session). Any number here can drift by a
  few bytes between builds; chunk *sizes* for the heavy chunks have been identical across
  the last three builds observed, only hashes change.

## 2. Current dist chunk table — `/research` static closure (exact bytes)

Snapshot B (2026-12-09T15:58:28+01:00), JS only, no CSS/fonts:

| Chunk | raw B | gzip-9 B |
|---|---:|---:|
| ResearchPage-CI4CH6C_.js | 242876 | 83265 |
| katex.min-DoyOXnA3.js | 258225 | 75851 |
| vendor-react-1xrS1myb.js | 221416 | 69982 |
| vendor-motion-DQJPfgyd.js | 125479 | 40410 |
| index-QS3ypBcr.js (entry) | 64902 | 19903 |
| ui-z7ySIpJU.js | 59753 | 20333 |
| format-WB84kCAz.js | 19331 | 5476 |
| cs-CbD2CBVF.js (date-fns locale) | 10479 | 2522 |
| vendor-data-DzCfgEr7.js | 8481 | 3282 |
| surge-CWf1G3eO.js | 3035 | 1461 |
| rolldown-runtime-hePW80VL.js | 716 | 430 |
| **TOTAL closure** | **1014693** | **322915** |

Derived (same snapshot):
- Initial preload JS set from `dist/index.html` (entry + runtime + vendor-data +
  vendor-react + vendor-motion): **420994 raw / 134007 gzip-9**.
- Incremental `/research` cost over that initial set: **593699 raw / 188908 gzip-9**.
- Snapshot A totals were 1014697 / 322916; `ResearchPage` (242876 / 83265) and
  `katex.min` (258225 / 75851) were byte-identical in A and B. Only `ui` (−4 raw, −2 gz)
  and `index` (+1 gz) moved.
- `katex.min` alone is 25.4% of the closure raw bytes; `ResearchPage` is 23.9%.
- The initial CSS (`index-*.css`, 89799 / 16850 at snapshot A) is not part of this JS table.

## 3. Static import-graph evidence

Dist-level (snapshot B, `ResearchPage-CI4CH6C_.js`):
- Static imports: `rolldown-runtime`, `vendor-data`, `vendor-motion`, `format`, `cs`,
  `index` (entry), `katex.min`, `ui`, `surge`. **Dynamic `import()` count: 0.**
- Content probes inside the chunk: paper-catalog DOI `10.1086/148307` **present**,
  author string `Penzias` **present**, and UI strings of every panel present
  (`Deník`, `Knihovna`, `Externí zdroje`, `Research Radar`, `Pozorování`,
  `Export deníku`, `Markdown`, `katex`). The panels are bundled into this chunk, not
  merely referenced.

Source-level (`webapp/src`):
- `pages/ResearchPage.tsx:20-27` statically imported the eight panels
  (NotesTools, DiaryPanel, LibraryPanel, CatalogPanel, ExternalsPanel,
  ResearchRadarPanel, ObsLogPanel, JournalExportPanel).
- Grep over the whole `webapp/src`: **no other file imports any of those panels** — the
  page is the only entry, so a dynamic import there fully removes them from the page's
  static graph (no second eager importer can keep them in).
- `components/research/CatalogPanel.tsx:8-12` imports `@/lib/research/catalog`, and
  `lib/research/catalog.ts:1` imports `@/data/paper-catalog.json` (217634 B / 70231 B
  gzip-9). CatalogPanel is the only importer of `catalog.ts`.
- `components/research/NotesTools.tsx:5` → `MarkdownPreview.tsx:2` →
  `lib/research/markdown.ts:2` (`import { renderToString } from "katex"` + KaTeX CSS), and
  `NotesTools.tsx:7` → `lib/research/noteFile.ts:1` → same `markdown.ts`. This is why
  `ResearchPage` currently statically depends on `katex.min`.

## 4. Patch description (`patch.diff`)

| Tab | Lazy target | Export shape | Suspense fallback |
|---|---|---|---|
| poznamky | NotesTools | default (`memo`) | `<Skeleton className="h-16 w-full" label="Načítání nástrojů poznámek" />` |
| denik | DiaryPanel | default (`memo`) | `<Skeleton className="h-64 w-full" label="Načítání deníku" />` |
| knihovna | LibraryPanel | default (`memo`) | `<Skeleton ... label="Načítání knihovny" />` |
| katalog | CatalogPanel | default (`memo`) | `<Skeleton ... label="Načítání katalogu publikací" />` |
| zdroje | ExternalsPanel | default (`memo`) | `<Skeleton ... label="Načítání externích zdrojů" />` |
| radar | ResearchRadarPanel | default | `<Skeleton ... label="Načítání research radaru" />` |
| pozorovani | ObsLogPanel | default (`memo`) | `<Skeleton ... label="Načítání pozorování" />` |
| export | JournalExportPanel | **named** | `<Skeleton ... label="Načítání exportu deníku" />` |

Details:
- `import { lazy, Suspense, ... }` added; `Skeleton` added to the existing
  `@/components/ui` barrel import (the barrel re-exports it, `components/ui/index.ts:10`).
- Lazy constants sit after the import block, matching `SystemsPage.tsx:6-7`.
- `JournalExportPanel` is a named export (`JournalExportPanel.tsx:43`), so it uses the
  existing `.then((m) => ({ default: m.X }))` pattern already used by
  `LabPage.tsx:15` for `LightcurveLab`.
- Each existing `{tab === "X" && <Panel />}` conditional is preserved inside its
  `tabpanel` wrapper and only wrapped in `Suspense`, so a panel is imported **on first
  activation of its tab**, never for hidden tabs.
- Types: no type annotations were touched. `lazy()` infers each component's Props from
  the module (e.g. `NotesTools` still requires `tagFilter: string` /
  `onTagFilter: (v: string) => void`; `setTagFilter` remains assignable). `Tab`,
  `SortMode`, `Icon`, `Note`, `Resource` are unchanged.
- Pattern matches existing repo usage: `App.tsx:46`, `LabPage.tsx:115,130`,
  `OverviewPage.tsx:156`, `VizPage.tsx:72`, `SystemsPage.tsx:130-151`.

## 5. Projected effect (PROJECTED — no build run; coordinator must measure)

What is structurally provable from the import graph:
- `paper-catalog.json` (217634 B source / 70231 B gzip-9 standalone) has exactly one
  importer (`catalog.ts`), whose only importer is `CatalogPanel`, which becomes a dynamic
  import. It therefore **cannot remain in the ResearchPage entry chunk** under Vite's
  default code splitting. As an indicative share: 217634 B is 89.6% of the current
  242876 B ResearchPage chunk raw size (JSON→JS encoding differs, so this is a share
  estimate, not a byte delta).
- The seven non-default panel modules move behind their tab boundaries. Source bytes
  (indicative, **not** chunk bytes): DiaryPanel 5515, LibraryPanel 8147, CatalogPanel
  4364, ExternalsPanel 3393, ResearchRadarPanel 4048, ObsLogPanel 4786,
  JournalExportPanel 2337 = 32590 B of source, plus catalog.ts 2325 and the JSON above.
- Default-tab modules stay in the first-load graph: NotesTools 3520,
  MarkdownPreview 1404, noteFile 925, markdown.ts 5295 (source B). Consequence:
  **katex.min (258225 / 75851 dist bytes) is PROJECTED to still be fetched on the first
  `/research` load**, because `NotesTools` mounts on the default tab and statically pulls
  `markdown.ts`. The lazy split saves the catalog JSON and the non-default panels, not
  KaTeX (see §7 for the boundary that would change that).
- Exact post-patch chunk sizes/deltas are **unknown** until the coordinator builds; shared
  modules may be hoisted into shared lazy chunks, so per-chunk byte attribution cannot be
  derived statically. Measure with the N46 §7.1 protocol (build once, per-file
  raw/gzip-9, SW precache audit, route closure).

Service-worker precache impact (PROJECTED):
- The SW precache generator includes every dist JS file (`generate-sw-precache.mjs`), so
  the eight new lazy chunks are still precached. Install download is **not** reduced
  (N46 §2 consequence 1 still holds). Entry count is projected to grow from 100 to
  ~108 (+8), and total precache bytes stay roughly flat or grow slightly (chunk
  boilerplate/duplicated shared modules). This collides with N46 §6's proposed
  "≤ 100 entries" budget (a proposal, `Q-N46-BUDGET`) — coordinator decision needed.

## 6. Risk notes

- **Tab-switch latency:** first activation of a tab now waits for the chunk fetch+parse
  (one network RTT when the SW precache is inactive/not yet installed; local-cache fast
  afterwards). The `Skeleton` fallback covers the wait; subsequent switches hit the
  module registry. The default tab pays nothing extra.
- **Suspense fallback a11y:** `Skeleton` renders `role="status"` with a Czech
  `aria-label` (`Skeleton.tsx`), inside the `tabpanel` that carries `aria-labelledby`, so
  the announcement is contextual and the hidden tabs never expose it. Trade-off: each
  first switch may announce a status message; `fallback={null}` would avoid that but give
  no loading feedback. No `aria-busy` is set by Suspense automatically.
- **Chunk-load failure:** a rejected dynamic import propagates to the nearest error
  boundary (route-level in `App.tsx`), same as every existing lazy route. A stale SW
  precache referencing old hashed chunk names is the realistic failure mode (SW
  lifecycle is V-SW-1/N34 territory).
- **Layout shift:** `h-64` fallback vs actual panel height can shift content briefly;
  notes toolbar uses `h-16`.
- **e2e compatibility:** existing specs use auto-waiting locators and assert on the
  `#research-panel-*` wrappers (visible even during Suspense), e.g.
  `e2e/17-a11y-names.spec.ts:101-104`, `e2e/14-paper-catalog.spec.ts`. The catalog spec's
  `getByRole("status").filter({ hasText: /publikací/ })` matches catalog text content;
  the fallback's `aria-label` is not text content, so no strict-mode collision is
  projected. Not executed here.
- **Budget/precache:** see §5; the entry count grows.
- **Types:** `lazy()` preserves props; the only named export is mapped explicitly.

## 7. Other trivial lazy boundaries with evidence (NOT in the patch)

1. `MathFormula` in `LabPage.tsx:8` / `SystemsPage.tsx:4` (also GwEvents, Ladder,
   Learn, OrbitPanel, OrbitSimulator, BlackbodyChart, SpectrumExplorer via
   `MathFormula-*.js`). Dist evidence: `LabPage-*.js → MathFormula-*.js →
   katex.min-DoyOXnA3.js` (258225 B / 75851 B gzip-9). These routes fetch all of KaTeX
   even on tabs/headers that render no formula. This is open question
   `Q-N46-KATEX-STATIC` (loading states of headers change) — not decided here, so not
   patched.
2. `MarkdownPreview` inside `NotesTools.tsx:5` — it is rendered only when
   `showPreview && notes[0]` (`NotesTools.tsx:60-65`) yet statically pulls
   `lib/research/markdown.ts` → KaTeX. A `lazy()` + `<Suspense fallback={null}>` around
   just that preview block would, PROJECTED, remove katex.min from the first `/research`
   load entirely (the notes tab is the default). Excluded from the patch because the
   node scope is ResearchPage tab panels and the preview-toggle fallback is a UX choice.

## 8. Verification performed / not performed

Performed (read-only):
- `git apply --check` of `patch.diff` at HEAD `1499465`: **clean**.
- Dist byte measurement of the full `/research` static closure with a snapshot
  consistency check (sha256 before/after: stable).
- Static import-graph parse of the ResearchPage chunk and grep of all panel importers in
  `webapp/src`.

Not performed (forbidden for this node): build, lint, type check, unit/e2e tests,
server, SW checks. The patch was not applied. No speedup, timing or post-build size claim
is made; §5 items are labelled PROJECTED and require the coordinator's build to become
measurements.

## 9. Terminal state

**Complete** for this node: patch + baseline + projection + risks are written. The next
step belongs to the coordinator: apply `patch.diff`, run `nice -n19 npm run build` in
`webapp/`, then diff the per-chunk raw/gzip-9 table and the SW precache entry count
against §2/§5 using the N46 §7.1 protocol. Only that build can turn the PROJECTED labels
into measured numbers.
