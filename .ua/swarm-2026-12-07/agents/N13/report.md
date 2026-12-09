# N13 audit — L 98-59 exporter v3 readiness (schema-2 artifact)

Worktree `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`, HEAD `139dce9`, clean at start.
Scope: `papers/astrophysics-roadmap.tex:109-110` (N13), `papers/astrophysics-provenance.tex`,
canonical `webapp/scripts/export-tess-slice.py`, artifact `webapp/src/data/l98-59-s2.json`.
Read-only audit; only this report written. No commits, no network exporter run (exporter is offline:
imports only `argparse/hashlib/json/sys/pathlib/numpy/astropy`, lines 18-26, no network tokens).

## Verdict

| Axis | Result |
|---|---|
| Artifact scope (b/c/d folds only) | **PASS** — folds exactly `L 98-59 b/c/d`; e/f in `vylouceni` as `no_transit_rv` |
| TRAPPIST-1 in artifact | **NONE FOUND** — 0 occurrences of `TRAPPIST/Trappist/trappist`; sole hostname `L 98-59` |
| TRAPPIST-1 risk in exporter | **HIGH latent** — generic args, no target allowlist; sibling TRAPPIST inputs exist (below) |
| Input hashes vs artifact `zdroje`/`product.sha256` | **PASS** — all 3 sha256 match local main-checkout inputs byte-for-byte |
| Determinism (today) | **PASS measured** — in-memory regeneration byte-identical to committed file (88528 B, sha256 `bfdc2143…`), stronger than `--check` |
| Determinism (contract) | **PARTIAL** — `--check` is deep-diff not byte-diff; argv/row order and library versions unpinned/unrecorded |
| Atomicity | **PASS pattern** — `.part` → `replace()` (587-589); `--check` never writes (570-585); no fsync, shared `.part` name |
| Verify-before-compute | **PARTIAL FAIL** — ephemeris loaded *after* series/stats computed; header fallback tautology (355-366); documented bare `--check` broken |
| Provenance per block (roadmap acceptance) | **PARTIAL** — `vylouceni` and fold-level fields carry no `prov`; quoted/numeric conflated inside blocks |
| Unit tests for exporter | **NONE** in worktree |

## Evidence table

| # | Claim checked | Evidence | Result |
|---|---|---|---|
| 1 | `schema==2`, `target=="L 98-59"` | artifact keys `schema,target,product,stats,series,ephemeris,folds,vylouceni`; value `2 / L 98-59` | PASS |
| 2 | Folds = b/c/d only | `folds[].pl_name = [L 98-59 b, c, d]`; periods 2.253114/3.6906764/7.450729 d | PASS |
| 3 | e/f excluded `no_transit_rv` | `vylouceni = e,f` each `duvod=no_transit_rv, chybejici=[pl_trandep,pl_trandur]`; pscomp rows for e/f have `"" ""` for dep/dur (local ECSV lines 512, 611) | PASS |
| 4 | No other planets/hosts | `planety[].hostname` set = `{L 98-59}`; 5 rows b/c/d/e/f | PASS |
| 5 | TRAPPIST scan | raw bytes count `TRAPPIST=Trappist=trappist=0` | PASS (artifact) |
| 6 | FITS sha in artifact | artifact `516d3ee2…ba8d4`; `shasum -a 256 …/tess/L-98-59.fits` identical; `fits_bytes 2004480` = file size | PASS |
| 7 | ECSV shas in `zdroje` | `target_citation_ephemeris.ecsv 35b4f6c2…` and `exoplanets_pscomp.ecsv 9303ab56…` both match `shasum` of main-checkout files | PASS |
| 8 | Depths vs catalog arithmetic | b 500.1−589.0=−88.9; c 1612.5−1486.0=126.5; d 1457.6−1445.0=12.6 — equals `delta_ppm` exactly; matches provenance.tex:119-126 table | PASS |
| 9 | Fold counts | `n_in/n_out` 324/982, 224/669, 101/301 (ratio ≈3 = window geometry); `sum(biny.body.n) == n_in+n_out` for all 3 (1306/893/402); 32 bins each, x sorted, `err_ppm>0` | PASS |
| 10 | Series internal | 3579 points, x strictly sorted, `y_min/y_max` recompute equal; `n_rows−n_flagged = 19737−2159 = 17578 = n_points_finite` | PASS |
| 11 | Round-trip canonical form | `json.dumps(loads(raw), separators=(",",":"))+"\n" == raw`; 88528 B, 1 line, trailing NL | PASS |
| 12 | Regeneration byte-identity | in-memory `build_artifact`+`dump_artifact` → 88528 B sha256 `bfdc214367edc1208294f763cdd20d2756828f674d47b9071e8f50bf6544852f` == committed | PASS |
| 13 | `--check` (full args) | exit 0: `check ok: … matches regenerated artifact (3579 bins, 3 folds)` | PASS |
| 14 | `--check` as documented (provenance.tex:154, bare) | fails: `FileNotFoundError …/.worktrees/pwa-ipad/exoplanets/data/photometry/tess/L-98-59.json` (submodule dir empty in worktree) | **FAIL (docs/defaults)** |
| 15 | gzip byte measure (roadmap verifier) | raw 88528 ✓ = tex:126. gzip: system `gzip -c` default **20450** (= tex:126); `gzip -9 -c` 20411; Python `gzip.compress` lvl9 20396, lvl6 20435. Method unstated in tex/exporter | PARTIAL — number reproducible only by guessing system gzip default |
| 16 | Offline exporter | no network imports/tokens (18-26) | PASS |

