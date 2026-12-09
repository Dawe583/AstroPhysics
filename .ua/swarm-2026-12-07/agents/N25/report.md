# N25 — Accessible tables (static audit only)

- Worktree: `.worktrees/pwa-ipad`, HEAD `cd4e945` (moving during sweep; other nodes' untracked
  `.ua/` dirs untouched). Method: static source audit only. **No browser, no server, no build,
  no gates run, nothing installed, nothing committed.** All reads via `nice -n19` python/grep.
  Every rendered claim (SR announcements, focus scroll behaviour, WebKit card-mode semantics,
  sticky-header rendering) is marked **UNVERIFIED** — code evidence only.
- Contract: `papers/astrophysics-roadmap.tex:145-146` (N25: headers; caption; scope; sorting;
  responsive scroll; numeric alignment; units — acceptance: row/column headers, keyboard scroll,
  uncertainty not lost, no truncated scientific qualifier) and
  `papers/astrophysics-design-system.tex:115-116` (§Tables: caption, header scope, units,
  numeric tabular figures, clear null/unknown, uncertainty, contested/source columns where
  relevant; sorting exposes column/direction; responsive scroll preserves headers/qualifiers;
  card transform must not lose relationships). Responsive clause `:125` (tables scroll inside
  containers; long Czech labels wrap rather than truncate qualifiers). Decisions flagged `Q-*`
  are never decided here; caption wording additionally touches Q-COPY
  (`roadmap.tex:47`) — proposed Czech strings below are drafts for the owner, not decisions.
- No `patch.diff` on purpose: HEAD `cd4e945` is moving under sibling nodes (N29 ARIA owns
  `index.css` focus/scroll patterns, N33 owns responsive) — a hand diff would conflict.
  Severity-ranked patch sketches are in §5 instead.

## 1. Inventory — what was audited

Native `<table>` elements: **9** (grep `<table` in `webapp/src`).

| # | Table | Rows (measured) | Caption | `scope` | Sortable |
|---|---|---|---|---|---|
| T1 | `pages/SystemsPage.tsx:85` exoplanet params | 6 (`data/target-systems.json`) | sr-only `:86` | col+row `:89-98,104` | no |
| T2 | `pages/GwEventsPage.tsx:58` GW events | 17 (`data/gw-events.json`) | `:59` | col+row `:63-77,83` | yes `:68` |
| T3 | `pages/ObservatoryPage.tsx:102` TRAPPIST-1b 3-way | 3 | `:103` | col+row `:105,109,115,121` | no |
| T4 | `pages/ObservatoryPage.tsx:139` epoch-scan samples | 20 (`:75-78` slice) | **none** | col only; td rows `:143` | no |
| T5 | `components/viz/MassRadiusPanel.tsx:123` | 13 of 6402 (every 500th by mass, `:129`) | `:124` | col+row `:126,131` | no |
| T6 | `components/viz/OrbitPanel.tsx:154` orbit samples | ≤12 (`:25` default, filtered `:52`) | `:155` | col+row `:157,161` | no |
| T7 | `components/viz/TessLightCurvePanel.tsx:118` transit depths | 3 (b/c/d; e excluded, `:157-163`) | `:119-122` | col+row `:126-131,137` | no |
| T8 | `components/viz/TessLightCurvePanel.tsx:168` bin values | 358 (`series.points`=3579, every 10th `:177`) | `:169-171` | col only `:174`; rows are `td` `:179-180` | no |
| T9 | `components/surge/SpectralLinesPanel.tsx:26` spectral lines | 19 (`lib/surge/lines.ts:14-32`) | **none** | **none** `:27-28` | no |

**7/9 captions, 7/9 full col+row scope.** The two failures (T4, T9) concentrate in §3.

