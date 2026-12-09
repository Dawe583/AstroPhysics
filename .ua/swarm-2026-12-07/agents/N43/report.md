# N43 audit — CLI and data pipeline verification (full inventory)

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, HEAD `d29f96e`.
Scope: roadmap N43 (`papers/astrophysics-roadmap.tex:199-200` — "Deterministic
exports and checks … drift checks; atomic output; verify-before-compute;
reproducible commands … failed checks fail; no test data rewriting; no log
truncation hiding failure; no invented source"), `papers/astrophysics-provenance.tex`
(reproduction `:134-155`, validation `:55-66`), priors N12 (exporter
determinism/atomicity inventory) and N13 (TESS exporter), `scripts/seed_content.py`,
all `check-*.mjs`. Foreign dirty state appeared mid-audit (`server/workspace.py`,
`webapp/src/lib/sync/client.ts`, untracked `agents/N40|N41|N42|N45|N48|N49/`) —
not touched; none of it is an input to the checks below except via the committed
tree at HEAD, which was re-read at the end (`git status` clean for all inventoried
paths).

Strictly read-only except this report + `patch.diff` (sketch, NOT applied).
No commit/push/install/server/full gates. No network exporter run. Every command
`nice -n19`. Only two writes anywhere: seed regeneration redirected to the
pre-approved opencode tmp dir by monkeypatching `OUT` in-process (repo file
untouched, verified byte-identical), and this report.

## Verdict summary

| Axis | Result |
|---|---|
| Generators with a working `--check` | **1 of 3** — tess (full-args only), seed/sw **none** |
| Atomic writes (tmp+replace) | **1 of 3 committed generators** — tess `.part`→`replace` ✓; `seed_content.py` direct ✗; `generate-sw-precache.mjs` direct ✗ (dist only); DMG builder `rm -f` first ✗ |
| Deterministic today (measured) | **PASS** — seed regen byte-identical twice == committed; tess full-args `--check` exit 0; sw precache list+hash recomputed == dist |
| Bare documented invocation works | **check-docs ✓, check-contrast ✓, check-science ✓, tess bare ✗** (exit 1, `FileNotFoundError`, traceback) |
| Failure silencing | **3 browser probes always exit 0** (`design-v2-verify`, `layout-matrix`, `overlap-check`); qa-gate swallows error object but exits 1; push-both swallows filter-branch stderr but dies |
| Drift detection in-repo | **seed.sql: none** (no `--check`, no CI step — regen currently matches, proven here only by replication); **sw: none** (generator overwrites dist; matches when replicated); **docs counts: self-agreement only** (no source-derived recount; bare form skips the argv count entirely) |
| Orphan checks (no package.json/CI/docs reference) | `check-science`, `check-weekly-review`, `design-v2-verify`, `layout-matrix` |
| Artifacts with no generator in scoped dirs | `exo-mass-radius.json` (checker only, N12), `particles.json`, `trappist1-b-fold.json` |
| Server seed path | **No content seeding exists server-side** — `init_db` = `create_all` only (`server/db.py:44-45`, called `server/app.py:182`); Supabase `seed.sql` is never applied to the server DB |

## Per-script inventory

### Generators / exporters (committed artifacts)

| Script → artifact | Deterministic | Atomic | Verify-before-compute | `--check` / bare honesty | Failure silencing |
|---|---|---|---|---|---|
| `webapp/scripts/export-tess-slice.py` → `l98-59-s2.json` | PASS today (full-args `--check` exit 0, measured; N13 byte-identical 88528 B). Contract PARTIAL: `--check` deep-diffs parsed JSON (`:574-575`), so pretty-print/key-reorder/`1`vs`1.0` passes; no python/numpy/astropy versions pinned or recorded | YES `.part`→`replace` (`:587-589`); no fsync, fixed `.part` name | PARTIAL (N13): FITS sha256 before compute (`:345-349`) ✓; header fallback tautology `primary.get("TICID", sidecar[…])` (`:355-358`) compares sidecar to itself; `_load_planets` runs **after** series compute (`:432-436`); no target allowlist | Bare as documented (`provenance.tex:154`) **FAIL measured exit 1** traceback on missing worktree sidecar; full-args exit 0. `--help` exit 0 | None swallowed; malformed float → raw `ValueError` traceback before write (honest exit, ugly message) |
| `scripts/seed_content.py` → `supabase/seed.sql` (429538 B) | **PASS measured**: two in-process regenerations byte-identical == committed (`sha256 c039cc8a…`, below). Order = committed source file order (no explicit sort); `now()` literals are apply-time, not generation (`:306` etc.) — correctly excluded from bytes | **NO** — `OUT.write_text(sql)` direct (`:680`); crash mid-write truncates the committed seed | PARTIAL: loud asserts before emit (`:189-217` dup ids, tracks, decade, arxiv dup, tess `n_bins`); manifest sha256[:12]/source recorded in header (`:169-171,277-279`). Gaps: asserts vanish under `python -O`; quiz duplicate ids silently first-win (`deck.setdefault`, `:222-223` — formula/concept dups unasserted); `parse_fields` regex (`:70-92`) silently drops non-scalar (array/object) TS fields; missing optional fields → `NULL` via `.get()` with no warning | **No `--check`, no argv parsing at all** — *any* invocation (even `--help`) regenerates+overwrites. Not run directly; replicated into tmp only. Documented double-run (`provenance.tex:139-140`) proves determinism only via `git diff` afterwards | `papers with neither arxiv nor doi: N` is print-only (`:211`, currently 0); everything else assert/`SystemExit` loud |
| `webapp/scripts/generate-sw-precache.mjs` → `dist/sw.js` (build step, `webapp/package.json:8`) | PASS given dist: `files.sort()` (`:15`), fixed priority list (`:17`), build hash = sha256 over shell names+bytes+pre-cache sw (`:24-32`) | **NO** — `writeFileSync(dist/sw.js)` direct (`:36`). Build-output dir, regenerable → low severity, verdict still NO | Needle checks exit 1 before write (`:22,:34`) ✓; missing `dist/sw.js` throws loud ✓ | **No `--check`**; bare = write. Not run (write mode). Drift verified by read-only replication (below) | None — `process.exit(1)` on needle miss |
| *(absent)* exo-mass-radius generator → `exo-mass-radius.json` | Current artifact: checker PASS (below). Regeneration: NOT REPRODUCIBLE in-repo (N12, carried) | Unknown — no code | hashes ECSV before rebuild only in the new checker | `check-exo-mass-radius.py` default mode = internal-consistency check, exit 0 measured | n/a |
| *(absent)* generators for `particles.json`, `trappist1-b-fold.json` | UNVERIFIABLE — no exporter anywhere in `webapp/scripts/` or `scripts/` (grep: consumers only, `particles.ts`, `ObservatoryPage.tsx`); presumably submodule/manual | Unknown | Unknown | No `--check` exists for either artifact | n/a — Q-N43-GEN |

### Validators (`check-*`) — run read-only where safe

| Script | Bare invocation (measured) | Honest failure? | Limits / silencing |
|---|---|---|---|
| `webapp/scripts/check-docs.mjs` | **exit 0 both from repo root (`node webapp/scripts/…`) and from `webapp/` (`node scripts/…`, the documented `provenance.tex:147` form)** — paths resolve via `import.meta.url` (`:4-5`), not cwd | YES when argv supplied: bogus `99999` → 4×FAIL, **exit 1 measured**. Missing doc → `readFileSync` throw, nonzero | Bare documented form **skips the count-vs-reality check entirely**: `argv[2]` optional (`:51-63`); bare proves only that 4 count-docs agree on `166` + stale needles absent + retention/manifest-color/`/systems` claims. Count is never derived from `e2e/` sources (literal `test(` grep = 100 across 17 specs ≠ Playwright-expanded count, loops generate tests — so no source recount exists to compare against). Reads only 10 named docs (`:8-19`) |
| `webapp/scripts/check-contrast.mjs` | exit 0, 35 pairs measured (root and documented `webapp/` forms equivalent) | YES: missing token → throw (`:11`); NaN contrast → FAIL counted (`:62-66`) | First-match regex per token (`:10`) — a later CSS override of the same token in the same file is invisible (cascade drift); luminance breakpoint `0.03928` (`:27`) vs WCAG/provenance `0.04045` (`provenance.tex:81`) — channels ≤10/255 unaffected in practice, contract inconsistency only; token-file scope only, rendered pairings unchecked (admitted in `astrophysics-design-system.tex:100`) |
| `webapp/scripts/check-exo-mass-radius.py` (N12 sketch, now committed) | exit 0 measured: `6402 planets, canonical bytes, ordering ok` | YES: `fail()` → stderr + return 1 (`:27-29`); `--ecsv` mode demands explicit `--round-digits`/`--no-rounding` (`:133-134`, Q-N12-ROUND) before rebuilding | Read-only in all modes (no write call exists). Malformed short rows raise `IndexError` at `:118` *before* the shape check at `:121` — traceback exit 1 (honest, ugly). Internal consistency only; upstream TAP unverified by design (docstring `:7-9`) |
| `webapp/scripts/check-science.mjs` | **exit 0 measured** bare `node webapp/scripts/check-science.mjs` → "18 assertions" (Node 24 type-strips the `.ts` imports `:2-6`) | YES: `node:assert/strict` throws → nonzero | **Orphan**: zero references in `package.json`, docs, CI (grep measured) — nothing runs it in any gate. `:25` `planetVisibility(winter)==planetVisibility(summer)` proves only date-independence of that function (a date-ignoring implementation passes too) |
| `webapp/scripts/check-weekly-review.mjs` | NOT RUN — spawns an in-process Vite middleware server + SSR render (`:10-12`); server/write prohibited here | By inspection YES: asserts throw, `finally` closes server (`:31-33`) | **Orphan** (no references). `new Date()`-relative (`:13`) — deterministic by construction relative to current week |
| `webapp/scripts/qa-gate.mjs` | Measured with harmless commands: `"true"` → PASS exit 0; `"false"` → FAIL **exit 1** | Exit code honest | Bare `catch {}` (`:8`) swallows the error object — detail survives only via inherited stdio ("viz log výše"). Default command = Playwright (not run). Shell-string cmd from argv (`:4-6`) — local tool by design; no timeout |

### Browser probes (need live server — NOT RUN, inspected)

| Script | Failure silencing verdict |
|---|---|
| `webapp/scripts/design-v2-verify.mjs` | **FAIL — always exit 0.** `waitForSelector` catch → "WARN … pokracuji" (`:38`); `pageerror`/`console` errors collected (`:33-34`) but never affect exit; transparent-bg pairs return `{skip:true}` (`:79`) counted as neither pass nor fail; final line is `console.log(JSON…)` then close (`:90-91`). Writes screenshots (no check mode). Needs `localhost:5173` + `channel:"chrome"` |
| `webapp/scripts/layout-matrix.mjs` | **FAIL — always exit 0.** Every `goto` ends `.catch(()=>{})` (`:13`); the overlap increment is commented out (`:37` — `bad` can never exceed 0); `BAD` filter (`:56`) excludes overlap anyway; no `process.exit` anywhere. Prints `ROWS/BAD` JSON only. Needs `localhost:4173` |
| `webapp/scripts/overlap-check.mjs` | **FAIL — always exit 0.** `goto().catch(()=>{})` (`:6`); missing dock opener silently skips the click (`:11`); result is `console.log` only (`:31-32`). Needs `localhost:4173` |

### Shell pipeline (`scripts/*.sh`) — `bash -n` PASS for all four (measured)

| Script | Notes |
|---|---|
| `scripts/build-macos-dmg.sh` | NOT RUN (`npm ci` = install + full build + codesign). `set -euo pipefail` fail-loud: version regex/range (`:18-29`), `require_tool/file` (`:34-39`), lipo/codesign/plist verification (`:86-128`). **Non-atomic**: `rm -f "$DMG_PATH"` at `:58` *before* building and `:142` before `hdiutil create -ov` writes the final path directly (`:143`) — failure leaves no DMG, old artifact destroyed first. DMG itself not byte-deterministic (zlib/timestamps; only `--timestamp=none` on codesign, `:117`). `spctl` rejection deliberately non-fatal + logged (`:130-137`) — intentional, not hidden. No `--check`/dry-run; bare = full build (default version `0.1.0`, `:6`) |
| `scripts/push-both.sh` | Bare measured: usage `die` **exit 1** before any git op (`:52`) — honest. Refuses `main|master|develop` rewrite (`:62`) ✓. `filter-branch` stderr → `/dev/null` (`:111`) but `|| die` keeps exit 1 (detail lost, code honest). No dry-run mode. Not run beyond bare (would push) |
| `scripts/test-macos-dmg.sh` | NOT RUN (mounts DMG via hdiutil). Fail-loud `set -e` + explicit exits; cleanup `|| true` (`:11,:13`) acceptable. **Brittle pin**: hard-coded `0.2.0`/`0.2.1`/`0.2.0-beta.1` (`:46-48`) vs builder default `0.1.0` — the pair is inconsistent until one is edited per release |
| `scripts/test-macos-wrapper.sh` | NOT RUN (compiles to mktemp binary `:7`, trap-cleaned). `set -euo pipefail`, warnings-as-errors — honest |

### Server seed paths

| Path | Finding |
|---|---|
| `server/db.py:44-45` `init_db` → `Base.metadata.create_all` | The **only** "seed" mechanism server-side. Called unconditionally at app creation (`server/app.py:182`). Creates workspace/auth tables only |
| `server/tests/test_db.py:22` (+ fixtures in `test_auth/test_sync/test_workspace`) | Tests `create_all` on isolated engines (`:memory:`/tmp) — no shared mutation, no committed fixture data |
| *(absent)* any server-side content seed | **None exists.** `supabase/seed.sql` content projection is applied manually via `psql` (`supabase/README.md:40-42`) to a Supabase Postgres that is *not* the server DB. "seed.sql vs server DB drift" is therefore N/A by construction — and nothing guards against applying segments to the wrong database. `session_scope` (`db.py:48-57`) rolls back + re-raises honestly |

Out-of-scope spotted (not in the three scoped dirs): `tests/check_environment.py` import
gate — honest exit 1 (`:64-72`), though `traceback.format_exc()` at `:71` runs outside
the `except` block so a single failure prints a useless traceback context. Not run
(imports the full astro stack).

## Drift findings (measured, read-only replication)

### seed.sql vs sources — currently ZERO drift, detection ABSENT

Two regenerations with `OUT` monkeypatched to tmp (repo untouched):

```
run1 rc=0 bytes=429538 sha256=c039cc8ad9790fa7327e8fdf4f66f488947aba23b12de1ec2b55aaaf0dd21978
run2 rc=0 bytes=429538 sha256=c039cc8ad9790fa7327e8fdf4f66f488947aba23b12de1ec2b55aaaf0dd21978
committed bytes=429538 sha256=c039cc8ad9790fa7327e8fdf4f66f488947aba23b12de1ec2b55aaaf0dd21978
run1==run2 True   run1==committed True
deck rebuilt: 208 cards (glossary 117, formulas 47, concepts 44)
paper-catalog.json: 281 rows sha256=f29f5f4f1911 | gw-events 17 | systems 6 | recent 12
glossary.ts: 117 sha256=9995bd2b2451 | timeline.ts: 78 sha256=27c3036fc98c | l98-59-s2 sha256=bfdc214367ed
```

Header manifest in committed `seed.sql` matches these hashes/counts — the manifest
mechanism works; it is just never *checked* by any script or CI step.

**Documentation drift (not detected by any checker):** `supabase/README.md:20-24`
claims papers 247, recent 8, glossary 114, timeline 75, quiz 204 (43 concept) —
actual/manifest: 281 / 12 / 117 / 78 / 208 (44 concept). `papers/astrophysics-roadmap.tex:39`
has the correct numbers. Fix belongs to docs node (N44 territory) — flagged Q-N43-README.

### sw precache vs dist — currently IN SYNC, detection ABSENT

Read-only replication of `generate-sw-precache.mjs` rules over the present `dist/`:

```
dist/sw.js exists, 9652 B; SHELL len 100; expected len 100; expected==SHELL True
suffix e3b30d83c8; recomputed (pre-cache needle restored) e3b30d83c8 match True
template has SHELL needle True, BUILD needle True; dist leftover __BUILD__ False, __ASTROLAB_SHELL__ False
```

So the built `dist/sw.js` on disk is exactly what the generator would produce now.
But `dist/` is untracked build output: drift is only observable by rebuilding
(overwrite) — there is no `--check` that can fail a CI job on a stale hand-edited
`dist/sw.js`, and `pages.yml` rebuilds from scratch so deployed output is regenerated
anyway. The template↔generator needle contract (`public/sw.js:2,4` ↔
`generate-sw-precache.mjs:21,33`) is enforced only at build time (exit 1 — honest).

### CI wiring — pipeline guards are manual-only

`.github/workflows/backend.yml` runs `pytest + ruff` only, triggered only by
`server/**, tests/**, pyproject.toml, src/**` paths (`:4-20`) — content/data changes
do not trigger it. `pages.yml` runs `npm ci && npm run build` on push to `main`
only (thus `generate-sw-precache` runs, nothing else). **No workflow runs**
check-docs, check-contrast, check-science, tess `--check`, check-exo, or any seed
drift check (none exists). Every green claim for these checks is a manual,
documented-in-`.tex` invocation — provenance.tex:147-154 lists them, but nothing
automates them.

## Evidence table — exact commands run (`nice -n19`, read-only)

| # | Command | Result |
|---|---|---|
| 1 | `node webapp/scripts/check-docs.mjs` (repo root) | exit 0, 16 ok, count agreement `(166)` |
| 2 | `node scripts/check-docs.mjs` (cwd `webapp/`, documented form) | exit 0, identical output |
| 3 | `node webapp/scripts/check-docs.mjs 99999` | **exit 1**, 4×FAIL on expected-count (failure not silenced when argv given) |
| 4 | `node webapp/scripts/check-contrast.mjs` | exit 0, 35 pairs ok (min ring 3.77 ≥ 3.00) |
| 5 | `node webapp/scripts/check-science.mjs` | exit 0, "Science regressions passed (18 assertions)" |
| 6 | `python3 webapp/scripts/check-exo-mass-radius.py` | exit 0, `6402 planets, canonical bytes, ordering ok` |
| 7 | `<.venv python> webapp/scripts/export-tess-slice.py --check` (bare, `provenance.tex:154`) | **exit 1**, `FileNotFoundError …/.worktrees/pwa-ipad/exoplanets/data/photometry/tess/L-98-59.json` traceback (line 344; defaults `:522-524` point at empty worktree gitlink dir) |
| 8 | `<.venv python> webapp/scripts/export-tess-slice.py --fits <main>/L-98-59.fits --sidecar <main>/L-98-59.json --ephemeris <main>/target_citation_ephemeris.ecsv --pscomp <main>/exoplanets_pscomp.ecsv --hostname "L 98-59" --out webapp/src/data/l98-59-s2.json --check` | exit 0, `check ok … (3579 bins, 3 folds)` — `--check` returns before any write (`:570-585`); N12/N13 concur |
| 9 | `<.venv python> webapp/scripts/export-tess-slice.py --help` | exit 0 |
| 10 | seed replication ×2 (importlib load of `scripts/seed_content.py`, `m.OUT=<tmp>`, `m.main()`) | byte-identical == committed, sha `c039cc8a…` (above) |
| 11 | sw replication (inline python3 implementing generator rules read-only) | SHELL 100 == expected; build hash `e3b30d83c8` recomputed == dist cache suffix (above) |
| 12 | `bash -n scripts/build-macos-dmg.sh scripts/push-both.sh scripts/test-macos-dmg.sh scripts/test-macos-wrapper.sh` | exit 0 |
| 13 | `bash scripts/push-both.sh` (bare) | exit 1 usage, before any git operation |
| 14 | `node scripts/qa-gate.mjs "true"` / `"false"` (cwd `webapp/`) | exit 0 PASS / **exit 1** FAIL |
| 15 | grep inventories: write calls, catch/exit patterns, script references in package.json/docs/CI, e2e `test(` counts (17 specs, 100 literal) | as tabled above |

Not run, with reason: `seed_content.py` direct (write mode, no `--check` exists —
replicated to tmp instead); `generate-sw-precache.mjs` (write mode — replicated
read-only instead); `check-weekly-review.mjs` (spawns Vite server); `design-v2-verify`
/ `layout-matrix` / `overlap-check` (need live `:5173`/`:4173` server + browser);
all `scripts/*.sh` beyond `bash -n` + bare push-both (install/build/push/mount);
pytest/vitest/playwright/full gates (prohibited); any network exporter (none of
the scoped scripts is a network fetcher — grep for `urllib/requests/fetch` over
`webapp/scripts/*.py`, `scripts/seed_content.py`, `*.mjs` found only localhost/
APOD string constants).

Interpreters: node v24.20.0; system `python3` 3.14.3 (seed replication, stdlib
only); tess checks used `/Users/dawe/Developer/AstroPhysics/.venv/bin/python`
(numpy/astropy present — full-args `--check` passed). The opencode
`astrophysics-check` interpreter from project memory does not currently exist
(`ls` measured: No such file) — flagged, not acted on.

## Patch sketch — offline-verifiable guards only (`patch.diff`, NOT applied, untested)

`patch.diff` (same directory) sketches two files, nothing else:

1. **`scripts/seed_content.py`** — `--check` mode + atomic write. Adds `import os`;
   in `main()`, after `sql` is built: if `--check` in argv, compare `sql.encode()`
   to committed bytes, print first-divergence size summary to stderr and return 1
   on mismatch / `seed check ok` + 0 on match, **never writing**; otherwise write
   via `OUT.with_suffix(“…<pid>.part”)` + `os.replace`. This makes the measured
   replication above a one-command gate (`nice -n19 <py> scripts/seed_content.py
   --check`) and removes the truncation window on the committed 429538 B artifact.
   Deliberately NOT in sketch: replacing `assert` with explicit raises (the `-O`
   vector) — that changes failure semantics and is flagged Q-N43-O instead.
2. **`webapp/scripts/generate-sw-precache.mjs`** — `--check` mode + atomic rename.
   Computes shell+build exactly as today; with `--check`, compares the generated
   string to current `dist/sw.js`, exits 1 with `SW precache drift…` without
   writing; otherwise writes to `sw.js.check-part` and `renameSync`s over
   `dist/sw.js`. Post-build check only (it validates generated-vs-committed-dist,
   it does not rebuild dist) — a rebuild-into-tmp variant is Q-N43-SWCHECK.

Explicitly NOT sketched (owned elsewhere): tess byte-strict `--check` + allowlist
+ header strictness (N13 §"Gaps to v3", incl. Q-N13-1/2); exo generator/TAP
recovery (N12 Q-N12-QUERY/ROUND/SHA); check-docs deriving the e2e count from
`playwright test --list` (needs a decision on the webServer-starting config —
`webapp/playwright.config.ts:15-20` starts vite even for listing); wiring any of
this into CI (Q-N43-CI); fixing the three always-exit-0 browser probes (promote
or archive — Q-N43-ORPHAN).

## Questions (flagged, never decided)

- **Q-N43-SEEDCHECK** — Adopt `--check` + atomic write for `seed_content.py`
  (patch sketch)? Should the double-run in `provenance.tex:139-140` be replaced
  by `--check` + `git diff`?
- **Q-N43-SWCHECK** — `generate-sw-precache --check` as post-build comparator
  (sketch), or check-by-rebuilding `dist/` into tmp (full build, slower,
  stronger)? CI `pages.yml` already rebuilds — is a committed-dist drift check
  even needed, or is build-time needle failure sufficient?
- **Q-N43-CI** — Wire check-docs / check-contrast / check-science / seed `--check`
  / tess full-args `--check` / check-exo into CI? Current `backend.yml` path
  filters (`:4-20`) exclude all content paths, so a workflow would need new
  triggers; tess `--check` additionally needs the `exoplanets` submodule inputs
  (Q-N13-3).
- **Q-N43-ORPHAN** — `design-v2-verify` / `layout-matrix` / `overlap-check` always
  exit 0 and swallow navigation errors; `check-science` / `check-weekly-review`
  are honest but unreferenced. Promote to real gates (fix exits, add refs) or
  archive as manual probes? Until decided, none of the five may be cited as a
  verification gate.
- **Q-N43-GEN** — Where are the generators for `particles.json` and
  `trappist1-b-fold.json`? Commit them (submodule or `webapp/scripts/`) with
  `--check`, or accept hand-maintained artifacts with checker-only guards
  (the exo-mass-radius pattern)?
- **Q-N43-README** — `supabase/README.md:20-24` counts stale (247→281 papers,
  114→117 glossary, 75→78 timeline, 204→208 quiz, 8→12 recent, 43→44 concept).
  Doc fix owned by N44; recorded here as measured drift no checker catches.
- **Q-N43-O** — `seed_content.py` validation is `assert`-based (`:190-217`) and
  silently vanishes under `python -O`. Forbid `-O` in docs, or convert to
  explicit `raise SystemExit`?
- **Q-N43-DMGVER** — `test-macos-dmg.sh` pins `0.2.0/0.2.1/beta.1` while
  `build-macos-dmg.sh` defaults to `0.1.0`. Single source for the version?
- **Q-N13-2** (carried, re-measured row 7) — bare documented tess `--check` still
  broken in worktree; fix defaults or fix `provenance.tex:154`. Decision N13's.
- **Q-N12-QUERY / Q-N12-ROUND / Q-SHA** (carried) — exo upstream still
  unverifiable; checker guards internal consistency only.

## Stop-rule assessment (roadmap N43)

No check was silenced, weakened, or skipped to reach green: every run above is
reported with its real exit code, the three always-exit-0 probes are reported as
findings rather than cited as passes, and the two write-mode generators were
verified by replication into tmp instead of being executed against the repo.
Pipeline verdict: **deterministic today wherever measured, atomic in only one
of three committed generators, drift-checked in none, and gated in CI by
nothing.** The `patch.diff` sketch closes the two cheapest holes (seed, sw)
without touching science, UI, or any Q-* decision.