## TRAPPIST-1 exclusion — detailed finding

Artifact: clean (rows 4-5). Exporter: **no fail-closed guard**. Paths by which TRAPPIST-1 could enter
`l98-59-s2.json` in one mistaken invocation:

1. `--fits/--sidecar` accept any paths (526-527). Sibling inputs exist locally:
   `exoplanets/data/photometry/tess/TRAPPIST-1.fits` (11033280 B) + `TRAPPIST-1.json`
   (target `TRAPPIST-1`, TIC 278892590, sector 70) in the main checkout.
2. `--out` defaults to `l98-59-s2.json` (531) regardless of inputs — TRAPPIST data would overwrite the L 98-59 artifact.
3. `target` is copied from sidecar unverified: `"target": sidecar.get("target", "L 98-59")` (458). Nothing asserts
   `target/hostname/TIC == L 98-59 / 307210830`.
4. `--hostname` omitted → derived from ephemeris rows (149-157). This *does* fail closed for multi-host files
   (`SystemExit` unless exactly 1 hostname) — good. But explicit `--hostname "TRAPPIST-1"` folds TRAPPIST-1 happily.
5. Both source ECSVs contain 7 `TRAPPIST-1` rows each (grep count), so the hostname filter is the only barrier.
6. PSCOMP hostname filter (161) is a no-op when the pscomp file lacks a `hostname` column
   (`r.get("hostname")` → `None` accepted); matching then relies on `pl_name` alone.

Required v3 fix: hard allowlist verified **before compute** (sidecar `target`, TICID, hostname ∈
{`L 98-59`}), refuse everything else. Other targets need their own exporter/artifact, not this one.

## Schema-2 provenance audit (per provenance.tex field contract, lines 44-66)

Present and correct: `product.prov=quoted`, `stats.prov=numeric`, `series.prov=derived`,
`ephemeris.prov=quoted` (+ `zdroje` filename+sha256 per input), `folds[].biny.prov=derived`,
`folds[].hloubka.prov=numeric` (+ `metoda` string). Ephemeris uncertainties (`err1/err2`, asymmetric
kept), `disc_pubdate`, and `null` (never 0) for e/f `pl_imppar/pl_trandep/pl_trandur` are retained — good.

Gaps:

- **`vylouceni` has no `prov` at all** (objects: `pl_name/pismeno/duvod/chybejici`). Roadmap acceptance
  says "provenance per block". Panel badges it `derived` (TessLightCurvePanel.tsx:161) — artifact disagrees by omission.
- **Fold-level fields unmarked**: `period_d`, `t0_btjd` (quoted, ephemeris), `dur_h` (quoted, pscomp),
  `dur_d` (derived, h/24) sit outside `biny`/`hloubka` with no prov.
- **Block conflation**: `product` (quoted) contains computed `sha256`, `fits_bytes` (stat), `cadence_s`
  (derived from TIMEDEL). `hloubka` (numeric) contains quoted `catalog_ppm`. `planety` (quoted) merges
  ephemeris fields and PSComp fields (`pl_trandep/pl_trandur`) with no per-field source.
- **`delta_ppm` class conflict**: exporter puts it in `numeric` `hloubka` (321-330); panel badges Δ as
  `derived` (tsx:129). By provenance.tex classes, numeric − quoted = derived. One of them is wrong.