Pseudo-tables / list-surfaces in task scope (no `<table>`, audited as table analogues):
research paper catalog cards (`components/research/CatalogPanel.tsx:61-102`, ul grid);
glossary cards (`pages/LearnPage.tsx:249-256`); particle-zoo grid (`LearnPage.tsx:288-327`,
generation×type layout that a `<table>` would express directly); planner weeks
(`pages/StudiesPage.tsx:134-238`), task list (`pages/TasksPage.tsx:308-407`), study heatmap
(`components/widgets/StudyHeatmap.tsx:24-66`); recent-results KPI cards
(`pages/ObservatoryPage.tsx:224-240`, not a table — uncertainty field preserved at `:232`,
positive). There is **no native planner `<table>`**; planner findings are analogues (F11).

Shared chrome: every table above except T4 sits in `<div className="ap-table-scroll">`
(10 wrappers incl. the whole-panel one `MassRadiusPanel.tsx:71`); CSS at
`index.css:149,202-229` and `styles/observatory.css:58-60,87`. T4 sits bare inside
`<details>` (`ObservatoryPage.tsx:137-147`).

## 2. What already passes (do not regress)

- **T7 (Tess depths) is the repo's best table**: caption states provenance per column and the
  Δ formula (`TessLightCurvePanel.tsx:120-122`); units in headers (`[ppm]` `:127-129`);
  provenance badges inside headers (`quoted/numeric/derived`); measured value carries its
  uncertainty in-cell (`depth ± err`, `:142`); method/error formula captioned below
  (`:151-155`); row header carries P/dur qualifiers (`:137-139`). Model for T2/T9 fixes.
- **Null ≠ zero where modelled**: Systems `dep=null → "nevydáno"` (`SystemsPage.tsx:29,116`,
  regenerated 3/6 rows null — verified in JSON) with legend (`:126`); GW detail
  `mf/far/pastro == null → "nevydáno"` (`GwEventsPage.tsx:124,142`; JSON nulls: mf 3, far 7,
  pastro 7 of 17 — verified); particle modal `discovered===0 → "nepozorováno"`
  (`LearnPage.tsx:338`). E2E already pins Systems `nevydáno` (`e2e/10-systems.spec.ts:13`).
- **GW sort state is exposed**: `aria-sort` on the header cell (`GwEventsPage.tsx:66`),
  visual ↑/↓ (`:70`), native `<button>` per sortable header (`:68`, keyboard-operable,
  global `:focus-visible` outline `index.css:49-52`). Contested class gets text marker
  "(nejistá)" + explainer (`:97,129-133`), not colour alone.
- **Tabular figures on obs tables**: `.obs-table { font-variant-numeric: tabular-nums }`
  (`observatory.css:87`); cs-CZ `Intl.NumberFormat` in GW/Tess/MassRadius/Orbit panels.
- **`<details>` alternatives are native-keyboard** (T5/T6/T8 summaries) and e2e asserts the
  T8 table opens and states sampling (`e2e/10-systems.spec.ts:57-66`, ≥300 rows ⇒ the 358
  measured). Existence of e2e noted only — **not run** in this audit.
- Global `:focus-visible` exists (`index.css:49-52`); sort/row buttons are ≥44px
  (`observatory.css:76-77`).

## 3. Findings

### S1 — high

**F1 · Keyboard cannot scroll any table container (systemic).**
All 10 `ap-table-scroll` wrappers are plain `<div>`s — grep finds **zero**
`tabIndex={0}`/`role="region"` on them (`index.css:149,202`; uses at `SystemsPage.tsx:84`,
`GwEventsPage.tsx:57`, `ObservatoryPage.tsx:101`, `MassRadiusPanel.tsx:71,122`,
`OrbitPanel.tsx:153`, `TessLightCurvePanel.tsx:117,167`, `SpectralLinesPanel.tsx:25`).
T1/T5/T6/T7/T8/T9 contain no focusable descendants, so a keyboard-only user Tab-ing the page
never lands inside and arrow keys cannot scroll the region — off-screen columns are
unreachable (WCAG 2.1.1 failure mode; rendered confirmation UNVERIFIED). T2 is partially
mitigated because sort/row buttons are tab stops and browsers scroll focused elements into
view (UNVERIFIED), but header cells are reachable only by tabbing every button.
The repo already solved this exact problem for display math — focusable region + ArrowLeft/
Right handler, `components/ui/MathFormula.tsx:21-33` — the pattern exists and is simply not
applied to tables. Roadmap acceptance "keyboard scroll" (`roadmap.tex:146`) currently fails.

