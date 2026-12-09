# N16 — Primary-source re-verification sample (read-only)

- Node: N16 per `papers/astrophysics-roadmap.tex:118-119` (provenance engineer;
  deps N02, N03; acceptance: "no quoted number accepted without verbatim
  source; source scope checked; failures reported"; stop: "stop when source
  requires authenticated or state-changing access" — not triggered).
- Contract applied: `papers/astrophysics-provenance.tex` — L34 (`quoted`
  requires URL, exact quotation, verbatim match check), L42 ("A page being
  reachable does not verify content"), L60 ("Every quoted number can be found
  verbatim in its named source section"), L62 (contested items not flattened).
- Worktree: `.worktrees/pwa-ipad`, HEAD `cd4e945`, clean at audit start.
- Prior flags carried in: N06 D1 (`planck-2018` yr 2020), N06 D5
  (`gaia-dr4-2026` superlative vs `gaia-bh3`), N08 blockers (GWOSC snapshot),
  N11 (5 DM limit arXiv abs), N09 F2 (Tong ~44 / Ray ≳57, arXiv:2509.04151 +
  arXiv:2510.18867).
- Method: every app value below was read at HEAD; every primary value was
  fetched this session with the webfetch tool only (arXiv abs pages,
  gwosc.org, cosmos.esa.int / wiki.cosmos.esa.int). No shell web access, no
  numbers from memory. Unreachable = BLOCKER with exact URL + error (§7).
- Terminal state: **complete as re-verification sample**. No source edited,
  no `patch.diff` (the open items are Q-* decisions, §6 — patching numbers
  here would decide them). Nothing committed/pushed; no gates/server run.

## 1. Evidence table — (1) Five DM limit papers (from N11 report §3.3)

App surface: `webapp/src/data/recent-results.json` (DM rows L75-109) plus the
condensed glossary/quiz repeats noted in the last row.

| ID | App (file:line + value) | Primary fetched (URL + verbatim quote) | Verdict |
|---|---|---|---|
| DM-LZ-1 | `recent-results.json:77-78`: "expozice 4,2±0,1 t·rok (280 live days); SI vyloučení 2,2×10⁻⁴⁸ cm² @ 90 % CL pro 40 GeV/c² (medián citlivosti 5,1×10⁻⁴⁸)" | `arxiv.org/abs/2410.17036`: "total exposure of 4.2±0.1 tonne-years from 280 live days"; "for masses ≥9 GeV/c². The strongest SI exclusion set is 2.2×10⁻⁴⁸ cm² at the 90% confidence level and the best SI median sensitivity achieved is 5.1×10⁻⁴⁸ cm², both for a mass of 40 GeV/c²." | **MATCH** |
| DM-LZ-2 | `recent-results.json:78`: "limit platí pro standardní halo model" | Same abstract: no halo-model sentence (quote in DM-LZ-1 is the abstract's full limit statement) | **DRIFT** (abstract-silent, not contradicted; = N11 Q-N11-2) |
| DM-XEN-1 | `recent-results.json:86-87`: "expozice 3,1 t·rok; SI minimum 1,7×10⁻⁴⁷ cm² @ 90 % CL pro 30 GeV/c²; nejlepší medián citlivosti 1,4×10⁻⁴⁷ @ 41 GeV/c²", masses above 10 GeV/c² | `arxiv.org/abs/2502.18005`: "total exposure of 3.1 tonne-years"; "for WIMP masses above 10 GeV/c² with a minimum of 1.7×10⁻⁴⁷ cm² at 90% confidence level for a WIMP mass of 30 GeV/c². We achieve a best median sensitivity of 1.4×10⁻⁴⁷ cm² for a 41 GeV/c² WIMP." | **MATCH** |
| DM-PXSTD-1 | `recent-results.json:95`: "1,54 t·rok standard (1,6×10⁻⁴⁷ cm² @ 40 GeV)" (no CL in app text) | `arxiv.org/abs/2408.00664`: "With a total exposure of 1.54 tonne·year"; "The lowest 90% confidence level exclusion on the spin-independent cross section is 1.6×10⁻⁴⁷ cm² at a dark matter mass of 40 GeV/c²." | **MATCH** (numbers) / **DRIFT** (90% CL dropped in app — completeness, cf. N11 patch sketch still unapplied at `cd4e945`) |
| DM-PXLIGHT-1 | `recent-results.json:94-95`: "nejpřísnější SI limit při nízkých hmotnostech (1,1×10⁻⁴³ cm² při 3 GeV)"; "nízkohmotnostní režim 2,5–5,0 GeV/c²: SI limit 1,1×10⁻⁴³ cm² při 3 GeV/c²" | `arxiv.org/abs/2507.11930`: "We establish the most stringent constraints on spin-independent dark matter-nucleon interactions within a mass range of 2.5 to 5.0 GeV/c²"; "Their corresponding limits at 3 GeV/c² are 1.1×10⁻⁴³, 1.6×10⁻³⁸, and 5.6×10⁻³⁷ cm², respectively." | **MATCH** (superlative stays range-scoped as in abstract) |
| DM-PXLIGHT-2 | `recent-results.json:96-99`: `source`/`url` name only `arXiv:2408.00664`; 2507.11930 appears only inside `uncertainty` prose | Both abstracts fetched above; the row merges two papers into one source field | **DRIFT** (provenance scope, internal; = N11 Q-N11-3; CL + halo absent from light abstract and from app — consistent silence, completeness blocker stands) |
| DM-ADMX-1 | `recent-results.json:103-105`: "DFSZ citlivost, hmotnosti 3,27–3,34 μeV vyloučeny @ 90 % CL (standardní halo model, ρ = 0,45 GeV/cm³, 100 % axionů)" | `arxiv.org/abs/2408.15227`: "This work excludes (with a 90% confidence level) DFSZ axions with masses between 3.27 to 3.34 μeV, assuming a standard halo model with a local energy density of 0.45 GeV/cm³ made up 100% of axions." | **MATCH** (complete: mass/model/CL/halo) |
| DM-COND-1 | Condensed repeats: `glossary.ts:280` + `:361` LZ 2.2×10⁻⁴⁸ @90% 40 GeV/c²; `glossary.ts:283` ADMX 3.27–3.34 μeV @90% SHM ρ=0.45; `quizbank.ts:123` LZ + ADMX clauses | Same quotes as DM-LZ-1 / DM-ADMX-1 | **MATCH** on numbers; halo condition dropped on the LZ glossary/quiz repeats (N11 §3.4 loss-on-reuse, unchanged) |

## 2. Evidence table — (2) GW250114 SNR, GWOSC primary attempt

App: `webapp/src/data/gw-events.json:1` (single-line file) row
`GW250114_082203`: `snr: 78.6, far: 1e-05, pastro: 0.99, m1: 33.76 (+1.28/−0.90),
m2: 32.26 (+0.95/−1.47), mc: 28.71, dl: 405 (+84/−73), z: 0.09, mf: 62.9,
cat: GWTC-5.0`. App disclosure: `recent-results.json:59-60` carries the rival
value 76,9 with an `UNVERIFIED-WEB` label.

| ID | App (file:line + value) | Primary fetched (URL + verbatim quote) | Verdict |
|---|---|---|---|
| GW-1 | `gw-events.json:1`: `snr: 78.6` | `gwosc.org/eventapi/json/GWTC-5.0/GW250114_082203/v2/`: `"network_matched_filter_snr": 78.6` (event top level); `gwosc.org/eventapi/html/GWTC/` table (header "Network SNR", note "Values in the table below are from the Default SEARCH and Default PE cases"): "GW250114_082203 … 33.76 +1.28 −0.90 \| 32.26 +0.95 −1.47 \| 78.6 \| 405 +84 −73 ‖ … \| 62.9 +1.0 −1.1" | **MATCH** (masses/distance/final mass also MATCH) |
| GW-2 | `recent-results.json:59`: "síťové SNR 76,9 (GWTC-5.0 dle W7-X02)" | `arxiv.org/abs/2605.27225` (GWTC-5.0 paper, fetched): "5 binary-black-hole signals have network signal-to-noise ratio exceeding 30, with a maximum to date of 76.9 for GW250114_082203." | **MATCH vs the paper abstract** — but see GW-4 |
| GW-3 | `gw-events.json:1`: `far: 1e-05, pastro: 0.99` as bare points | Event page `gwosc.org/eventapi/html/GWTC-5.0/GW250114_082203/v2/`: MBTA block "far (1/yr) \| ≤ 0.000010", "p_astro \| ≥ 0.99"; per-event JSON stores bare `1e-05` / `0.99` | **DRIFT** (censoring ≤/≥ flattened; confirms N08 gap 4 / Q-GW-FAR-CAP suspicion) |
| GW-4 | App carries both 78,6 (`gw-events.json`) and 76,9 (`recent-results.json:59-60`), no pipeline label on either | GWOSC event page lists four search pipelines, none at 76.9: CWB "network_matched_filter_snr \| 72.8", gstlal "76.6", MBTA "78.6", pycbc "77.7" | **DRIFT** (two primaries disagree; the paper abstract names no pipeline, GWOSC top-level/default is MBTA 78.6 — which definition the app intends is undecided, Q-N16-GW-SNR) |

Note: the displacement is now fully sourced on both sides — this closes
N08's "GWOSC snapshot blocked" for this event (the collective JSON URL still
404s, §7; the per-event JSON and HTML portal worked).

## 3. Evidence table — (3) Planck 2018 release year

App: `timeline.ts:267-272` — `"id": "planck-2018", "year": 2020, "decade": 2020`,
text "H0 = 67.36 ± 0.54, Omega_m = 0.3153, t0 = 13.80 Gyr";
`paper-catalog.json:1037-1055` — arXiv:1807.06209, `"year": 2018`,
annotation "H0 = 67,4 ± 0,5 km/s/Mpc, Ωm = 0,315 ± 0,007 a σ8 = 0,811 ± 0,006".

| ID | App (file:line + value) | Primary fetched (URL + verbatim quote) | Verdict |
|---|---|---|---|
| PL-1 | Timeline id `planck-2018`; catalog `"year": 2018` (`paper-catalog.json:1047`) | `arxiv.org/abs/1807.06209`: "Title: Planck 2018 results. VI. Cosmological parameters"; "[Submitted on 17 Jul 2018"; `wiki.cosmos.esa.int/planck-legacy-archive/.../Cosmological_Parameters`: heading "2018 Cosmological parameters and MC chains", "The 2018 cosmological parameter results explore a variety of cosmological models" | **MATCH** (2018 = series/release label + submission) |
| PL-2 | Timeline `"year": 2020` (`timeline.ts:268`) | Same abs page: "Journal reference: A&A 641, A6 (2020)"; `cosmos.esa.int/web/planck`: table row "Planck 2018 results. VI. Cosmological parameters \| 2020, A&A, 641, A6" and news "11 September 2020: Today Astronomy & Astrophysics has published a Special Issue dedicated to the Planck 2018 results" | **MATCH** (2020 = journal publication) |
| PL-3 | id-suffix (2018) ≠ year field (2020) in one entry, referent unstated | PL-1 + PL-2 quotes: both years are primary, for different events | **DRIFT** (internal inconsistency only; which year the timeline convention means is Q-N16-PLANCK, extends Q-N06-01) |
| PL-4 | Catalog numbers (`paper-catalog.json:1054`): H0 67,4±0,5; Ωm 0,315±0,007; σ8 0,811±0,006 | Abs abstract: "Hubble constant H_0 = (67.4±0.5)km/s/Mpc; matter density parameter Ω_m = 0.315±0.007; and matter fluctuation amplitude σ_8 = 0.811±0.006" | **MATCH** |
| PL-5 | Timeline numbers (`timeline.ts:272`): H0 = 67.36 ± 0.54, Omega_m = 0.3153, t0 = 13.80 Gyr | Same abstract gives the rounded set in PL-4 and no t0; no 67.36 / 0.3153 string in the fetched abstract | **DRIFT** (abstract-scope: timeline values presumably from paper tables — unreachable from the abstract, §7; not falsified) |

## 4. Evidence table — (4) Gaia BH3, (5) Gaia DR4

App: `timeline.ts:324-325` (`gaia-bh3-2024`): "32.70 ± 0.82 solar masses
(period 11.6 years, 590 pc) — the most massive stellar-origin black hole known
in the Galaxy"; `paper-catalog.json:5269`: same numbers scoped "při objevu"
(at discovery) + "Rekord překonává až Gaia DR4 (2026)"; `timeline.ts:360`
(`gaia-dr4-2026`): "adds 23 dormant stellar-mass black holes over five solar
masses; the most massive reaches 37 solar masses and the closest sits about
650 light-years away, paired with a white dwarf." `provenance.tex:129`
already scopes the superlative and flags DR4 for primary-check — done here.

| ID | App (file:line + value) | Primary fetched (URL + verbatim quote) | Verdict |
|---|---|---|---|
| BH3-1 | `timeline.ts:325` + `paper-catalog.json:5269`: 32.70 ± 0.82 M☉, 11.6 yr, 590 pc | `arxiv.org/abs/2404.10486`: "implies the presence of a 32.70 ± 0.82 M⊙ BH in a binary system with a period of 11.6 yr"; "an old, very metal-poor giant of the Galactic halo, at a distance of 590 pc" | **MATCH** (exact) |
| BH3-2 | Catalog superlative `paper-catalog.json:5269`: "nejtěžší známá hvězdná černá díra Galaxie při objevu" | Same abstract: "The BH in the Gaia BH3 system is more massive than any other Galactic stellar-origin BH known thus far." | **MATCH** ("thus far" = při objevu) |
| BH3-3 | Timeline superlative `timeline.ts:325`: present-tense "the most massive stellar-origin black hole known in the Galaxy" (no date scope) | Same "known thus far" quote (2024) + DR4 story below: "Gaia BH15 beats that with a weight of 37 solar masses" | **DRIFT** (scope dropped; superlative now superseded — N06 D5 confirmed from primary) |
| DR4-1 | `timeline.ts:360`: "23 dormant stellar-mass black holes" | `cosmos.esa.int/web/gaia/dr4-black-holes` (Published 02/12/2026): "Gaia finds in total 23 new black holes"; table "New Gaia black holes (from binary systems) \| 23"; "All of them are dormant." | **MATCH** |
| DR4-2 | `timeline.ts:360`: "the most massive reaches 37 solar masses" | Same page: "Gaia BH15 beats that with a weight of 37 solar masses"; "37.4 times the mass of the Sun, that's the weight of the heaviest stellar black hole in the Milky Way. Gaia Black Hole 15 (Gaia BH15)" | **MATCH** (37 = rounded 37.4) |
| DR4-3 | `timeline.ts:360`: "the closest sits about 650 light-years away, paired with a white dwarf" | Same page: "At a distance of 650 light-years (~200pc), the new closest known black hole to Earth is found. Gaia black hole 21 (Gaia BH21)… Its companion is a white dwarf" | **MATCH** |
| DR4-4 | `timeline.ts:360`: "over five solar masses" (all 23) | Same fetched story: no such bound stated for the binary discoveries (the 3.5 M☉ figure on the page is a microlensing *candidate*, a different set) | **UNREACHABLE** (§7; not contradicted — paper-body check needed) |
| DR4-5 | App BH3 mass stays 32.70 everywhere (`timeline.ts:325`, `paper-catalog.json:5269`) | DR4 story: "Gaia Data Release 4 also slimmed down Gaia BH3 to a weight of 31 solar masses." / "It's mass is now refined to 31 solar masses." | **DRIFT** (2024 value still MATCH vs its own paper, BH3-1; a newer primary value now exists — update-or-scope decision is Q-N16-BH3) |

## 5. Evidence table — (6) Tong / Ray PISN edges vs catalog annotations

App: `paper-catalog.json:4491` (Tong): "spodní hrana párově-instabilitní
mezery ~44 M☉ (sekundární hmotnosti, 90 %), silně citlivá na S-faktor reakce
¹²C(α,γ)¹⁶O"; `:4509` (Ray): "žádný ostrý pokles v 40–50 M☉, PISN cutoff
≥57 M☉"; `recent-results.json:68` carries the fuller intervals.

| ID | App (file:line + value) | Primary fetched (URL + verbatim quote) | Verdict |
|---|---|---|---|
| TONG-1 | `paper-catalog.json:4491`: ~44 M☉, secondary masses, 90%; `:68` recent-results: "≈ 44 (+5/−4) M☉ … (90% věrohodnost), S-faktor … při 300 keV = 260 (+190/−108) keV·b" | `arxiv.org/abs/2509.04151`: "with a lower boundary of 44₋₄⁺⁵ M⊙ (90% credibility)"; "it appears unambiguously in the distribution of secondary masses m₂"; "constrains the S-factor for ¹²C(α,γ)¹⁶O at 300keV to 260₋₁₀₈⁺¹⁹⁰ keV barns" | **MATCH** (all numbers; app +5/−4 is the same interval) |
| RAY-1 | `paper-catalog.json:4509`: no sharp drop 40–50 M☉, PISN cutoff ≥57 M☉; `recent-results.json:68`: "≥ 57 (+17/−10) M☉" | `arxiv.org/abs/2510.18867`: "there is no evidence of a sharp drop-off in the spectrum of black hole masses near ~40-50M⊙"; "We constrain the lower bound on the location of a possible PISN cutoff still allowed within measurement uncertainties to be (57⁺¹⁷₋₁₀M⊙)" | **MATCH** (catalog drops the +17/−10 decoration, keeps the ≥ bound — completeness note only) |
| TONGRAY-1 | Both catalog rows carry `"contested": true` (`:4493`, `:4511`) and cross-reference each other | Abstracts are mutually opposed on the same GWTC-4 sample (quotes above); Tong abstract also states the theory range "between ~50--130 M⊙" | **MATCH** (contested pairing is faithful; note the 50–130 theory sentence in Tong's abstract is the only in-sample trace for the old glossary edges — glossary/quiz surfaces are outside this sample, N09 F2 disposition unchanged) |

## 6. Q-* flags (never decided here)

- **Q-N16-GW-SNR** (extends N08 Q-GW-SNR250114): GWOSC default/MBTA says
  78.6, the GWTC-5.0 paper abstract says 76.9, no pipeline named for 76.9.
  Coordinator: pick the presented definition (pipeline-labelled), or present
  both labelled. `gw-events.json` HOLD (78.6) is now primary-backed, not
  arbitrary. Includes Q-GW-FAR-CAP rendering (≤/≥ vs bare values, GW-3).
- **Q-N16-PLANCK** (extends Q-N06-01): timeline convention — release/label
  year 2018 vs journal year 2020; catalog already uses 2018. Either choice
  needs the seed regen noted by N06; PL-5's table-level numbers (67.36±0.54,
  0.3153, t0=13.80) need paper-table provenance if kept.
- **Q-N16-BH3**: timeline superlative scope (BH3-3) and DR4-refined BH3 mass
  31 M☉ (DR4-5): update BH3 entries, scope them "at discovery (2024 paper)",
  or both? Catalog already scopes; timeline does not.
- **Q-N16-DR4-MIN**: "over five solar masses" (DR4-4) — verify in the Mazeh
  et al. DR4 dormant-BH paper body or drop the bound from the timeline text.
- Inherited, still open, not decided: Q-N11-2 (LZ halo from paper body),
  Q-N11-3 (PandaX-light CL + dual-source schema). DM-PXSTD-1 CL omission is
  the same one-line fix N11 sketched; still unapplied at `cd4e945`.
- Untouched standing items (Q-COPY*, Q-DEL, Q-VERCEL, Q-PUSH, Q-PENTAD):
  none decided or needed here.

## 7. Blockers / unreachable log (exact URLs + errors)

- **B-N16-1 (GWOSC collective JSON, non-blocking):**
  `https://gwosc.org/eventapi/json/GWTC-5.0/confident/` →
  `StatusCode: non 2xx status code (404 GET https://gwosc.org/eventapi/json/GWTC-5.0/confident/)`.
  Workaround succeeded: HTML portal `https://gwosc.org/eventapi/html/GWTC/`
  and per-event JSON `https://gwosc.org/eventapi/json/GWTC-5.0/GW250114_082203/v2/`.
- **B-N16-2 (DR4 ">5 M☉" bound):** fetched
  `https://www.cosmos.esa.int/web/gaia/dr4-black-holes` in full; the bound is
  absent from that text → DR4-4 UNREACHABLE-from-fetched-primary. No value
  invented.
- **B-N16-3 (Planck timeline precision):** `https://arxiv.org/abs/1807.06209`
  abstract fetched in full; 67.36±0.54 / 0.3153 / t0=13.80 absent from it
  (PL-5). Paper-table fetch was outside the abs-page sample.
- **B-N16-4 (DM halo parameters):** LZ/XENONnT/PandaX abstracts fetched in
  full; halo parameters (ρ₀/v₀/v_esc) absent → DM-LZ-2 DRIFT stands until a
  body fetch (N11 B-N11-2, unchanged).

## 8. Retrieval log (webfetch only, this session)

OK: arxiv.org/abs/{2410.17036, 2502.18005, 2408.00664, 2507.11930,
2408.15227, 2404.10486, 1807.06209, 2509.04151, 2510.18867, 2605.27225};
gwosc.org/eventapi/ (portal shell), /eventapi/html/GWTC/ (391-event table,
GW250114 row), /eventapi/html/allevents/ (671 events, both versions),
/eventapi/html/GWTC-5.0/GW250114_082203/v2/ (pipeline blocks),
/eventapi/json/GWTC-5.0/GW250114_082203/v2/ (JSON);
cosmos.esa.int/web/gaia/data-release-4, /web/gaia/dr4-black-holes;
wiki.cosmos.esa.int/planck-legacy-archive/index.php/Cosmological_Parameters;
cosmos.esa.int/web/planck. FAIL: gwosc.org/eventapi/json/GWTC-5.0/confident/
→ 404 (B-N16-1).

## 9. Verification performed by this node

- Read roadmap N16 (`astrophysics-roadmap.tex:118-119`), full
  `astrophysics-provenance.tex` (validation L55-66 applied), and prior
  reports N06 (§D1/§D5), N08, N09 (§F2), N11 (§3.3) in this worktree.
- Read/grepped every app surface quoted above at `cd4e945`
  (`recent-results.json`, `timeline.ts:267-272,324-325,360`,
  `paper-catalog.json:4491,4509,5269,1037-1055`, `gw-events.json:1`,
  `glossary.ts:280,283,361`, `quizbank.ts:123`).
- Fetched every primary in §8 and compared number-by-number (§§1-5);
  verdict tally: MATCH 13 rows (DM-LZ-1, DM-XEN-1, DM-PXSTD-1-num,
  DM-PXLIGHT-1, DM-ADMX-1, GW-1, GW-2, PL-1, PL-2, PL-4, BH3-1, BH3-2,
  DR4-1/2/3, TONG-1, RAY-1, TONGRAY-1) — row count >13 because several rows
  carry 2-4 claims; DRIFT 7 (DM-LZ-2, DM-PXSTD-1-CL, DM-PXLIGHT-2, GW-3,
  GW-4, PL-3, PL-5, BH3-3, DR4-5); UNREACHABLE 1 (DR4-4).
- Not run (forbidden by task): build, tests, seed regen, servers, full
  gates. No claim of a green anything is made. No `patch.diff`: every
  proposed change above is gated on a Q-* in §6.
