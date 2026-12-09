# N12 audit — exoplanet archive reproducibility (exo-mass-radius.json)

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, branch `pwa-ipad`.
HEAD at start `fe554ab`; moved to `5da507a` mid-audit by foreign swarm activity
(contrast fix, unrelated files). `exo-mass-radius.json` and `l98-59-s2.json`
sha256 re-verified unchanged after the move (below). Pre-existing dirty state
by others (`MassRadiusPanel.tsx` 1-line diff, untracked `agents/N02|N04|N05|N06|N07|N10|N14/`)
was not touched. `wt list` used for inventory only; assigned worktree preserved,
no switch/create.

Scope: `papers/astrophysics-roadmap.tex:106-107` (N12 node) + baseline claim
`:40`, `papers/astrophysics-provenance.tex` (field contract `:44-52`, validation
`:55-66`, reproduction `:134-155`), canonical exporter
`webapp/scripts/export-tess-slice.py`, N13 report
(`agents/N13/report.md`, exoplanet-relevant findings cross-checked), N14 report
(`agents/N14/report.md`, BU5-A accepted constraint taken as given, not re-decided).
Accepted, not decided here: **BU5 variant A — `exo-mass-radius.json` structure
unchanged**; **slice 2 = L 98-59 b/c/d only, TRAPPIST-1 excluded from the
slice-2 artifact** (verified in N13; cross-checked below only where exo-mass-radius
rows are an independent spot-check).

Strictly read-only except this report + `patch.diff` (sketch, not applied).
No commit/push/install/server/full gates. No network exporter run (DNS broken;
TAP/MAST fetchers are network code, inventoried not executed).
One offline `--check` of the TESS exporter was run read-only by code inspection
(`export-tess-slice.py:570-585` returns before any write in `--check` mode);
`git status` after confirmed no change to the artifact.

## Verdict

| Axis | Result |
|---|---|
| `n_plotted = 6402` vs artifact | **PASS measured** — `len(planets) == 6402`, all rows `[str, number, number, str]`, finite, >0, unique names, 0 null/empty cells |
| `n_total = 6476` vs artifact | **UNVERIFIABLE from committed artifact alone** — asserted integer field only; the 74 excluded upstream rows (identities, missing mass vs radius) are absent from the artifact and from every local input found. Roadmap acceptance "totals match artifact" is met for 6402, not demonstrable for 6476 |
| Regeneration of current artifact (6476/6402) | **BLOCKED / NOT REPRODUCIBLE in-repo** — no exporter script, no TAP query text, no raw TAP response snapshot in worktree or main checkout; field `sha256=32641131…` matches no local file and none of 9 tried derivations |
| Regeneration of previous artifact (6375/6301, `c3a5b7c`) | **PASS measured (inferred generator)** — byte-identical rebuild from main-checkout `exoplanets_pscomp.ecsv` with filter both-present + `round(…,3)` + stable mass sort; generator script itself is not committed |
| Local ECSV input vs current artifact | **DRIFT (stale input)** — main ECSV has 6375 rows / 6301 both-present; vs current: 101 names absent, 1 name dropped (`Gliese 48 b`), 1 name gained mass (`Kepler-297 d`), 35 value diffs on common names. This detects a stale snapshot, not artifact corruption |
| TAP query documented in repo (worktree HEAD) | **ABSENT** — no ADQL text, endpoint, format or `ORDER BY` for the Dec-8 sync anywhere in HEAD tree (grep evidence below). Documented TAP queries exist only in the `exoplanets` submodule, which is an empty gitlink dir in this worktree and populated only in the main checkout |
| `exo-mass-radius.json` provenance fields | **PARTIAL** — `source` free text + `sha256` + `n_total`/`n_plotted` present; no column list, units-in-data, hashed-bytes definition, exporter version/command, retrieved timestamp as field, per-row prov, exclusion reasons (BU5-A: flagged, not proposed to change) |
| Exporter inventory determinism/atomicity | **MIXED** — tess exporter: deterministic today, atomic `.part`→`replace`, `--check` deep-diff; `seed_content.py`: deterministic bytes, **non-atomic** direct write, no `--check`; `generate-sw-precache.mjs`: sorted, non-atomic build-output write; submodule fetchers: atomic ECSV/JSON (fetch.py), non-atomic TAP cache (tap.py), all network |
| TESS `--check` as documented (`provenance.tex:154`, bare) | **FAIL measured** — `FileNotFoundError` on worktree sidecar path, exit 1 (inputs absent in worktree). Full-args `--check` with main-checkout inputs: exit 0 (measured, agrees with N13) |
| Slice-2 scope cross-check (b/c/d, TRAPPIST-1) | **PASS** — `exo-mass-radius.json` is a separate catalog artifact (contains TRAPPIST-1 ×7 and L 98-59 b–f rows; that is correct there). N13 verified `l98-59-s2.json` folds are exactly b/c/d with 0 TRAPPIST occurrences; no path in this audit contradicts that |