**F2 · T9 SpectralLines is a bare table (worst single surface).**
`SpectralLinesPanel.tsx:26-28`: no `<caption>`, no `scope` on any `<th>`, line name is a bold
`<td>` not `th scope="row"`, class is `w-full text-sm` **not** `obs-table` (so no tabular
figures: numeric cells carry only `.mono` = font-family, `index.css:42`, without the
`tabular-nums` that lives only on `.tnum` `:43`/`.obs-table`). Invalid redshift silently
becomes zero: `Number(z)||0` (`:13-14`) feeds both the header qualifier `Pozor. při z={zNum}`
(`:27`) and every observed cell — empty/garbage input presents as a deliberate z=0, violating
`design-system.tex:113` ("invalid input does not silently become zero") and the null/unknown
clause. Mobile card mode loses the qualifier outright: `data-label="Pozorováno (nm)"` is
static (`:28`) while the `<th>` carries the live z value. Empty-result `<p>` sits outside the
table (`:30`) with no live region. Fix is the cheapest in this report (§5 P0-2).

**F3 · GW table drops existing uncertainty data (science loss, T2).**
`GwEvent` carries asymmetric intervals for m1/m2/mc/dl plus `ci_level` and `mass_frame`
(`lib/astro/gwCatalog.ts:6-26`); verified in JSON: all 17 events have lo/hi,
`ci_level=90` (17/17), `mass_frame="source"` (17/17) — e.g. GW150914 m₁ 34.6 (−2.6/+4.4).
Neither the table (`GwEventsPage.tsx:88-96`, central values only) nor the detail KPIs
(`:107-121`) render any of it. Design §Tables requires uncertainty "where relevant"
(`design-system.tex:116`); N25 acceptance "uncertainty not lost" fails for the one table
whose data has the richest intervals. Same class, smaller: `src_catalog`/`src_ref` exist
(`gwCatalog.ts:23-24`, asserted in tests) but are never displayed — no source column where
Systems (T1) has one. Format decision is **Q-GW-UNC** (§4): in-cell subtext vs detail-only.

**F4 · GW caption/sort contract is inaccurate (T2).**
Caption (`GwEventsPage.tsx:59`) promises "poměr hmot" (mass ratio q) — there is **no q column**
(q exists only in the detail KPI, `:118-120`); and "Kliknutím na hlavičku řadíš" implies every
header sorts, but mc katalog/výpočet/Odchylka/Třída are plain `<th>` (`:74-77`). The sortable
buttons' `aria-label={Řadit podle ${col.label}}` (`:68`) *replaces* the button's content:
for TeX columns the accessible name is "Řadit podle m1" — unit `[M_⊙]` from `tex` (`:15-20`)
and the ↑/↓ direction glyph (`:70`) are both stripped from the name; direction survives only
in the `<th>`'s `aria-sort`, which every unsorted header also carries as the redundant
literal `"none"` (`:66` — valid value, but APG sorting pattern puts sort state only on the
current header; owner = N29, UNVERIFIED with SR). mc headers (`:74-75`) lack the `[M_⊙]` unit
their sibling columns carry; "Odchylka" unit `%` appears only in cells (`:96`). Selection is
double-encoded inconsistently: `aria-selected` on a plain `<tr>` (`:82`, no grid role) *and*
`aria-pressed` on the row button (`:84`). Caption rewrite needs Q-COPY sign-off (§4).

### S2 — medium

