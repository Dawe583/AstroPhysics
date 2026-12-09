# N06 — Timeline integrity audit

Node: N06 (papers/astrophysics-roadmap.tex:88-89). Scope: `webapp/src/lib/learn/timeline.ts`
only, read-only. HEAD `fe554ab` (pwa-ipad worktree). No gates/server/install run;
no Q-* decided below — all decisions flagged for coordinator/owner nodes.

Acceptance (roadmap): unique IDs; ordered events; no event unsupported by source;
Gaia BH3 merged once. Verifiers in roadmap (regenerate seed, Vitest, check-docs)
not run per strict instructions; seed sync checked read-only by count only.

## Method (machine evidence)

- Brace/string-respecting parser over the `TIMELINE` array literal (both literal
  forms counted): JSON-form = `"id":` quoted key, TS-form = `id:` unquoted key.
  Result reconciles exactly with coordinator baseline: **51 JSON-form + 27 TS-form = 78**.
  (A prefix-only classifier `{"id"` mis-counts 23/55 because the first block is
  multiline quoted-key; corrected classifier keys on quoted `id` at object start.)
- Field checks: decade vs `floor(year/10)*10`, track vs `TRACK_LABELS` (lines 16-25),
  file-order monotonicity, id-suffix year vs `year`, dup `(year,track,title)`.
- Link check: distinct `link` strings vs App routes (`App.tsx:49-65`) and Studio
  preset ids (`lib/studio/presets.ts:462-465`); consumer grep in `webapp/src`.
- KaTeX: all 16 `equation` strings rendered via installed `katex.renderToString`
  (`displayMode:true, throwOnError:true, strict:"warn", trust:false` — same options
  as `components/ui/MathFormula.tsx:36-42`) + static brace/paren/bracket balance.
- Contested scan: hedge-word regex over title+text (contested|debated|argued|hints|
  hinting|prefer|still open|still argued|remain(s)|possible|unknown|nobody knows|
  no single|unsolved|disfavours|two readings|whether) + absolute-language scan.
- Seed sync: read-only ID count in `supabase/seed.sql` (no regeneration).

## Machine evidence table

| Check | Result | Evidence |
|---|---|---|
| Total entries | 78 | 51 JSON-form + 27 TS-form (both `id` forms counted) |
| Unique ids / duplicates | 78 unique, **0 duplicates** | Counter over all 78 ids |
| `gaia-bh3-2024` | **1×** (line 324) | Merged once — roadmap acceptance met |
| Required fields (id/year/decade/track/title/text) | 78/78 present | 0 missing in every field |
| Decade = floor10(year) | **78/78 pass** | 0 mismatches; decades 1900–2020 all present (13) |
| Track ∈ TRACK_LABELS (8 tracks) | **78/78 pass** | astro 14, bh 14, cosmology 11, strings 11, relativity 8, quantum 7, warp 7, gw 6 |
| File-order chronology | **FAIL: 12 adjacent inversions** | see D2 |
| Rendered order | PASS (mitigated) | `timelineByDecade` sorts decade groups + year within group (`timeline.ts:377-379`) |
| id-suffix year == year | 77/78 pass | 1 mismatch: `planck-2018` (see D1) |
| Dup (year,track,title) | 0 | — |
| `link` consumption | **DEAD FIELD** | `TimelineTab` renders year/track/title/text/equation only (`LearnPage.tsx:374-386`); no `.link` consumer in src (see D3) |
| Link targets exist as routes | **1/11 distinct** | only `gw` matches a route (`App.tsx:51`); 10/11 match no route, 0/11 match a Studio preset |
| Link representation | str 41 / explicit `null` 8 / missing 29 | TS-form (27): str 1, null 0, missing 26. JSON-form (51): str 40, null 8, missing 3 |
| Equations KaTeX syntax | **16/16 render OK** | node katex `throwOnError` — 0 failures; braces/parens/brackets balanced 16/16 |
| `uhz1-2023` contested note | **PRESENT** | title “…contested” + text cites 2026 reassessment (2.0–2.9σ, no compelling AGN evidence) |
| Hedge word present | 16/78 entries | 62 entries contain no hedge/contested word (scan candidates, not automatic defects) |
| Seed sync (read-only count) | 78/78 ids in `supabase/seed.sql` | all sourced `webapp/src/lib/learn/timeline.ts`; mirrors D1 (`seed.sql:488`) |
| Timeline Vitest | **none exists** | `lib/learn/__tests__/` has quizbank/srs only — roadmap verifier gap |