- **No reproduction block** (contract line 51): no exporter version/git hash, no Python/numpy/astropy
  versions, no command/argv, no sidecar filename or sidecar sha256 (sidecar itself is trusted for
  `mast_product/author/mission/flux_origin/time_format`), no output sha256/bytes. `schema:2` (457)
  is hard-coded — even a no-ephemeris run emits schema 2 with empty folds.
- **Dilution absent**: exporter never reads crowding keywords. FITS header (checked locally, read-only):
  `CROWDSAP=0.99693292`, `FLFRCSAP=0.93644184`, `NPIXSAP=20`, `TESSMAG=9.412`. Roadmap stop rule is
  "stop if dilution cannot be verified" — it *can* be verified from source, but the artifact doesn't,
  so a reader cannot check it. Depth−catalog deltas (−88.9/+126.5/+12.6 ppm) dwarf the 0.31% crowding
  term, but that argument is nowhere recorded.
- **Masks/quality only partially documented**: `hloubka.metoda` says other planets masked (depth only).
  `biny` bins are built **unmasked** (247-272 mask other planets only at 275-281 for depth counts) and
  `biny` has no mask field; equality `sum(body.n)==n_in+n_out` holds for this dataset only because no
  cross-transit point falls in another planet's ±2·dur window. Series quality filter is unstated in
  `series.y` — code computes series from finite-any-quality (390-428) but folds from finite+QUALITY==0
  (398-406). Sets coincide here (`stats` lacks `n_finite_q0`, conditional key at 453-454, and
  19737−2159=17578), so bytes are unaffected today; the schema must not rely on that coincidence.
  Bin edge convention (last bin inclusive, 253-254) and the rounded `bin_width_d/okno_d` (centers
  computed pre-rounding; recomputing edges from rounded descriptors is off by 1e-6 d) are undocumented.
- **Depth error model** (292-296): out-of-transit MAD only, applied to both in/out terms; no ephemeris
  uncertainty propagation, no systematics. Acceptable if labelled — currently only the panel caption
  (tsx:152-154) carries the formula; artifact `hloubka` has no err-method field.

## Determinism / atomicity / verify-before-compute (code audit)

Determinism — OK today, fragile contract:
- Compact dump + `"\n"` (497-498), ordered dict construction, explicit rounding (round6/round1/round4).
  Quoted planet floats are *not* rounded (good: `pl_orbpererr1=4e-07` would round6 to 0) and dumps via
  Python float repr — deterministic per CPython, but not pinned across versions.
- Order depends on inputs: planets = ephemeris row order (hashed in `zdroje`, so pinned by content);
  `zdroje` order is canonical (ephemeris files then pscomp files, 142-145) regardless of argv interleave.
- `--check` deep-diffs parsed JSON (501-518, 574-575): a pretty-printed or key-reordered committed file,
  or `1` vs `1.0`, passes. Byte-identity (row 12) is *not* enforced by the shipped check.
- `np.argsort` default (unstable) on times (393, 401): harmless for unique cadence stamps, undocumented.

Atomicity — PASS with minors: `.part` in same dir + `replace` (587-589); `--check` returns before any
write (570-585); `SystemExit` paths precede writes. Minors: no fsync (file/dir), fixed `.part` name
(concurrent runs clobber), orphan `.part` on write failure, `write_text` default encoding (artifact is
ASCII-safe here).

Verify-before-compute — PARTIAL FAIL:
- FITS sha256 (344-349) and header facts (359-366) verified before statistics — good.
- **Header fallback tautology** (355-358): `primary.get("TICID", sidecar[...])` — a missing header key
  silently takes the sidecar value and then "matches" it. Violates provenance.tex rule 9 (no value
  compared to itself). Same for SECTOR/ORIGIN/TIMEDEL.
- **Ephemeris loaded late** (432-436): `_load_planets` (ECSV hashing, parsing, duplicate checks — all
  `SystemExit`s) runs *after* full-resolution stats and series binning (388-430). No write happens
  before, so artifact integrity is safe, but ordering contradicts the canonical pattern.
- BJDREFI/TIMESYS gate (369-378) only when ephemeris/pscomp given; `int(bjdrefi_raw)` at 384 raises
  raw `TypeError` if header missing and no ephemeris. Bare documented `--check` (provenance.tex:154)
  also omits `--ephemeris/--pscomp/--hostname` entirely: in a populated checkout it would regenerate
  empty folds and report a misleading diff; in this worktree it crashes on the missing submodule file (row 14).
- Duplicate ephemeris/pscomp rows → `SystemExit` (166-167, 177-178) — good. Malformed float token →
  uncaught `ValueError` (116) — fails before write, but as traceback, not contract error.