**F5 · No sticky header row, no frozen first column.**
`.ap-table-scroll thead` is only a background (`index.css:209`); no `position: sticky` anywhere
in table CSS (`index.css:202-229`, `observatory.css:58-60`). Consequences: T8's 358 rows lose
the BTJD header immediately on page scroll; T1 (10 cols) and T2 (11 cols) lose the
planet/event row-header as soon as the table is scrolled horizontally on iPad portrait.
Page-scroll (no `max-height` on wrappers) means a CSS-only `top: 0` sticky bites only against
the viewport if the thead sticks within the scrolling ancestor — workable, but the
container-`max-height` variant (nested scroll regions) is a UX decision: **Q-TBL-STICKY**
(§4). Frozen first column needs solid bg + z-index layering under the corner cell; purely
CSS, no semantic change. Rendered result UNVERIFIED (no browser).

**F6 · Systems (T1): undefined "—", conventions detached from the table.**
Missing P/T₀ errors render as a bare "—" (`SystemsPage.tsx:31-32,107,110`) — 3/6 rows have
`Pe=null`, 3/6 `T0e=null` (JSON-verified) — and neither the sr-only caption (`:86`) nor the
legend paragraph (`:125-126`) defines "—" (the legend defines "nevydáno", "(odhad)", source
codes, "m sin i", but not the dash or the asymmetric `+a / b` error format from `errOf`
`:33`). All conventions live in prose *after* the table; a screen-reader user navigating
cell-by-cell gets none of it attached. `Rp`/`Mp` have no error fields in the snapshot at all
(JSON keys verified: no err fields; `dur` exists in data but is rendered nowhere) — whether
the PSComp snapshot carries them is **Q-SYS-ERR / Q-PENTAD** (§4), do not invent values.
Numbers use `toFixed` (dot decimal, `:106-118`) while every sibling panel uses cs-CZ comma
formatting — inconsistent SR pronunciation (low, folded into P2).

**F7 · Observatory (T3/T4): duplicated, aria-hidden alternative.**
The visual samples table is `aria-hidden="true"` (`ObservatoryPage.tsx:139`) with no caption,
while AT gets a preceding sr-only `<ul>` of the same 20 rows (`:129-136`) in sentence form
with raw unformatted floats (`:133`). Sighted keyboard users open `<details>` (`:137`) and
meet a table their AT forbids but that contains no focusables — harmless yet incoherent;
SR users get list sentences where sighted users get columnar alignment, and the two diverge
in precision formatting. T3 itself: published row carries no ± (`:122`) while the other two
rows do (`:110,116`), and the caption (`:103`) never states the ± convention (it is explained
only in the chart caption at `:100`, outside the table). T4 rows are `td` with no rowheader
(`:143`).

**F8 · Research catalog cards (list analogue): repeated generic names, hidden fields.**
`CatalogPanel.tsx`: every source link is named just "Zdroj" (`:86`) and every action button
"Přidat do knihovny" (`:95`) — in a links/buttons list (281 entries, JSON-verified at HEAD)
none of the 281 is distinguishable by name; the entry title is in the preceding `<h3>` only.
`doi` is non-null for **202/281** entries (`lib/research/catalog.ts:6`) but is never rendered
(only the arXiv badge `:75`); `primaryCategory` (`catalog.ts:10`) likewise unused — design
§Research requires DOI/arXiv "when present" (`design-system.tex:122`). Topics are hard-sliced
`slice(0,2)` (`:76`): **210/281** entries have >2 topics, the rest vanish with no "+N more"
marker (truncated qualifier, low-severity instance of the N25 stop rule). Positive: contested
is a text badge "sporné" (`:74`), count is `role="status"` (`:36`), list semantics are sound.

**F9 · MassRadius (T5) caption promises access the UI doesn't give.**
"Každý 500. záznam seřazený podle hmotnosti; plná data v aplikaci" (`MassRadiusPanel.tsx:124`)
— the code does sort+sample (`:129`, 13 rows measured of 6402), but no full-data view exists
anywhere in the UI; "v aplikaci" is true only of the bundled JSON source file, which no user
path exposes as a table. Method values render raw English data strings (`Transit`,
`Radial Velocity`, `:134`) inside Czech UI — acceptable as quoted data, flagged low.
No uncertainty exists in the source tuple (`:4-9`) — correctly absent, noted for Q.