Distinct link values (41 string uses): `bh`×12, `galaxies`×6, `ns`×4, `exoplanets`×4,
`tt`×3, `gw`×3, `st-formulas`×3, `holography`×3, `constants`×1, `vacuum`×1, `st-hyperdrive`×1.
Note: `exoplanets`/`galaxies`/`holography` coincide with paper-catalog topic tags
(`data/paper-catalog.json`), but no code joins `timeline.link` to catalog topics,
routes, or presets — coincidence, not a resolved target (mapping = Q-N06-02b).

Equations rendering OK (16): planck-1900, einstein-1905, einstein-1915,
schwarzschild-1916, quasar-1963, exoplanet-51peg-1995, bohr-1913 (`\ ` space passes),
dirac-1928, bell-test-2015, eddington-1919 (`''` double prime passes), pound-rebka-1960,
friedmann-1922, kklt-2003, kerr-1963, nanograv-2023, er-epr-2013. 62/78 entries have no equation.

## Deficient entries

### D1 — `planck-2018`: id-suffix year ≠ year (only mismatch, 1/78)
`planck-2018` has `year: 2020, decade: 2020` (lines 267-274). Decade is consistent
with the year field; the id suffix (Planck 2018 release) disagrees. Seed mirrors it
(`seed.sql:488`). **Q-N06-01 (coordinator):** rename id→`planck-2020` (+seed regen)
or year→2018? Not decided here (id rename is a breaking seed change).

### D2 — Array is not in chronological order (12 adjacent inversions)
Blocks are internally sorted but concatenated out of order (idx 0-27: 1900→2022,
idx 28-54 TS-form restarts 1912, idx 55-77 JSON-form restarts 1935). Inversions
(prev → next): jwst-2022→leavitt-1912, exoplanet-51peg-1995→bohr-1913,
bell-test-2015→eddington-1919, gravity-probe-b-2011→friedmann-1922,
desi-2024→polyakov-1981, kklt-2003→oppenheimer-snyder-1939, gaia-bh3-2024→numrel-2005,
nanograv-2023→warp-vandenbroeck-1999, warp-bobrick-martire-2021→einstein-rosen-1935,
visser-1989→cygnus-x1-1971, bullet-cluster-2006→enceladus-plume-2005, hall-2023→eht-m87-2018.
UI is unaffected (`timelineByDecade` sorts), but roadmap acceptance “ordered events”
fails at data level and any unsorted consumer (seed order) inherits block order.

### D3 — `link` field: dead in UI and dangling for 10/11 values
`TimelineTab` (`LearnPage.tsx:374-386`) never reads `e.link`; grep `\.link` over
`webapp/src` finds no timeline consumer. Of 11 distinct values only `gw` is an App
route; `bh, constants, exoplanets, galaxies, holography, ns, st-formulas,
st-hyperdrive, tt, vacuum` resolve to no route and no Studio preset
(preset ids: black-hole, quasar, galaxy, curvature, grav-waves, timemachine,
wormhole, warp-bubble, pulsar, starship, transit, orbital). **Q-N06-02b
(coordinator):** render link with an explicit target mapping, retarget values to
real routes/presets, or delete the field? Not decided here.

### D4 — No provenance/source field exists to verify against (structural)
`TimelineEntry` (lines 4-14) = id/year/decade/track/title/text/equation?/link? —
no `source`, `citation`, or `contested` field. Inline text names people/orgs, and
the seed adds file-level provenance (`derived`, `timeline.ts`) at generation time,
but roadmap acceptance “no event unsupported by source” is not machine-checkable
from `timeline.ts` alone. **Q-N06-02 (coordinator/N02-N04):** add source field(s)
to the interface + entries, or accept seed-level provenance as sufficient? Not decided.

### D5 — `gaia-dr4-2026`: unverified in audit scope + internal superlative conflict
Asserts “23 dormant… most massive reaches 37 solar masses… closest ~650 ly, paired
with a white dwarf” at year 2026 with no source field (D4). Cross-entry conflict:
`gaia-bh3-2024` claims “most massive stellar-origin black hole known in the Galaxy”
(32.70 M☉) while DR4 entry claims a 37 M☉ maximum — both cannot stand unscoped.
`papers/astrophysics-provenance.tex:129` already states the DR4 item “must be checked
against primary release notes before weakening this scope”. Roadmap stop condition
(“stop if a primary source cannot verify an event”) applies to this entry pending
primary-source check. **Q-N06-03 (coordinator):** verify DR4 against ESA/Gaia primary
release, scope BH3 superlative, or remove/defer DR4 entry? Not decided.