## Evidence table

| # | Claim checked | Evidence (exact) | Result |
|---|---|---|---|
| 1 | `n_plotted` == `len(planets)` | `n_total 6476 n_plotted 6402 len(planets) 6402 delta 74`; all rows len 4, types ok, 0 null/empty cells, 6402 unique names | PASS |
| 2 | Rows sane | mass ascending non-decreasing all 6402; mass 0.02–12651.5; radius 0.3098–87.20586985; 11 methods (Transit 4776, Radial Velocity 1169, Microlensing 296, Imaging 95, TTV 28, ETV 15, Astrometry 8, Pulsar Timing 6, Orbital Brightness Modulation 6, Pulsation Timing Variations 2, Disk Kinematics 1) | PASS (internal) |
| 3 | Canonical bytes | 263809 B, compact `json.dumps(separators=(",",":"))` == file bytes, **no trailing newline**; file sha256 `07b9cd33…e9` ≠ internal field `32641131…e6` | PASS internal; field meaning OPEN (Q-SHA) |
| 4 | `sha256` field derivation | Searched main `exoplanets/data/**` incl. `data/_cache/*.vot`: **no file hashes to `32641131…`**. Tried: planets compact / +NL, indent=1, whole-minus-sha, whole / +NL, CSV header CRLF/LF, CSV no-header LF, local ECSV bytes (`9303ab56…`), filtered-ECSV dumps — **0 matches** | UNVERIFIED (Q-SHA) |
| 5 | Previous snapshot reproducible | `c3a5b7c` blob (248958 B, `n_total 6375`, `n_plotted 6301`, `source="exoplanets/data/transits/exoplanets_pscomp.ecsv"`, `sha256=9303ab56…` = that ECSV's file sha) rebuilt from main ECSV: filter `pl_bmasse!="" and pl_rade!=""` → `round(x,3)` both → stable sort by mass → compact, no NL ⇒ **byte-identical** (`True 248958 248958`). Without `round3`: 2184/6301 rows differ | PASS (generator inferred; script absent from repo and history) |
| 6 | Current vs local ECSV drift | Local ECSV: 6375 rows, header line 66, 31 cols; mass empty 31, radius empty 50, both-empty 7, excluded (either empty) 74, both-present 6301. Current artifact names ⊄ local: 101 absent in local ECSV, 1 present-but-empty locally now present (`Kepler-297 d` 40.2/7.119, local mass token `""`), 35 value diffs e.g. `K2-62 b` local 4.74/2.02 vs artifact 4.0/1.77; `Gliese 48 b` local 8.11/2.77 absent from artifact. Exact-tuple intersection 6265 | DRIFT — local ECSV is the older snapshot; delta coincidence (both excluded counts = 74) proves nothing about the current filter |
| 7 | Rounding change | Current raw tokens: mass >3 dp in 1553 rows, radius >3 dp in 1296 rows (e.g. radius max token `87.20586985`); old artifact was exactly `round3`. No rounding documented for current generation | CHANGE undocumented (Q-N12-ROUND) |
| 8 | Spot rows vs local ECSV (independent route) | L 98-59 b/c/d/e/f and TRAPPIST-1 b–h in `exo-mass-radius.json` match local ECSV `pl_bmasse/pl_rade/discoverymethod` **exactly** (12/12 rows printed in verification log). L 98-59 e/f have empty `pl_trandep/pl_trandur` locally — consistent with N13 `vylouceni no_transit_rv` in the slice-2 artifact (different artifact, no contradiction) | PASS |
| 9 | Transit-only stats (N14 route) | Recomputed: Transit n=4776, median R=2.45, median M=6.99 — matches `MassRadiusPanel.tsx:77` caption route (N14 F6). Scope wording (all-Transit vs in-axis-range) is N14 Q-STAT-SCOPE, not re-decided here | PASS numeric |
| 10 | TAP query documentation in HEAD tree | `grep -rn pscomppars|tap|exoplanetarchive` over `*.md/*.tex/*.py/*.ts/*.tsx/*.mjs`: only roadmap/provenance name mentions, `externals.ts:9` TblView UI URL (`config=PS&constraint=default_flag%3D1`, PS table, not a sync query), archive home links (`data.ts:25`, `externals.ts:23`, curriculum-research `:60`), panel caption prose. **No ADQL, no TAP sync endpoint, no FORMAT, no ORDER BY, no column mapping** | ABSENT (Q-N12-QUERY) |
| 11 | TAP query documentation in submodule (main checkout only) | `exoplanets/src/tap.py:44` endpoint `https://exoplanetarchive.ipac.caltech.edu/TAP/sync` (VOTable, `REQUEST=doQuery&LANG=ADQL`); `exoplanets/src/fetch.py:64-74` full-pscomp sync query `SELECT TOP 20000 pl_name, hostname, discoverymethod, … pl_rade, pl_bmasse, … FROM pscomppars` (note `pl_rade` twice, **no WHERE, no ORDER BY**), `maxrec=0`; `scripts/fetch_target_ephemeris.py` + `data/transits/target_citation_ephemeris.provenance.json` record full query text, `retrieved_utc`, row counts, ECSV sha256 — **for a 5-host ephemeris slice (22 rows), not the full-table sync** | Present in submodule; relation to Dec-8 artifact UNPROVEN (Q-N12-QUERY) |
| 12 | Exporter existence | `webapp/scripts/export*.py` = only `export-tess-slice.py`. `git log --all -S exo-mass-radius` / `--full-history`: generation commits `c3a5b7c` (JSON+panel) and `e4453e6` (JSON only: `1 file changed, 1 insertion, 1 deletion`) contain **no generator script**. N14 §2 concurs | ABSENT (root cause of rows 4, 6, 7, 10) |
| 13 | Submodule availability per worktree | Worktree: `.gitmodules` **absent** in HEAD tree; `exoplanets` is gitlink `5277cc0f…` (160000) with empty dir (0 files); `git submodule status` fails on `astro-studio` mapping. Main checkout: submodule populated at `9522970` (gitlink commit is its ancestor), ECSV at gitlink commit `git show 5277cc0:…exoplanets_pscomp.ecsv` sha256 `9303ab56…` == main working file | Inputs absent in worktree; present-but-stale in main |
| 14 | TESS bare `--check` (documented) | `python webapp/scripts/export-tess-slice.py --check` → `FileNotFoundError …/.worktrees/pwa-ipad/exoplanets/data/photometry/tess/L-98-59.json`, exit 1 (my run; defaults resolve to `parents[2]/exoplanets/…`, exporter `:522-524`) | FAIL (docs/defaults; N13 row 14 concurs) |
| 15 | TESS full-args `--check` | With `--fits/--sidecar/--ephemeris/--pscomp` from main checkout + `--hostname "L 98-59" --out <worktree artifact> --check` → `check ok: … matches regenerated artifact (3579 bins, 3 folds)`, exit 0; `git status` clean for artifact afterwards | PASS (agrees N13 row 13) |

## Counts 6476/6402 — what is and is not evidenced

- `6402` is evidenced **internally**: the committed array has 6402 rows matching
  its own `n_plotted` field, with uniform shape, unique names, mass ordering.
- `6476` is evidenced only **by assertion**: the `n_total` integer, the
  `e4453e6` commit message, `roadmap.tex:40`, and downstream audits (N01, N44)
  all repeat the same artifact's field. No committed input contains 6476 rows:
  the only local full-table snapshot has 6375. The 74 excluded rows have no
  identities or reasons in the artifact, so "no missing-column claims" and
  "unknown vs absent distinguished" (roadmap N12 acceptance, `:107`) cannot be
  checked — exactly N14's Q-PROV-EXCLUDED, owned by this node's exporter contract.
- The equality of deltas (6476−6402 = 74 and local 6375−6301 = 74) is a
  numerical coincidence observed, **not** evidence the same filter produced
  both: name sets differ by −1/+102 and 35 common names carry different values.
- History is otherwise clean: `c3a5b7c` (6375/6301) → `e4453e6` (6476/6402) is
  the only regeneration; old snapshot is byte-reproducible from the local ECSV
  (evidence row 5), new snapshot is not reproducible from any local input.

## Mass-radius JSON provenance fields vs provenance.tex contract

Current top-level keys (measured): `source`, `sha256`, `n_total`, `n_plotted`,
`planets`. No other keys. Against `provenance.tex:44-52`:

| Contract item | Present? | Evidence |
|---|---|---|
| Identity (stable id, version) | Partial | `pl_name` per row (unique, measured); no artifact `id`/`schema`/version field |
| Attribution (dataset, identifier, URL, retrieval date) | Partial | `source` names dataset+date in prose (`"…TAP pscomppars (sync query 2026-12-08)"`); no endpoint URL, no separate retrieved-utc field, no query text |
| Evidence (claim class, column, verbatim check) | **Absent** | No `prov` markers, no column names; tuple slots `[name, mass, radius, method]` are positional, column mapping exists only in `MassRadiusPanel.tsx:4-9` (N14 F3) |
| Quantity (unit, uncertainty, null rule) | Partial | Units asserted in UI only (M⊕/R⊕); no uncertainty fields; no nulls present (measured) — "never coerce unknown to zero" cannot be audited upstream |
| Reproduction (snapshot hash, exporter version, command, versions, output hash) | **Absent/ambiguous** | `sha256` present but hashed bytes undocumented (row 4); no exporter, version, command, interpreter/library versions. Contrast `l98-59-s2.json` `zdroje[{soubor,sha256}]` + header facts |
| Lifecycle (dates, corrections) | Absent in data | Correction history exists only in git (`c3a5b7c`→`e4453e6`) |

Under BU5-A the JSON structure stays; every gap above is therefore a
documentation/exporter-contract gap owned here (N12), not a proposed JSON change.
N14's Q-PROV-COLUMNS / Q-PROV-EXCLUDED / Q-SHA / Q-UNC / Q-CONT remain the
flagged decisions; this node adds measurement, not new decisions.

## TAP query documentation inventory

Worktree HEAD tree: **none** for the sync that produced the current artifact
(evidence row 10). The only TAP-adjacent URL is a UI table-view link
(`webapp/src/lib/research/externals.ts:9`, PS table, `default_flag=1`),
which is not an ADQL sync query and not pscomppars.

Main-checkout submodule `exoplanets/` (separate repo, not part of worktree HEAD;
read-only inspection, `9522970` working copy / `5277cc0` gitlink ancestor):

- `src/tap.py` — generic TAP client: sync endpoint per archive, VOTable,
  `urllib` GET with `REQUEST=doQuery&LANG=ADQL&FORMAT=votable&QUERY=…`,
  on-disk cache `data/_cache/sha256(url)[:16].vot`, cache write is direct
  `write_bytes` (non-atomic, `:128` area), timeout 180 s.
- `src/fetch.py:64-74` `exoplanets()` — the full-table pscomppars sync that
  produced the local ECSV: `SELECT TOP 20000 <31 cols incl. duplicated pl_rade>
  FROM pscomppars`, no WHERE/ORDER BY, `maxrec=0` (no client truncation);
  `save()` writes ECSV atomically (`.ecsv.part` → `replace`, `:52-54`).
  Row order is therefore archive-internal and not reproducible by construction;
  mass-sorted artifact order must have been imposed by the (absent) generator.
- `scripts/fetch_target_ephemeris.py` + its `provenance.json` — the exemplar
  pattern: query text, endpoint, UTC, rows-per-host, requested/returned/missing
  columns, ECSV sha256 recorded per table. Covers the 5-host ephemeris slice
  used by the TESS exporter (N13 inputs), **not** the full mass–radius sync.

Whether the Dec-8 regeneration used the `fetch.py` query (re-run then) is
plausible but **unproven**: no recorded query, UTC, or raw response for it
exists in either checkout. Flagged as Q-N12-QUERY, not decided.

## Exporters inventory — determinism / atomicity

Worktree HEAD tree (usable from this worktree):

| Exporter | Inputs | Network | Determinism | Atomicity | `--check` |
|---|---|---|---|---|---|
| `webapp/scripts/export-tess-slice.py` | FITS+sidecar+ECSVs (absent in WT, present in main) | No (offline; imports `argparse/hashlib/json/sys/pathlib/numpy/astropy` `:18-26`) | Byte-identical today (N13 row 12; my full-args `--check` exit 0); compact dump+NL (`:497-498`), explicit rounding; `--check` is deep-diff not byte-diff (`:574-575`) | `.part`→`replace` (`:587-589`), no fsync, fixed `.part` name (N13) | Yes; bare documented form broken (row 14) |
| `scripts/seed_content.py` | Committed JSON + TS learn sources (all present in WT) | No (stdlib only) | File bytes deterministic across runs (literal `now()` strings evaluated at SQL apply time, not generation); source order = committed file order, no explicit sort | **Non-atomic**: `OUT.write_text(sql)` direct to `supabase/seed.sql` (final lines); crash mid-write truncates seed | **None** (no argv/`--check` handling) |
| `webapp/scripts/generate-sw-precache.mjs` | `dist/` build output (absent until build) | No | Deterministic given dist: `files.sort()` (`:15`) | **Non-atomic**: `writeFileSync(dist/sw.js)` direct (`:36`); build-output dir, regenerable | None (part of build) |
| `webapp/scripts/check-*.mjs` etc. | — | No | Validators, not exporters (grouped; inventoried in N01) | — | themselves |
| *(missing)* exo-mass-radius generator | TAP response (absent) | Yes at generation (by `source` string) | Current artifact is canonical compact bytes (row 3) but no code reproduces it | Unknown — no code | **None exists** |

Submodule `exoplanets/` (main checkout only; network steps, not run):

| Script | Network | Atomicity | Notes for N12 |
|---|---|---|---|
| `src/tap.py` `query()` | TAP sync (VOTable) | Cache `write_bytes` **non-atomic**; cache key = `sha256(url)[:16]` | Re-runs free on cache hit — offline re-parse possible per exact URL, but Dec-8 URL unknown |
| `src/fetch.py` `exoplanets()` | TAP sync pscomppars | ECSV `.part`→`replace` atomic | Source of local ECSV (6375 rows); query has no ORDER BY |
| `scripts/fetch_target_ephemeris.py` | TAP sync (pscomppars+ps slices) | Atomic via fetch.save/write_atomic pattern | Provenance sidecar per table is the pattern N12 lacks for the current snapshot |
| `scripts/fetch_tess.py` | MAST download | Sidecar JSON atomic (`.part`→`replace`, `sort_keys=True`) | N13 input producer; not exo-mass-radius |
| `scripts/evaluate_trappist1_fold.py` | No (local FITS/ECSV; imports fetch_tess helpers) | Atomic `write_atomic` (`.part`→`replace`) | TRAPPIST-1 only — sibling risk already covered by N13; out of slice-2 scope per accepted constraint |

## What a `--check` run would need (inputs per worktree)

### exo-mass-radius.json — no check exists; a future `--check` needs

| Input | Worktree `pwa-ipad` | Main checkout | Notes |
|---|---|---|---|
| Generator/check script | **absent** | **absent** (HEAD tree and submodule `scripts/`/`src/` searched) | Root blocker; patch sketch below adds an offline internal-consistency guard only |
| Raw TAP response (VOTable/CSV/ECSV) for Dec-8 sync | absent | absent (no file in `exoplanets/data/**` hashes to field `sha256`) | Cannot verify `32641131…` or 6476 upstream |
| TAP query text (ADQL, endpoint, FORMAT, ORDER BY) | absent | candidate only (`fetch.py:64-74`, unproven for Dec-8) | Q-N12-QUERY |
| Local full ECSV `exoplanets_pscomp.ecsv` | absent (empty gitlink dir; no `.gitmodules`) | present, sha `9303ab56…`, 6375 rows (stale vs artifact) | A rebuild-check against it correctly **fails** (drift), it cannot validate current bytes |
| Committed artifact itself | present (263809 B, sha `07b9cd33…`) | absent at main HEAD `62ce4b6` (older branch state) | Internal-consistency check is runnable offline today |

### l98-59-s2.json (N13 cross-reference, measured here)

Needs: FITS (2004480 B) + sidecar JSON (967 B) + ephemeris ECSV (3485 B) +
pscomp ECSV (1615497 B) + `--hostname "L 98-59"`. All **absent in worktree**
(empty `exoplanets/` gitlink dir), all **present in main checkout** with sha256
matching artifact `product.sha256`/`zdroje` (N13 rows 6–7). Bare `--check`
(documented `provenance.tex:154`) fails exit 1 in worktree (row 14); full-args
`--check` passes exit 0 (row 15). Fixing the documented command/defaults is
N13's Q-N13-2 — flagged there, not decided here.

Offline-verifiable today, without any network input: internal consistency of
`exo-mass-radius.json` (rows 1–3, 8–9 above) and, with main-checkout inputs,
the TESS `--check`. Everything upstream of the Dec-8 artifact is not.

## Blockers (network-dependent steps)

1. **TAP re-sync for drift check** — requires DNS/network to
   `exoplanetarchive.ipac.caltech.edu/TAP/sync` (task states DNS broken; no
   network exporter run attempted). Even when reachable, a fresh sync measures
   *current* archive state, not the Dec-8 snapshot: drift report needs
   query text + retrieved-utc + raw-response hash definition recorded at sync
   time (`fetch_target_ephemeris.py` provenance pattern), none of which exists
   for Dec-8. Roadmap stop rule ("stop when source unreachable") applies.
2. **Submodule inputs cannot be restored from the worktree clone** — no
   `.gitmodules` in HEAD tree, `exoplanets` gitlink dir empty; restoring needs
   the submodule remote/mapping (network or main-checkout copy) and would
   still yield the stale 6375-row ECSV at gitlink `5277cc0`.
3. **MAST/TESS fetchers** (`fetch_tess.py`, `tap.py` SIMBad/Gaia/Vizier paths)
   — network only; irrelevant to exo-mass-radius regeneration except as N13
   input producers. Not run.
4. **No local cache rescue** — `exoplanets/data/_cache/*.vot` contains no body
   hashing to `32641131…` (full-tree hash search), so the field cannot be
   verified offline from the TAP cache either.

Non-blockers (offline): internal-consistency guard (patch sketch), old-snapshot
rebuild from main ECSV, TESS full-args `--check` from main inputs.

## Patch sketch — offline-verifiable guards only (NOT applied)

`patch.diff` (same directory) adds **one new file, changes nothing else**:
`webapp/scripts/check-exo-mass-radius.py` (stdlib only, read-only).

- Default mode (`--check`, committed inputs only): asserts top-level keys
  exactly `{source, sha256, n_total, n_plotted, planets}` (BU5-A: shape guard,
  no shape change); `n_plotted == len(planets)`; `sha256` is 64 lowercase hex
  (format only — hashed-bytes definition stays Q-SHA); every row is
  `[non-empty str, finite number >0, finite number >0, non-empty str]`;
  names unique; masses non-decreasing (the ordering `MassRadiusPanel.tsx:124`
  caption relies on, N14 F1); file bytes == compact dump with **no trailing
  newline** (current convention, row 3). Exit 1 with first-failure message,
  never writes. This guard would have passed on the current artifact and on
  the `c3a5b7c` artifact (both measured canonical), and fails on truncation,
  null injection, duplicate names, reordering, or pretty-printing.
- Optional `--ecsv PATH --round-digits {none,3}` mode: verify-before-compute
  in the canonical-exporter shape — sha256 the ECSV first, rebuild rows
  (both-present filter, explicit rounding, stable mass sort preserving input
  order for ties), deep-compare counts/names/values and print a bounded diff
  summary (counts present/absent/differing). Against today's main ECSV this
  correctly exits 1 (stale input, evidence row 6). Default rounding is an
  explicit CLI choice, **not** a decision: `--round-digits` has no default
  in the sketch's rebuild path until Q-N12-ROUND is answered; the
  internal-consistency mode needs no rounding assumption.
- Explicitly NOT in the sketch: any TAP/network code, any JSON structure
  change (BU5-A), any panel/UI change (N14 patch territory), any tie-break
  invention (stable input order preserved; a name tie-break would change
  current tie ordering and is a Q decision), any TESS-exporter change
  (N13 patch territory, incl. its Q-N13-1/Q-N13-2).

Measured here before writing (script extracted from `patch.diff` to the
opencode tmp dir, **not** applied to the repo):
default mode on current artifact → `check ok: … (6402 planets, canonical
bytes, ordering ok)`, exit 0; `--ecsv <main ECSV> --no-rounding` → exit 1
with `ecsv_both_present=6301 only_artifact=102 only_ecsv=1 differing_common=35`
(field_sha_match=False, matching evidence row 6: 102 = 101 names absent from
local ECSV rows + 1 present locally with empty mass); mutated copy with a
null mass in a temp file → exit 1 `non-finite/non-positive value in row
'PSR B1257+12 b'`. Coordinator should re-run the same three commands after
applying, from the script's real location.

## Questions (flagged, never decided)

- **Q-N12-QUERY** — Exact Dec-8 TAP sync definition: ADQL text, endpoint,
  FORMAT (VOTable/CSV), WHERE/ORDER BY. Is `exoplanets/src/fetch.py:64-74`
  (no WHERE/ORDER, `TOP 20000`) the query that produced the 6476-row snapshot?
  Blocks any deterministic regeneration; owned with N14 Q-PROV-COLUMNS.
- **Q-N12-INPUT** — Where is the raw Dec-8 TAP response? Commit it (to the
  submodule, new ECSV/VOTable + provenance sidecar in the
  `fetch_target_ephemeris.py` pattern) or accept TAP-cache-only retention?
  Local ECSV in main is the older 6375-row snapshot.
- **Q-SHA** (N14 §7, confirmed open) — What bytes does field `sha256=32641131…`
  hash? Measured: not the artifact file, not the local ECSV, not any checked
  candidate derivation (row 4). UI label "SHA-256 zdroje" (`MassRadiusPanel.tsx:141`)
  is not provably false.
- **Q-N12-ROUND** — Was dropping `round(…,3)` in the Dec-8 regeneration
  intentional (raw TAP floats now kept: 1553 mass tokens >3 dp)? Affects
  rebuild-check defaults and median reproducibility at the margin.
- **Q-PROV-EXCLUDED** (N14 §7, confirmed open) — Identities/reasons for the
  74 `n_total − n_plotted` rows; artifact cannot distinguish unknown-mass vs
  unknown-radius vs other exclusion. Needs exporter/input, blocked by BU5-A
  for in-JSON metadata.
- **Q-N13-2 / Q-N13-3** (N13, carried) — Documented bare `--check` fix and
  committing minimal inputs for standalone checks. Measured still broken in
  worktree (row 14); decision belongs to N13/coordinator.

## Verification log (`nice -n19`, read-only; temp file only under opencode tmp)

```
$ python3 -c  # exo-mass-radius.json internal audit
bytes 263809 sha256(file) 07b9cd33eba7c306d8048bf0320c482d198a5c20a68ead5d845e23506e8ac9e9
trailing_newline False compact_dump_eq_file True
n_total 6476 n_plotted 6402 len(planets) 6402 delta 74
sha256 field 32641131a368b8e0ea4dfeb8c607296efc4fcc962f94a03c7bb040d7e276d0e6
nulls/empty cells 0 | unique names 6402 | mass ascending True
mass 0.02–12651.5 | radius 0.3098–87.20586985
methods {Transit:4776, Radial Velocity:1169, Microlensing:296, Imaging:95, ...11 total}
transit n 4776 median R 2.45 median M 6.99
mass tokens >3dp 1553 | radius tokens >3dp 1296

$ python3 -c  # rebuild c3a5b7c artifact from main exoplanets_pscomp.ecsv (round3)
OLD recon round3 byte-identical to c3a5b7c blob: True 248958 248958
round ndig 3 both match 6301   # without round3: 2184/6301 rows differ

$ python3 -c  # current artifact vs local ECSV (6375 rows, sha 9303ab56…)
both-present 6301 | excluded 74 (mass empty 31, radius empty 50, both-empty 7)
cur names absent in local ECSV 101 | present-but-empty locally 1 (Kepler-297 d)
value diffs on common names 35 | Gliese 48 b in local ECSV, absent from artifact
exact tuple intersection 6265

$ python3 -c  # sha256-field candidate derivations + full data-tree hash search
planets compact d8238b43… | whole compact 07b9cd33… | csv hdr lf 356dc81f…  (0/9 match 32641131…)
files in main-exoplanets-data + wt-data hashing to 3264...: []

$ git -C <wt> show --stat e4453e6 / c3a5b7c
e4453e6 … exo-mass-radius regenerated from TAP pscomppars (6476/6402) …
  webapp/src/data/exo-mass-radius.json | 2 +-   (no generator script)
c3a5b7c … mass-radius diagram from 6301 archived planets …
  exo-mass-radius.json (new) + MassRadiusPanel.tsx + e2e + SystemsPage (no generator)

$ python webapp/scripts/export-tess-slice.py --check        # bare, provenance.tex:154
FileNotFoundError: …/.worktrees/pwa-ipad/exoplanets/data/photometry/tess/L-98-59.json  exit=1

$ python webapp/scripts/export-tess-slice.py --fits <main>/L-98-59.fits \
    --sidecar <main>/L-98-59.json --ephemeris <main>/target_citation_ephemeris.ecsv \
    --pscomp <main>/exoplanets_pscomp.ecsv --hostname "L 98-59" \
    --out <wt>/webapp/src/data/l98-59-s2.json --check
check ok: …/l98-59-s2.json matches regenerated artifact (3579 bins, 3 folds)  exit=0
$ git status --short webapp/src/data/l98-59-s2.json   # (empty — --check wrote nothing)

$ ls <wt>/exoplanets/ ; ls <wt>/.gitmodules
(exoplanets/ empty) ; ls: …/.gitmodules: No such file or directory
$ git -C <main>/exoplanets show 5277cc0:…/exoplanets_pscomp.ecsv | shasum -a 256
9303ab56c2a8245f6393b5f405ae25b25e4ff21a520a274be7a4ed9a19de51e2  # == main working ECSV
```

Interpreter note: TESS `--check` runs used
`/Users/dawe/Developer/AstroPhysics/.venv/bin/python` (Python 3.14.0,
numpy 2.5.3, astropy 8.0.1); audit recomputations used system `python3`
stdlib only. No TAP/MAST network call was made; DNS-broken steps are listed
as blockers, not attempted.

Stop-rule assessment (roadmap N12): source schema cannot be checked and
source is unreachable from this node → regeneration/drift portion stops as
**blocked**; offline internal-consistency audit completes with the exact
limits above. `6476` remains an asserted total, `6402` a measured one, and
the Dec-8 snapshot is, as committed, **not independently reproducible**.