**F10 · Orbit (T6) table silently omits samples.**
Rows failing `rKm > 0 && isFinite` are filtered out (`OrbitPanel.tsx:52`); the caption
(`:155`) says only "Analytická dráha: {kind}, μ = …" — neither the 12-sample ν grid (`:25`)
nor the omission on open (parabolic/hyperbolic) trajectories is stated in the table's own
label; the clipping note below the chart (`:168-171`) covers the curve, not the table.
Analytic data legitimately has no uncertainty column — pass on that axis.

**F11 · Planner analogues.**
(a) `StudiesPage.tsx:183-185`: task priority in week cards is a colour-only dot span — no
text, no `sr-only`, no aria-label (Tasks page badges priority in text, `TasksPage.tsx:353`;
the week-card copy lost it). (b) `StudyHeatmap.tsx:45,61`: status lives in the `title`
attribute + a tiny "běží"/"—" glyph; the button's accessible name is just the week number —
todo reads as "—". No `aria-label` with status/action (contrast Tasks buttons `:339`).
(c) `TasksPage.tsx:372,379`: project pill is `hidden sm:inline` and the project `<select>` is
`hidden md:block` — on phones the assignment *control disappears from keyboard/AT entirely*
(`display:none`), i.e. responsive mode removes a function, the card-transform failure mode
N25's stop rule forbids; the data (project name) is also absent on mobile list rows.
Due date absent = nothing rendered (`:359-368`) — omission ambiguous but this is a list,
severity low; noted, not counted as table null-failure.

### S3 — low

**F12 · Numeric alignment is font-deep only.** `.obs-table th, td { text-align: left }`
(`observatory.css:60`) + tabular figures (`:87`) — digits don't jitter, but decimal points
never align across rows and ±-error tails start at varying x. T9 lacks even the font part
(F2). Right-align numeric columns is a visual decision for N32/N33; SR unaffected.

**F13 · Tess residuals.** T8 rows lack `th scope="row"` on BTJD (`TessLightCurvePanel.tsx:179`)
— time is the row identifier; T7's Δ column (`:143`) has no uncertainty although `err_ppm`
exists for the measured term (catalog term has none in the hloubka object — verified keys
`catalog_ppm/depth_ppm/err_ppm/delta_ppm/n_in/n_out`): propagated Δ error is computable but
is a science-display decision (**Q-TBL-DELTA**, §4). Otherwise T7/T8 pass.

**F14 · Glossary/zoo are grids, not tables — semantics mostly sound, two gaps.**
Glossary cards (`LearnPage.tsx:249-256`): sequential `<h3>` + paragraph is navigable, but
only one language is ever visible (`:252-253`) — the other is searchable (`:234`) yet not
displayable alongside, and the data interface has no formula/related-link fields
(`lib/learn/glossary.ts:3-9`) against `design-system.tex:122` (owner N05 per
`roadmap.tex:86` — deferred, not re-decided here). Particle zoo (`LearnPage.tsx:295,298,271`):
missing particle renders an empty `<div/>` cell; every row-type label is `MathFormula
label="typ"` so AT hears the generic word "typ" 9×; name uses `truncate` (visual ellipsis;
rendered UNVERIFIED). Mass note qualifiers are preserved (`:272,338`) — pass.

**F15 · Latent unknown→zero in GW detail.** `cs.format(selected.remnantMass ?? 0)`
(`GwEventsPage.tsx:137`) sits inside a branch guarded by `remnantExceedsTotal`, which itself
requires `mf != null` (`gwCatalog.ts:70`) — unreachable today, but the `?? 0` pattern is
exactly the silent-zero the contract bans; one predicate edit turns "nevydáno" into "0 M☉".
One-line removal in P1.

