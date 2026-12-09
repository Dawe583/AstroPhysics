# N14 — Mass–radius provenance audit (read-only, with patch sketch)

- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD at audit `fe554ab` (per `wt list` / `git rev-parse`).
  Untracked `.ua/.../agents/N30/` pre-existed and was not touched.
- Contract: `papers/astrophysics-roadmap.tex:112-113` (N14 node: *Correct provenance and Transit-only
  statistics*; inputs `exo-mass-radius; mass-radius panel; catalog sources`; outputs *field provenance;
  Transit-only stats; uncertainty display; corrections*; acceptance *no conflation of mass source;
  contested values marked; statistics reproducible*; verifier *Vitest; numeric check; UI render*; stop
  *if unit or selection convention ambiguous*). Dependency N12 at `roadmap.tex:106-107`.
- Prior input: N26 report §3.9 (`agents/N26/report.md:199-214`, findings `:270-271`, patch item `:351-352`).
- Accepted constraint (coordinator, not decided here): **BU5 variant A — `exo-mass-radius.json` structure
  unchanged.** No JSON structure change is proposed anywhere below. N01 records the same accepted fact
  (`agents/N01/report.md:17,261`).
- Method: static reads + deterministic recomputation from the committed JSON (`nice -n19 python3`, counts /
  medians / ordering only). No browser, no server, no TAP re-query, no install, no gates, no commit.
  Rendered/UI claims are marked UNVERIFIED.

---

## 1. Data flow end-to-end (evidence)

```
webapp/src/pages/SystemsPage.tsx:6    lazy(() => import("@/components/viz/MassRadiusPanel"))
webapp/src/pages/SystemsPage.tsx:149-151  <Suspense fallback={…}><MassRadiusPanel/></Suspense>
webapp/src/components/viz/MassRadiusPanel.tsx:2  import data from "@/data/exo-mass-radius.json"   (static, bundled in lazy chunk; no fetch / no runtime TAP query)
webapp/src/components/viz/MassRadiusPanel.tsx:4-9  tuples mapped positionally: [0]=name [1]=mass [2]=radius [3]=method
```

- Chart points: `:45-49` — `step = ceil(6402/1200) = 6`; in-range filter (`0.3 ≤ R ≤ 30`, `0.01 ≤ M ≤ 10000`);
  every 6th in source order ⇒ **1067 drawn** (recomputed). Legend counts are built from this *sampled* set
  (`:50-52`), not from the full in-range set.
- Transit statistics: `:64-68,73-78` — median over **all** `method === "Transit"` rows in the full array
  (4776), printed in the caption with units.
- Text alternative: `:120-140` — every 500th row in source order ⇒ **13 rows** (recomputed).
- Source line: `:141` prints `data.sha256` labelled "SHA-256 zdroje" (of the source).

## 2. Backing JSON provenance fields (measured)

File `webapp/src/data/exo-mass-radius.json`, 263809 bytes, file SHA-256
`07b9cd33eba7c306d8048bf0320c482d198a5c20a68ead5d845e23506e8ac9e9` (≠ the internal field, see F7).

| Field | Value / shape | Provenance quality |
|---|---|---|
| `source` | `"NASA Exoplanet Archive TAP pscomppars (sync query 2026-12-08)"` | Free-text string; date embedded in prose, no separate query date / TAP endpoint / ADQL text. |
| `sha256` | `32641131…` (64 hex) | Which bytes were hashed is **not documented in-repo** (F7). |
| `n_total` | 6476 | Matches roadmap claim (`roadmap.tex:40`). |
| `n_plotted` | 6402 | Equals `len(planets)` (recomputed). |
| `planets` | 6402 × `[string, number, number, string]`, no nulls, no non-numerics, no non-positive M/R (recomputed) | **No column names, no units, no uncertainty fields, no contested flag, no per-row provenance.** Units exist only as asserted by the UI mapping (§3, F3). |

