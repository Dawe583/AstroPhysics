# Exoplanet research and first system panel hand-off — 2026-11-25

The approved nearby-system research slice and the first evidence-backed exoplanet-system panel are implemented, verified locally, and published to GitHub. GitLab publication for the two nested repositories is blocked by authentication, not by code.

## Claims and evidence

| claim | evidence |
|---|---|
| Five target systems are documented with provenance and unknowns | `exoplanets/notes/target-systems/`, six files; PR https://github.com/Dawe583/AstroPhysics-exoplanets/pull/1 |
| Archive citation/ephemeris slices exist for 22 planets | `target_citation_ephemeris.ecsv`, `target_citation_refs.ecsv`, provenance JSON; tests 12/12 |
| One real TESS light curve was downloaded and verified | TRAPPIST-1, TIC 278892590, Sector 70, obsid 191170040, sha256 `c4b09aa5573fdb680249c0e71ac7b42f58b6680de82b4bec3441a63a13bcbf60`; tests 13/13 |
| The first panel exposes archive-backed system data | `POST /api/exo/system`, `GET /api/exo/systems`; endpoint tests 52/52; PR https://github.com/Dawe583/Project_String/pull/2 |
| The panel contract is browser/UI tested | `tests/exo-system-panel.mjs`, 50/50 |
| The astro-studio gate is green locally | `run_all.py`: 677/677 in 30–39 s |
| Claim-count consistency is green | `checks/verify_claims.py`: pass, 69 claims already aligned plus 2 explicitly out of scope |

## Important scientific result

A live MAST retrieval and fold was executed against TRAPPIST-1 b, Sector 70: 4,786 returned samples after decimation, 20/20 fold bins filled. Published depth is 0.7378%, depth derived from radii is 0.73674%, but the naive published-ephemeris fold recovered **−0.895 ± 0.264%**. This is not evidence of a negative transit; it is evidence that the naive fold is not yet a valid measurement, plausibly because ephemeris extrapolation to Sector 70, stellar activity/flares, systematics, and decimation dominate. The panel must report that honestly rather than claim a recovered transit.

## Decisions

- The 11 MiB FITS file is **not committed**. It stays as a local ignored artifact; `fetch_tess.py`, sidecar provenance, hashes, and `EVIDENCE.md` reproduce it.
- Target-system notes use archive-adopted references only. No discovery bibcode or paper claim was invented; ADS/paper reading remains future work.
- PWA convergence is planned in `.ua/pwa-convergence-plan.md`; no large rewrite was started.

## Blockers and risks

- GitLab pushes for `AstroPhysics-exoplanets` and `Project_String` failed with `HTTP Basic: Access denied`. GitHub pushes and PRs succeeded. Credentials/repo permissions need user intervention; do not bypass.
- Browser verification through Playwright MCP was unavailable because `chrome-for-testing` is not installed. API/runtime verification passed; visual browser verification remains open.
- `TRAPPIST-1.fits` is local ignored data. Fresh clones must rerun `fetch_tess.py` for the real-product test.

## Reproduction

```bash
~/Developer/AstroPhysics/.venv/bin/python exoplanets/tests/test_target_ephemeris.py
~/Developer/AstroPhysics/.venv/bin/python exoplanets/tests/test_tess_download.py
~/Developer/AstroPhysics/.venv/bin/python exoplanets/tests/test_trajectory.py
cd astro-studio && ~/Developer/AstroPhysics/.venv/bin/python run_all.py
cd astro-studio && node tests/exo-system-panel.mjs
```