- Exclusion precedence (202-212): `no_transit_rv` checked before `missing_ephemeris`; a planet missing
  both is reported only as `no_transit_rv`. Undocumented; e/f unaffected (they have ephemeris).

## Gaps to v3 (prioritised)

1. **[blocker-grade] Target allowlist** — fail closed unless sidecar target/TIC/hostname are L 98-59/307210830 (see TRAPPIST section).
2. **[must] Working documented `--check`** — either exporter defaults gain `--ephemeris/--pscomp/--hostname "L 98-59"`
   (paths relative to repo root/submodule) or provenance.tex:154 command lists full args; error for missing
   inputs must be a clean `SystemExit`, not traceback. Note worktree submodule is empty, so gate docs must
   state submodule-init / main-checkout input requirement.
3. **[must] Reproduction block in artifact** — `exporter {path, sha256 or git rev, python/numpy/astropy versions}`,
   `inputs.sidecar {file, sha256}`, `command` (argv, paths repo-relative), `output {bytes, sha256, gzip_bytes+gzip_method}`.
   No generated timestamp (contract line 51: excluded from deterministic diff).
4. **[must] Byte-strict `--check`** — compare `dump_artifact(regen)` bytes to committed bytes (report both
   sha256); keep deep-diff as the human-readable explainer.
5. **[must] Strict header presence** — require TICID/SECTOR/ORIGIN/TIMEDEL (and BJDREFI/TIMESYS always),
   `SystemExit` listing missing keys; no sidecar fallback. Validate sidecar required keys with `SystemExit`.
6. **[must] Move `_load_planets` before light-curve compute** (right after FITS header verify).
7. **[should] Complete prov coverage** — `vylouceni[].prov`, fold-level prov (or sub-objects
   `ephemeris_quoted`/`dur` split), `catalog_ppm` marked quoted, Δ marked derived consistently
   (fix exporter *or* panel — see Q-N13-7), product computed fields split or sub-marked.
8. **[should] Record dilution** — quoted `CROWDSAP/FLFRCSAP/NPIXSAP` (+ aperture) in `product.header`-style block;
   state whether PDCSAP correction is relied upon. Record `err` method string in `hloubka`.
9. **[should] Machine-readable masks/quality** — always emit `stats.n_finite_q0`; `series.quality` field stating
   the actual filter (unify series to finite+QUALITY==0: byte-identical for current data since sets coincide);
   `biny.mask` stating bins unmasked vs depth masked; document in/out windows numerically.
10. **[should] Atomicity hardening** — unique `.part` (pid), fsync file + dir, cleanup on exception.
11. **[should] gzip measure contract** — pick one method (see Q-N13-6), record in artifact `output` and tex.
12. **[should] Unit tests** (none exist): sha mismatch, header mismatch, missing header key, duplicate rows,
    TRAPPIST hostname refusal, wrong `--out` target refusal, `--check` byte-mismatch on pretty-printed artifact,
    no-write on `SystemExit`, vylouceni precedence. Synthetic mini-FITS+sidecar fixture.

## Minimal patch sketch (NOT applied, untested — for implementer)

```python
# after sidecar load + sha check (344-349), before fits.open compute:
EXPECTED = {"target": "L 98-59", "ticid": "307210830", "hostname": "L 98-59"}
if sidecar.get("target") != EXPECTED["target"] or str(sidecar.get("fits_ticid")) != EXPECTED["ticid"]:
    raise SystemExit(f"refusing non-L98-59 sidecar: target={sidecar.get('target')!r} tic={sidecar.get('fits_ticid')!r}")
# in _load_planets, after hostname resolution (152-157):
if hostname != EXPECTED["hostname"]:
    raise SystemExit(f"refusing hostname {hostname!r}; slice 2 is L 98-59 only (TRAPPIST-1 excluded)")

# strict headers (replace 355-366 fallbacks):
for key, hdu, want in (("TICID", primary, "fits_ticid"), ("SECTOR", primary, "fits_sector"),
                       ("ORIGIN", primary, "fits_origin"), ("TIMEDEL", lc, "timedel_d")):
    if key not in hdu: raise SystemExit(f"missing FITS header {key}")
# ...compare as today...

# move _load_planets call to just after header verify (before line 379 compute);
# add "prov": "derived" to vylouceni entries (226-233) and fold-level split;
# --check: also byte-compare dump_artifact(artifact).encode() vs args.out.read_bytes();
# write: tmp = out.with_suffix(suffix + f".{os.getpid()}.part"); write, flush, os.fsync, replace, fsync dir.
# artifact: schema stays bumped to 3 only with new blocks; add output{bytes,sha256} computed in main() post-dump.
```