- **No exporter exists in-repo.** `grep exo-mass-radius|pscomppars` over `webapp/scripts/` (which contains
  only `export-tess-slice.py` + check scripts) finds nothing; repo-wide the only consumer is
  `MassRadiusPanel.tsx:2`. Regeneration commit `e4453e6` (6476/6402) touched the JSON + unrelated files,
  no script. TAP column mapping (e.g. which pscomppars columns became tuple slots 1/2, any conversions) is
  therefore **unverifiable from the repo** — N12's contract (`roadmap.tex:107`: column list, snapshot
  metadata, totals, checksum, update instructions, drift report) has no `agents/N12/` report in this
  worktree (directory absent, verified by `ls`). → **Q-PROV-COLUMNS** (§7).
- Snapshot history: `c3a5b7c` source string was a local path
  (`exoplanets/data/transits/exoplanets_pscomp.ecsv`, 6375/6301); `e4453e6` replaced it with the TAP sync
  string above. Both snapshots are mass-ascending (F1).

## 3. Findings

### F1 — Caption says "sorted by mass"; code does not sort. Caption is true *de facto*, not by construction (main N14 correction to N26)

- Caption: `MassRadiusPanel.tsx:124` — *"Každý 500. záznam seřazený podle hmotnosti; plná data v aplikaci"*.
- Code: `MassRadiusPanel.tsx:129` — `planets.filter((_, i) => i % 500 === 0)` — source order, no sort.
- **Correction to N26 §3.9#1** ("factual caption bug", `N26/report.md:208-210`): for the *current* artifact
  the statement is accidentally true. Recomputed: `planets` is mass-ascending for all 6402 rows
  (`all(m[i] ≤ m[i+1]) == True`), and it was also true in both historical snapshots (`c3a5b7c`, `e4453e6^`).
  Hence every-500th in source order == every-500th sorted by mass today (identical 13 rows, masses
  0.02 → 1887.9, monotonic — recomputed), and the table currently shows a mass-spread sample.
- The defect is real but latent: the caption's truth depends on an **undocumented exporter ordering**.
  No exporter, no schema check, and no code enforces it. A regeneration under N12 with any other TAP
  `ORDER BY` (or none) silently falsifies the caption and changes which planets the text alternative
  shows, with no failing check. Truth-by-construction requires either sorting in the component or
  dropping the claim (§4).

### F2 — English heading in Czech UI

- `MassRadiusPanel.tsx:72` `<h2>Mass–radius diagram</h2>` — the only English heading; surrounding UI is
  Czech (`:73-78`, `:105-106`, `:121`, `:126`). The same English phrase prefixes the Czech aria-label
  at `:83`. N26 flagged this as Q-COPY territory (`N26/report.md:211,373-374`).
- Companion breakage if changed: `webapp/e2e/10-systems.spec.ts:31` asserts
  `getByRole("heading", { name: "Mass–radius diagram" })` exactly — heading change and this selector must
  land together (included in `patch.diff`). Exact Czech wording is **not decided here** → **Q-COPY-HEADING**.

### F3 — Units: present in UI, absent in data

- UI is consistent: axis titles `poloměr R [R⊕] (log)` / `hmotnost M [M⊕] (log)` (`:105-106`), table headers
  `M [M⊕]` / `R [R⊕]` (`:126`), median printout with units (`:77`), aria-label spells units in words (`:83`).
  Value ranges are Earth-unit-plausible (M 0.02–12651.5, R 0.3098–87.2, recomputed).
- The JSON carries **no unit or column metadata**; Earth units are asserted solely by the positional UI
  mapping (`:4-9`). If an exporter ever emitted Jupiter units or swapped slots, nothing in-repo would
  catch it. Roadmap stop rule (*stop if unit … ambiguous*, `:113`): units are unambiguous in the UI and
  plausible in ranges, but their source-column basis is undocumented → tied to **Q-PROV-COLUMNS**.

### F4 — Method column semantics: discovery method, correctly hedged for radius origin

- Values are pscomppars discovery-method strings in English verbatim: Transit 4776, Radial Velocity 1169,
  Microlensing 296, Imaging 95, Transit Timing Variations 28, Eclipse Timing Variations 15, Astrometry 8,
  Pulsar Timing 6, Orbital Brightness Modulation 6, Pulsation Timing Variations 2, Disk Kinematics 1
  (recomputed; 11 distinct).