**F16 · Card transform (T9 only) endangers table semantics — UNVERIFIED.**
`index.css:150-163` turns T9 into block cards <640px: thead clipped 1px (`:153-154`), labels
via `td::before` content (`:160-162`). Pseudo-element content is not reliably announced by
SRs, and `display:block` on table elements historically strips implicit table roles in
WebKit — SR users may lose row/column association entirely in card mode while sighted users
see labels. Obs tables (T1–T8) do **not** take this transform (no `ap-table-cards` class) and
keep headers under horizontal scroll — the safer pattern. Whether T9 keeps cards at all is
**Q-TBL-CARDS** (§4); rendered/SR behaviour UNVERIFIED without a browser.

## 4. Open questions (flagged, never decided here)

- **Q-TBL-SCROLL** — keyboard scroll mechanism: `tabindex=0`+region (F1 sketch) vs arrow-key
  handler à la `MathFormula.tsx:25-32` vs buttons-only mitigation. Owner N29 (ARIA contract),
  needs one rendered SR/keyboard pass to close.
- **Q-GW-UNC** — GW intervals (F3): in-cell `+hi/−lo` subtext (Systems `errOf` pattern,
  `SystemsPage.tsx:31-35`) vs detail-panel only vs extra columns; CI level/frame labelling.
  Also whether `src_ref` joins the detail panel.
- **Q-TBL-STICKY** — sticky thead/frozen col via page-scroll sticky vs capped-height scroll
  containers (F5). Owner N33 (responsive); nested-scroll UX on iPad is the deciding evidence.
- **Q-TBL-CARDS** — keep, fix, or drop the `<640px` card transform for T9 (F16).
- **Q-SYS-ERR / Q-PENTAD** — Systems snapshot: do Rp/Mp errors and `dur` belong in T1?
  (Roadmap `roadmap.tex:47` already leaves systems scope to Q-PENTAD.) No values invented.
- **Q-TBL-DELTA** — propagated uncertainty for Tess Δ (F13).
- **Q-COPY (existing)** — any caption rewrite in §5 (GW `:59`, MassRadius `:124`, Systems
  legend) is user-facing Czech copy: drafts only, owner decides wording.
- **Q-GLOSSARY-FORMULA** — defer to N05 (`roadmap.tex:86`); listed so it isn't lost.

## 5. Severity-ranked patch sketch (no diff applied; Czech strings are drafts)

**P0-1 · Keyboard-scrollable table regions (F1).** One wrapper pattern, applied at the 9
table wrappers (not the whole-panel `MassRadiusPanel.tsx:71` — unwrap that one or scope it):
`<div className="ap-table-scroll" tabIndex={0} role="region" aria-label="…">` where the label
reuses the table's caption/heading text (e.g. T2: `"Tabulka GW událostí"`), or
`aria-labelledby` → caption id. Alternative per Q-TBL-SCROLL: copy the ArrowLeft/Right
handler from `MathFormula.tsx:25-32`. Global `:focus-visible` (`index.css:49`) already styles
it. Verify: keyboard-only pass reaching T1's last column and T8's table (Playwright, per-file).

**P0-2 · T9 minimum viable table (F2).** Add
`<caption>Spektrální čáry a redshift</caption>`; `scope="col"` on all `<th>`; first cell →
`<th scope="row">`; add `obs-table` (or `tnum`) to numeric cells; guard the input:
`const zNum = Number.isFinite(parsed) ? parsed : null` and render header/cells as
`"z = …"` only when valid, else the unchanged lab column + a Czech hint
`"Neplatný redshift — zadej číslo."`; make `data-label` dynamic
(`Pozorováno při z={zNum} (nm)`) if cards survive Q-TBL-CARDS. Announce result count via
`role="status"` like the catalog (`CatalogPanel.tsx:36`).