### D6 — Contested-note candidates without hedge (owner: N04 contested list)
Present and adequate by prose hedge: `uhz1-2023` (explicit “contested” + reassessment
numbers — PASS), `gw190521-2020` (“still argued”), `auger-2007` (“debated”, “two readings”),
`desi-2024` (“hints”, “prefer” — hedge present, strength adequacy = N04 call),
`sh0es-2022`+`planck-2018` pair (both sides stated), `fulton-2017`, `frb-20200428-2020`,
`trappist-c-2023`, `eht-sgra-pol-2024` (“hinting”), `guth-1981`, `sn1987a-1987`.
Candidates flagged, **not** judged contested: `jwst-2022` (definitive present-tense
“brighter and earlier than models expected”, zero hedge words, no revision caveat —
**Q-N06-04**), `kklt-2003` (modal “can produce” but no swampland/debate note),
`bullet-cluster-2006` (definitive separation claim; DM-interpretation scope = N11).
Historical “first/exactly” claims (leavitt-1912, hulse-taylor-1974, etc.) are settled
record, not flagged.

### D7 — Equation semantics (syntax PASS 16/16; meaning flags → N09)
- `er-epr-2013`: `ER = EPR` renders as italic letter products (E·R = E·P·R) — syntax
  valid, typesetting semantically wrong.
- `dirac-1928`: `(i\gamma^\mu\partial_\mu - m)\psi = 0` — dimensionless shorthand
  (ℏ/c absorbed into m) unstated.
- `kerr-1963`: `a = \frac{J}{Mc}` is the dimensional spin length; common dimensionless
  `a_*` form not distinguished.
**Q-N06-05 (N09/coordinator):** fix typesetting/shorthand notes or leave? Not decided.

### D8 — Mixed literal forms + inconsistent optional-field representation
51 JSON-form vs 27 TS-form objects in one array; `link` present as string (41),
explicit `null` (8), or omitted (29); TS-form entries omit `link` in 26/27 cases.
Type-correct (optional fields) but a grep counting only `"id":` misses 27 entries
(and vice versa) — the exact hazard in the coordinator baseline note. Any future
test/seed parser must accept both forms or the array must be normalized.

## Patch sketch (PROPOSED ONLY — nothing applied, Q-* undecided)

```diff
# Q-N06-01 (choose one; seed regen required either way if id changes):
-    "id": "planck-2018",        "year": 2020,
+    "id": "planck-2020",        "year": 2020,     # option A: rename id
#  option B: keep id, "year": 2018, "decade": 2010  # then decade grouping changes

# Q-N06-05 (N09): er-epr-2013 typesetting
-  "equation": "ER = EPR"
+  "equation": "\\mathrm{ER} = \\mathrm{EPR}"

# D2: sort TIMELINE entries by (year, id) in-file (mechanical; no semantic change),
#     OR keep block order and add a Vitest asserting timelineByDecade output is
#     globally chronological (smaller diff; guards UI contract actually consumed).

# D3/D4 (coordinator choice, sketch only):
#  - either render e.link in TimelineTab via an explicit value->route/preset map
#    and retarget the 10 dangling values, or delete the link field (+seed regen);
#  - add optional `source?: string` to TimelineEntry if Q-N06-02 so decides.
# D5: no patch until Q-N06-03 primary-source check resolves gaia-dr4-2026 / BH3 scope.
# D8: add both-forms-aware parser test (counts `"id":` AND `id:`) before any reformat.
```

## Verdict

Core integrity holds: 78 unique ids, 0 duplicates, Gaia BH3 merged once, decade/track
78/78 consistent, KaTeX 16/16, `uhz1-2023` contested note present, seed ids 78/78.
Deficiencies are D1 (1 id/year mismatch), D2 (data-level order, UI-mitigated),
D3+D4 (dead/dangling link field; no source field to verify provenance),
D5 (`gaia-dr4-2026` stop-condition entry), D6/D7 (flagged candidates for N04/N09),
D8 (dual literal forms). Open questions: Q-N06-01, Q-N06-02 (+02b), Q-N06-03,
Q-N06-04, Q-N06-05 — none decided in this node.