- The panel is mostly honest about what this means: aria-label says *"obarveno podle metody objevu"*
  (`:83`); caption states radius is directly transit-measured only for Transit rows and *"původ jejich
  poloměru soubor nerozlišuje"* for the rest (`:75`); non-Transit markers are open circles (`:101-103`),
  legend chips mirror filled-vs-open shape (`:115`). No conflation of discovery method with radius
  measurement method in the caption — this satisfies the F14/F15 intent of `8f10be6`.
- Residual ambiguity: table header is bare *"Metoda"* (`:126`) and legend chips are bare method names
  (`:116`); only the aria-label says "discovery". Whether the visible header should say *"Metoda objevu"*
  is a copy decision → **Q-COPY-METHOD**.

### F5 — Unknown vs absent: clean in JSON, implicit upstream

- JSON: zero nulls / non-numerics / non-positive values; no `null`, `NaN`, or `"unknown"` method rows
  (recomputed over all 6402×4 cells).
- Absent upstream: `n_total − n_plotted = 74` source planets are excluded with no per-planet reason in the
  artifact; distinguishable neither as "unknown mass" vs "unknown radius" vs other exclusion. N12's
  acceptance (*unknown vs absent distinguished*, `roadmap.tex:107`) is not met by the artifact and cannot
  be met without an exporter/JSON change (excluded by BU5-A) → **Q-PROV-EXCLUDED**.
- In-component: out-of-axis-range rows are excluded from the chart by `:46` and disclosed in the caption
  (`:76`, "5 mimo rozsah" — recomputed: 4 Imaging with R > 30 + `Kepler-80 f`, M = 12651.5 > 10000).
  Latent only: the table (`:132-133`) and medians (`:65-66`) would render/carry a hypothetical null as
  `0` / corrupt a median, since the cast at `:4` assumes numbers. Not triggered by current data.

### F6 — Transit-only statistics: reproducible; scope wording incomplete

- Recomputed independently (Python `statistics.median` over Transit rows): R = 2.45, M = 6.99 — exactly the
  cs-CZ strings the caption prints (`:77`, `cs()` at `:31-32`). Transit share 4776/6402 = 74.6% → caption
  `75 %` (`:67`), non-Transit 1626 (`:68`). Median definition (incl. even-count averaging) was fixed in
  `8f10be6` and is stated in the caption (`:77`). Statistics are reproducible. ✓
- Scope gap: medians include **all 4776** Transit rows, including the 1 Transit row outside the plotted
  axis range (`Kepler-80 f`). Caption says only *"jen pro tranzitní"* (`:77`) without stating the
  all-vs-in-range scope. Numeric impact today is nil (recomputed medians identical with/without the
  out-of-range row: 2.45 / 6.99 either way), so this is a wording/selection-convention flag, not a number
  error → **Q-STAT-SCOPE**. Roadmap stop rule (*selection convention ambiguous*) is noted, not triggered
  numerically.

### F7 — Two different SHA-256 values; displayed one is not verifiable in-repo

- UI prints internal `data.sha256 = 32641131…` as *"SHA-256 zdroje"* (`:141`). The JSON file's own SHA-256
  is `07b9cd33…` (recomputed; also recorded in `N01/report.md:159`). These differ by design if the field
  hashes the TAP response rather than the emitted file — but with no exporter in-repo, which bytes were
  hashed cannot be checked. Label says "zdroje" (source), so no UI falsehood is provable here.
  → **Q-SHA** (N12 owns the regeneration contract).

### F8 — Uncertainty display and contested marking: absent from data (cannot fix under BU5-A)

- Roadmap N14 expects *uncertainty display* and *contested values marked* (`roadmap.tex:113`). The JSON
  tuples have no error columns and no contested flag; the panel therefore shows bare point values
  (`:132-133`, 3-decimal cs-CZ) with no ± and no contested marker. Adding either requires a JSON structure
  change, which BU5 variant A forbids. → **Q-UNC**, **Q-CONT** (§7). A UI-only disclosure sentence
  ("soubor bez nejistot / bez označení sporných hodnot") is possible without touching the JSON but is a
  copy decision, not proposed as settled text.