**P0-3 · GW uncertainty + caption truth (F3, F4, F15).** In-cell muted subtext under
m1/m2/mc/dl using existing lo/hi fields (format per Q-GW-UNC), header note
`"intervaly 90 % CI (zdrojový rámec)"`; drop mass-ratio from the caption or add the column;
caption sentence scoped to sortable headers only ("Sloupce m1…z řadíš tlačítky v hlavičce");
button `aria-label` gains unit+direction context, e.g. `` `Řadit podle m1 [M_slunce]` ``
(without touching the visual TeX); `aria-sort` only on the active header; delete `?? 0`
(`GwEventsPage.tsx:137`); pick one selection encoding (`aria-pressed` on the button, drop
`aria-selected` on `<tr>`) per N29 confirmation. All strings → Q-COPY.

**P1-1 · Sticky/frozen CSS (F5, Q-TBL-STICKY).** In `index.css` `.ap-table-scroll` block:
`thead th { position: sticky; top: 0; }` + first-column `th[scope=row], td:first-child {
position: sticky; left: 0; background: var(--nm-surface); }` with corner `z-index` above
both. Zero markup change; decide container `max-height` separately.

**P1-2 · Systems legend attachment (F6).** Move the `"—"` definition and error format into
the caption (keep sr-only, extend text: `"Chybějící chyba je „—"; +a/b je asymetrická
chyba."`) or add `aria-describedby` from table to the existing paragraph (`:125-126`).
Adopt cs-CZ formatting for consistency (reuse the GW `Intl` formatter).

**P1-3 · Observatory de-duplication (F7).** Drop the `aria-hidden` twin: one table, visible
in `<details>`, with real `<caption>`; delete the sr-only `<ul>` (or keep `<ul>` and delete
the table — one representation, not two). Add the ± convention to T3's caption.

**P1-4 · Catalog names + visible DOI/topics (F8).** Link/button names gain context:
`` aria-label={`Zdroj: ${entry.title}`} ``, `` `Přidat publikaci ${entry.title}` ``
(button text stays visual); render DOI badge when present (202 rows) beside arXiv;
topics: `slice(0,2)` + `+{n} dalších témat` suffix when truncated.

**P1-5 · Planner text equivalents (F11).** `sr-only` priority word next to the dot
(`StudiesPage.tsx:184`); heatmap `aria-label={`Týden ${n}: ${title} — ${status}`}`
(`StudyHeatmap.tsx:31-64`); Tasks project select: drop `hidden md:block` (wrap instead) so
mobile keeps the control (`TasksPage.tsx:379`).

**P2 · Polish.** MassRadius caption reword (F9, Q-COPY): `"…; v aplikaci je jen tento
vzorek — plný soubor je datový zdroj <sha256>"` style honesty, or link the artifact.
Orbit caption states sample grid + omitted rows (F10). Tess T8 `th scope="row"` on BTJD
(F13). Numeric right-alignment for `td` in `.obs-table` (F12, N32). Zoo labels: pass real
row names to `label=` instead of `"typ"` (F14).

## 6. Verifier gaps / what remains UNVERIFIED

- No component tests cover any table (glob: no `*table*` tests; only e2e
  `10-systems.spec.ts`/`11-gw.spec.ts` touch tables, and they were **not run** here —
  no-gates instruction). Recommended (owner's call): vitest/jSDOM queries by
  role `table`/`columnheader` asserting caption+scope+aria-sort on T2/T9, and a Playwright
  keyboard-scroll check (Tab to region, ArrowRight, last column visible) per-file.
- UNVERIFIED rendered items: SR announcement of GW sort buttons and `aria-sort="none"`
  redundancy; WebKit card-mode semantics (F16); sticky/frozen rendering (F5); focus-driven
  horizontal auto-scroll in T2 (F1 mitigation); `truncate` particle names (F14);
  MathML header pronunciation for TeX units in T1/T2 (inline `MathFormula` without `label`
  exposes KaTeX MathML, `MathFormula.tsx:33-38` — static reading only).
- Not audited (out of N25 scope, adjacent): chart `<svg role="img">` alternatives (N26),
  contrast of muted captions (N30), `details` focus return (N27).