Expected artifact impact: schema 2→3 bytes change (new blocks) even if science numbers identical;
verify no science-field drift via deep-diff old-vs-new excluding added keys.

## Blockers

- **Inputs not in worktree**: `exoplanets` is a submodule (gitlink `5277cc0f…`), empty dir in
  `.worktrees/pwa-ipad`; FITS (2004480 B), sidecar (967 B), ephemeris ECSV (3485 B), pscomp ECSV
  (1615497 B) exist only in main checkout. `--check` from a clean worktree clone is impossible today.
  (Sidecar/ECSVs are deliberately uncommitted; whether to commit minimal extracts is Q-N13-3.)
- **Dilution**: verifiable in FITS header (values above) — not a source blocker, an exporter gap.
- No other blockers: ephemeris/pscomp hashes verify, regeneration is byte-identical.

## Questions

- **Q-N13-1** Hard allowlist in exporter (L 98-59 only, fail closed) vs generic exporter + per-target config?
  Roadmap slice-2 scope implies hard allowlist here; TRAPPIST-1 would need a separate exporter/artifact.
- **Q-N13-2** Fix the documented command (provenance.tex:154 full args) or make exporter defaults complete
  (default ephemeris/pscomp/hostname)? Defaults still need the submodule populated — document that either way.
- **Q-N13-3** Commit the 967 B sidecar (and/or L 98-59-only ECSV extracts) for standalone `--check`?
  Extracts would change `zdroje` hashes and add a derived-step to provenance; submodule-init may be acceptable instead.
- **Q-N13-4** Dilution: record `CROWDSAP/FLFRCSAP` quoted only, or also assess/apply a correction when
  comparing depth vs catalog? (Science call — feeds N15.)
- **Q-N13-5** Unify series filter to finite+QUALITY==0 in v3 (byte-identical science for current data,
  proven by equal sets)? Recommended yes.
- **Q-N13-6** Canonical gzip measure: system `gzip -c` default (=20450, matches tex today) vs
  `gzip.compress(mtime=0, compresslevel=9)` (=20396, reproducible across machines)? Pick one; record method.
- **Q-N13-7** `delta_ppm` class: exporter `numeric` or panel `derived`? (By contract it's derived —
  numeric minus quoted.) Fix belongs to exporter and/or TessLightCurvePanel (N17) — who owns it?
- **Q-N13-8** Always-emit `n_finite_q0` (schema-stability break, absorbed by schema 3)? Recommended yes.

## Verification log (all `nice -n19`, read-only; exporter `--check` writes nothing by code inspection 570-585)

```
$ python webapp/scripts/export-tess-slice.py --fits …/tess/L-98-59.fits --sidecar …/tess/L-98-59.json \
    --ephemeris …/transits/target_citation_ephemeris.ecsv --pscomp …/transits/exoplanets_pscomp.ecsv \
    --hostname "L 98-59" --check
check ok: …/webapp/src/data/l98-59-s2.json matches regenerated artifact (3579 bins, 3 folds)   exit=0

$ python webapp/scripts/export-tess-slice.py --check        # bare, as in provenance.tex:154
FileNotFoundError: …/.worktrees/pwa-ipad/exoplanets/data/photometry/tess/L-98-59.json

# in-memory regeneration byte compare:
regen_bytes 88528  regen_sha256 bfdc214367edc1208294f763cdd20d2756828f674d47b9071e8f50bf6544852f
committed_bytes 88528  committed_sha256 bfdc214367edc1208294f763cdd20d2756828f674d47b9071e8f50bf6544852f
byte_identical True

$ shasum -a 256 L-98-59.fits target_citation_ephemeris.ecsv exoplanets_pscomp.ecsv
516d3ee2…ba8d4 / 35b4f6c2…8273 / 9303ab56…9de51e2   (identical to artifact product.sha256 / zdroje)

# gzip sizes on committed artifact: system gzip -c = 20450 | gzip -9 -c = 20411 |
# python gzip.compress lvl9 = 20396, lvl6 = 20435 | raw = 88528
```

Stop-rule assessment (roadmap N13): ephemeris **verified** (hashes + byte-identical regen); dilution
**verifiable from FITS header but unrecorded** — v3 must record it before claiming provenance-complete.
No science numbers were re-derived independently (that is N15's route); internal arithmetic checks above all pass.