### F9 — Legend truncation (carried from N26, severity unchanged)

- Legend shows top-6 methods by *sampled* count (`:110-112`); 10 methods are actually plotted, 11 exist in
  data. `Pulsation Timing Variations` (2 rows) is plotted-or-not depending on sampling and never legended;
  `METHOD_TONE` names only 4 methods (`:11-16`), the rest fall back to muted (`:18`). Points for
  unlegended methods are drawn open/muted (`:102`). N26 §3.9#3 already flagged this; nothing changed
  since. Fixing it (show all / note "+N dalších metod") is beyond the minimal N14 patch → **Q-LEGEND**.

### F10 — Stale e2e expectations (pre-existing, found while checking F2)

- `webapp/e2e/10-systems.spec.ts:29-36` expects caption *"Zobrazeno 1050"* and chip *"Transit: 792"*.
  Recomputed from the current artifact + component logic: **1067 drawn, Transit: 778** (step 6 over 6397
  in-range rows). The median strings it asserts (`2,45`, `6,99`) still match (F6). The drawn-count
  expectations evidently predate the `e4453e6` regeneration (6301 → 6402 rows). Not run here (no-gates
  rule); flagged for the coordinator's render pass → **Q-E2E-STALE**. The heading-selector hunk *is*
  included in `patch.diff` because F2's fix cannot land without it.

---

## 4. Recommendation: sort before sampling (not caption rewrite)

| | A. Sort before sampling (recommended) | B. Fix caption to source order |
|---|---|---|
| Change | `[...planets].sort((a,b)=>a.mass-b.mass).filter(i%500===0)` at `:129` (copy-sort, non-mutating) | caption text only, e.g. *"Každý 500. záznam v pořadí zdroje"* |
| Caption truth | True **by construction**, independent of exporter/TAP ordering | True regardless of ordering |
| Sample quality | 13 rows evenly spread by mass rank (current rows preserved exactly — verified) | Sample becomes whatever order the next snapshot happens to use; could cluster |
| Regression on current snapshot | **None** — output rows identical today (F1 recomputation) | Table rows unchanged today, but caption loses the mass-spread information |
| Cost | One expression; O(n log n) over 6402 rows, once per render of the details table | One string |

**Recommend A.** Rationale: the caption's mass-ordering is the *informative* promise for a text
alternative (readers get low→high mass coverage); A keeps that promise permanently for the cost of one
non-mutating sort in the view layer, with zero visible change on the current snapshot and no JSON change
(BU5-A safe). B is smaller in diff terms but surrenders the sample guarantee to an undocumented exporter
ordering — the exact latent failure in F1. A also matches N26's chart-frame sketch advice that captions
state sampling honestly (`N26/report.md:303`): after A, the existing caption *is* honest.

Not proposed: sorting the module-level `planets` array once and reusing it for chart sampling too —
chart sampling (`:47-49`) makes no ordering claim, and touching it would change drawn points/legend
counts for no stated reason (minimal-change discipline).

## 5. Minimal patch sketch

Full unified diff in `patch.diff` (same directory as this report; **not applied**). Summary:

1. `MassRadiusPanel.tsx:129` — sort a copy by mass before the every-500th filter (F1, option A above).
   Caption at `:124` unchanged.
2. `MassRadiusPanel.tsx:72` — Czech heading (candidate wording *"Diagram hmotnost–poloměr"*,
   derived from the existing aria phrasing at `:83`; final wording **Q-COPY-HEADING**, not decided here).
3. `MassRadiusPanel.tsx:83` — same Czech prefix in the aria-label for consistency with (2).
4. `webapp/e2e/10-systems.spec.ts:31` — heading selector updated to the new name (mechanical companion
   of 2; must land together). The stale numbers at `:32,35` are **not** in the diff — see Q-E2E-STALE.

No change to `exo-mass-radius.json` (BU5-A), no change to chart sampling, medians, legend, or tones.

### Verification the coordinator should run after applying (not run here)

- Numeric check (deterministic, can reuse this node's recomputation): every-500th sorted rows unchanged
  vs current list in F1 (13 rows, first `PSR B1257+12 b` 0.02 R⊕, last `HD 132406 b` 1887.90…).
- `webapp/e2e/10-systems.spec.ts` per-file Playwright run (heading + caption assertions; update stale
  counts per Q-E2E-STALE from a fresh render, not from this report's arithmetic alone).
- Vitest/build/lint per repo gates — owned by coordinator, out of scope for this read-only node.

## 6. Requirement-by-requirement verdict vs roadmap N14 (`roadmap.tex:113`)

| Acceptance | State | Evidence |
|---|---|---|
| No conflation of mass source | ⚠ partial | Discovery-vs-measurement hedging in caption/aria is correct (F4); source columns undocumented (F3/Q-PROV-COLUMNS) |
| Contested values marked | ✗ absent | No contested flag in JSON or UI (F8/Q-CONT); no data to mark under BU5-A |
| Statistics reproducible | ✓ | Medians recomputed exactly (F6); scope wording gap is numeric-nil (Q-STAT-SCOPE) |
| Field provenance (output) | ⚠ partial | `source`/`sha256`/`n_*` present; column list, units-in-data, exclusion reasons, exporter all missing (F3, F5, F7) |
| Uncertainty display (output) | ✗ absent | No error fields in JSON; blocked by BU5-A (F8/Q-UNC) |
| Corrections (output) | this report + `patch.diff` sketch | F1 sort, F2 heading; nothing applied |

## 7. Q-* flags (flagged, never decided)

- **Q-COPY-HEADING** — exact Czech heading wording (candidate in patch) + whether aria-label prefix
  (`:83`) changes with it. Copy pass owns this (N26 §6 likewise).
- **Q-COPY-METHOD** — table header *"Metoda"* (`:126`) vs *"Metoda objevu"*; legend chip wording.
- **Q-PROV-COLUMNS** — TAP column list + unit basis + exporter contract. Owned by N12 (`roadmap.tex:107`);
  no N12 report exists in this worktree. Blocks closing field provenance; does not block the §5 patch.
- **Q-PROV-EXCLUDED** — the 74 `n_total − n_plotted` rows: reason per row / unknown-vs-absent split.
  Needs exporter or JSON metadata; BU5-A forbids the latter, so this is an N12/exporter question.
- **Q-UNC** — uncertainty display impossible from current JSON under BU5-A. Options (accept absence +
  disclosure sentence, or revisit BU5) are the coordinator's; this node proposes neither as decided.
- **Q-CONT** — contested marking likewise absent and blocked by BU5-A.
- **Q-STAT-SCOPE** — caption scope wording: all-Transit (4776) vs in-axis-range Transit (4775) medians.
  Numeric-nil today; wording decision only.
- **Q-SHA** — what the internal `sha256` field hashes; needs exporter (N12). UI label "SHA-256 zdroje"
  is not provably false.
- **Q-LEGEND** — top-6 legend truncation (`:112`) + 4-entry tone map (`:11-16`) vs 11 methods (F9, ex-N26).
- **Q-E2E-STALE** — `10-systems.spec.ts:32,35` drawn-count expectations (1050/792) predate `e4453e6`;
  recomputed current values are 1067/778. Coordinator to confirm by render before updating.

## 8. Limits of this node

- No rendered verification (heading legibility, details-table interaction, chart appearance): UNVERIFIED,
  consistent with the no-server/no-browser rule for this node. All numeric claims above were recomputed
  from the committed artifact with `nice -n19 python3` and cross-checked against component logic lines.
- No TAP re-query performed: snapshot drift (N12's core question) is neither confirmed nor refuted here;
  totals/checksum only against the committed file and roadmap `:40`.
- Stop condition per roadmap: units/selection are not numerically ambiguous today (F3, F6), so the node
  completes as an audit; full N14 *acceptance* cannot be declared while Q-UNC/Q-CONT/Q-PROV-* remain open
  under BU5-A — that declaration is the coordinator's, not this node's.
