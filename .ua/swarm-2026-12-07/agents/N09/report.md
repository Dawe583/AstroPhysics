# N09 — Black-hole science matrix audit

- Node: N09 (roadmap `papers/astrophysics-roadmap.tex:97-98`), owner: BH verifier (read-only child)
- Worktree: `.worktrees/pwa-ipad`, HEAD at audit start `fe554ab`; dirty pre-existing: `?? .ua/swarm-2026-12-07/agents/N30/` (foreign, untouched)
- Inputs read: skill `~/.claude/skills/astrophysics-black-holes-wormholes/SKILL.md`;
  `webapp/src/lib/astro/blackholes.ts`, `compact.ts`, `constants.ts`;
  surfaces: `webapp/src/lib/learn/glossary.ts`, `timeline.ts`, `quizbank.ts` (BH cards),
  `webapp/src/lib/studio/presets.ts`, `webapp/src/components/viz/StudioCharts.tsx`,
  `webapp/src/components/lab/WorkbenchCalcs.tsx`, `webapp/src/data/gw-events.json`,
  `webapp/src/data/paper-catalog.json`, `webapp/src/lib/astro/gwCatalog.ts`,
  `webapp/src/lib/astro/__tests__/compact.test.ts`
- Dependency: roadmap declares N04. `.ua/swarm-2026-12-07/agents/N04/` contains only
  `patch.diff`, no `report.md` — contested status below is taken from the baseline catalog
  `contested` flags/annotations directly, and must be re-checked if N04 changes them.
- Effects: none. No source edits, no tests/gates/server run (per node instructions);
  numeric spot-checks replicated in Python with the constants copied from
  `blackholes.ts`/`compact.ts` are verification arithmetic only — every formula below
  cites the module function that owns it, nothing was re-derived for the app.
- Trace rule applied (task): a number is **traced** iff it (a) follows from
  `blackholes.ts`/`compact.ts` (incl. `constants.ts` M☉), or (b) appears in a
  `paper-catalog.json` annotation. "Untraceable" means *untraceable under this rule*,
  not "false" — several items below are probably true but have no trace in-repo.
- Terminal state: **complete (audit)**; findings F1–F9, of which only traced text/domain
  fixes are sketched in `patch.diff`. Open decisions flagged Q-*, none decided here.

## Verdict summary

| # | Finding | Severity | Patch? |
|---|---|---|---|
| F1 | Retrograde spin silently wrong: `iscoRadiusOverM` is even in a*, `bptEfficiency` clamps to [0, 0.9998]; Studio chart plots a fake flat retrograde segment | **High** | Chart domain only; module decision = Q-ISCO-DOMAIN |
| F2 | Pair-instability gap edges 50–130 M☉ (glossary) / ~50–~120 M☉ (quiz) untraceable; GW190521 discovery (85/66) vs GWTC-2.1 (98.4/57.2) numbers used without version labels | **High** | Yes — traced replacements (Tong ~44 vs Ray ≥57, both contested) |
| F3 | Schwarzschild-only scope missing on photon sphere / ISCO preset / Workbench `BlackHoleCalc` | Med | Yes — "(a* = 0)" qualifiers |
| F4 | Timeline EHT/Gaia-DR4 numbers untraceable to catalog; Gaia BH3 superlative stale in present tense | Med | Superlative scope only; rest = Q-TIMELINE-PROV (N06/N16) |
| F5 | TOV: skill gotcha is **stale** — app is now consistent (2.0–2.3, EOS); remaining gaps: glossary has no EOS caveat, `overTOV` verdict string lacks it; `gwCatalog` NS cut = 3 classifies 2.6 M☉ differently | Med | Text caveats only; cut = Q-GW-NSCUT (N08) |
| F6 | `gw-events.json` GW190521 note states gap membership unconditionally while edges are contested (O6-10) | Med | No (single-line JSON; optional note sketched in text) |
| F7 | Hawking thermodynamics numbers all trace (61 nK, 2×10⁶⁷ yr, ρ(10 M☉)); one unit slip: entropy "bits" vs S/kB | Low | Yes — bits value |
| F8 | `presets.ts` duplicates `blackholes.ts`/`compact.ts` formulas+constants instead of importing; two verify rows are tautologies/hardcoded-ok | Low | No (refactor = N23 scope) |
| F9 | `AgnCalc` hardcodes η = 0.1 in Salpeter time while copy says spin sets efficiency; η not disclosed in result | Low | Disclosure text; slider = Q-AGN-ETA |

## F1 — ISCO / spin efficiency: retrograde domain is false (High)

Traced anchors (all reproduced from `compact.ts` functions):

- `iscoRadiusOverM(0) = 6.000000` (M units) = 3·r_s ✓ (`compact.test.ts:13` expects 6).
- `iscoRadiusOverM(0.998) = 1.236971` ✓ (test range 1.23–1.25, `compact.test.ts:17-20`).
- `bptEfficiency(0) = 0.0571909584` = 1−√(8/9) ✓; `bptEfficiency(0.998) = 0.3209941656` ✓
  matches preset row expect `0,320994166` (`presets.ts:202`, tol 1e-5) and skill Thorne anchor.
- `iscoRadiusOverM(1) = 1.0` — quiz claim "ISCO → GM/c² as a*→1" (`quizbank.ts:120`) ✓ as a limit.

The defect: `compact.ts:33-40` documents `a* ∈ [−1, 1]`, but the coded Bardeen expression
contains only a*² and the symmetric sum (1+a*)^⅓+(1−a*)^⅓ — it is an **even function**:

```
coded isco(-1)   = 1.000000   coded isco(+1)   = 1.000000   even=True
coded isco(-0.5) = 4.233003   coded isco(+0.5) = 4.233003   even=True
coded isco(-0.998)= 1.236971  coded isco(+0.998)= 1.236971  even=True
```

Retrograde Bardeen branch (plus sign) would give r_ISCO(−1) = 9 M, r_ISCO(−0.5) = 7.555 M,
η(−1) = 0.0377, η(−0.5) = 0.0451 — none of which the code can represent.
`bptEfficiency` (`compact.ts:43-45`) additionally clamps spin to [0, 0.9998], so any
negative spin returns the Schwarzschild η = 0.05719 silently (upper clamp likewise returns
η(0.9998) = 0.3721 for a* = 1 without notice). The skill already warns about the clamp;
it does **not** mention that `iscoRadiusOverM` itself is even — new finding of this audit.

User-visible impact is real, not hypothetical: `StudioCharts.tsx:69` and `:144` plot
`lin(-0.2, 1)` with `bptEfficiency(Math.max(0, a))`, i.e. a flat η = 0.0572 segment for
−0.2 ≤ a* < 0 presented on the same axis/curve as the prograde branch, subtitle at
`StudioCharts.tsx:70` ("BPT účinnost 0 → Thorneův limit 0,321") does not disclose the clamp.
This is exactly the skill's "do not present it as retrograde" violated in chart form.
The duplicate implementation in `presets.ts:66-77` is identical (`presets.ts:71-72` same clamp).

Tests cannot catch this: `compact.test.ts:11-26` only exercises a* ≥ 0.

- **Q-ISCO-DOMAIN** (undecided, coordinator): restrict `iscoRadiusOverM`/`bptEfficiency`
  (both copies) to the prograde domain and throw outside it, or implement the retrograde
  Bardeen branch. Until decided, the minimal traced fix in `patch.diff` only shrinks the
  chart domain to [0, 1] at both call sites.
- Note `bptEfficiency` inputs in `WorkbenchCalcs.tsx:99-100` and preset rows
  (`presets.ts:201-203`) are all ≥ 0 — those surfaces are correct today.

## F2 — GW mass gap / GW190521 version mix (High)

In-repo numbers, side by side:

| Surface | Claim | Trace |
|---|---|---|
| `glossary.ts:292-293` (`pair-instability-mass-gap`) | gap "roughly 50–130 M☉, edges contested" | **Untraceable**: no catalog annotation gives 50 or 130 as gap edges |
| `quizbank.ts:126` (`pair-gap`) | gap "~50 a ~120 M☉"; GW190521 "~85 M☉" | **Untraceable** edges; 85 traces to discovery annotation (below) but unlabeled; 120/130 conflict with glossary |
| `timeline.ts:351` (`gw190521-2020`) | "about 85 and 66 solar masses … inside the predicted pair-instability gap" | 85/66 = discovery paper (traced, unlabeled); no catalog version stated |
| `gw-events.json` GW190521 row | `cat:"GWTC-2.1", m1:98.4, m2:57.2, mf:147.4, src_ref:"GWOSC GWTC-2.1 catalog table"` | Traced; note text states gap membership unconditionally (F6) |

Catalog trace (all four entries `contested: true`):

- arXiv:2009.01075 (discovery): annotation itself says primary ~85 M☉ in the predicted gap
  and explicitly warns the app's `gw-events.json` uses newer GWTC-2.1 values 98.4/57.2 —
  "obě verze … patří ke sporu O6-10 (contested)".
- arXiv:2009.05472 (Fishbach & Holz straddle): primary may straddle the gap statistically.
- arXiv:2509.04151 (Tong et al., GWTC-4): lower edge ~44 M☉ (90%, secondary masses),
  sensitive to ¹²C(α,γ)¹⁶O S-factor.
- arXiv:2510.18867 (Ray & Kalogera): no sharp drop in 40–50 M☉; PISN cutoff ≥57 M☉ under
  population assumptions. "Druhý pól sporu O6-10".

So the only **traced** gap-edge numbers in-repo are ~44 (lower edge, one reading) and
≥57 (cutoff, opposing reading). The app's 50/120/130 come from neither stipulated source.
`patch.diff` rewrites glossary + quiz + timeline wording to the traced pair of readings
with version labels (discovery vs GWTC-2.1). Final wording subject to Q-COPY (roadmap
copy policy list); the numbers themselves are not a copy choice.

Skill cross-check: skill says "Always state catalog version + year; never quote gap edges
as settled" — timeline/quiz currently do neither. Confirmed violation, traced fix available.

## F3 — Schwarzschild-only scope missing (Medium)

`blackholes.ts:37-47` is explicit: `iscoRadius` (=3·r_s) and `photonSphereRadius` (=1.5·r_s)
are Schwarzschild (a*=0) quantities; `compact.ts` owns the spinning versions. Three surfaces
drop the scope:

- `glossary.ts:15-17` (`photon-sphere`): "at 1.5 times the horizon radius" unconditional.
  For Kerr holes the photon orbit radii and the horizon radius itself are spin-dependent.
- `presets.ts:161` blurb + verify rows `:173-175`: "Poměry jsou přesné násobky r_s" with no
  a*=0 qualifier; the preset has no spin parameter, so the panel reads as general BH geometry.
- `WorkbenchCalcs.tsx:49,53-54` (`BlackHoleCalc`): result line lists ISCO and photon sphere
  from the Schwarzschild functions; explanation mentions only T_H ∝ 1/M, S ∝ M².

`patch.diff` adds "(a* = 0)" / "nerotující" qualifiers at these three spots (text only).

By contrast `quizbank.ts:120` scopes correctly ("Nerotující díra: ISCO = 6 GM/c² … prograde
rotace …") and `glossary.ts:213-215` (`black-hole-shadow`) is qualitative ("bounded by light
that skimmed the photon sphere; size/shape encode mass and spin") — no wrong number.

## F4 — Timeline `bh` track provenance (Medium)

Full `bh` track audited (14 entries): `timeline.ts:132` bekenstein-1972, `:150` hawking-1974,
`:258` eht-2019, `:318` oppenheimer-snyder-1939, `:320` kerr-1963, `:322` penrose-1965,
`:324` gaia-bh3-2024, `:344` cygnus-x1-1971, `:349` er-epr-2013, `:354` eht-sgra-2022,
`:355` uhz1-2023, `:358` eht-m87-2018, `:359` eht-sgra-pol-2024, `:360` gaia-dr4-2026.

Traced ✓:

- `hawking-1974` (`:155`): formula = `blackholes.ts:19-22`; "61 nanokelvin" — computed
  T_H(1 M☉) = 6.170×10⁻⁸ K = 61.7 nK, truncation acceptable.
- `gaia-bh3-2024` (`:324-325`): 32.70 ± 0.82 M☉, 11.6 yr, 590 pc — exact match to catalog
  arXiv:2404.10486 annotation. **But** the superlative "most massive stellar-origin black
  hole known in the Galaxy" is present-tense while the catalog annotation scopes it
  "při objevu" and the app's own `gaia-dr4-2026` entry (`:360`) claims a 37 M☉ Gaia BH.
  Internal contradiction; `patch.diff` scopes it with "at its discovery".
- `uhz1-2023` (`:355`): every number traces — z ≈ 10.1 (catalog arXiv:2308.02654),
  10–100 M M☉ from X-ray brightness (arXiv:2305.15458), 2.2 Ms exposure and 2.0–2.9σ
  reassessment (arXiv:2603.24893, contested). Title already says "contested" ✓.
- `kerr-1963` (`:320-321`): equation a = J/(Mc) is the spin-parameter definition used
  throughout `compact.ts`; text qualitative ✓. `penrose-1965`, `oppenheimer-snyder-1939`:
  qualitative, scoped ("under reasonable energy conditions") ✓.
- `cygnus-x1-1971` (`:344`): no numeric mass claim ("too heavy for a neutron star") —
  nothing to trace, nothing wrong ✓.
- `bekenstein-1972` (`:137`): qualitative; S ∝ area ∝ M² consistent with
  `blackholes.ts:25-29` ✓.

Untraceable under the task rule (structural: `TimelineEntry` at `timeline.ts:4-14` has no
source field, only a `link` route id — there is nowhere a trace *could* live):

| Entry | Numbers/claims | Catalog search result |
|---|---|---|
| `eht-2019` (`:263`) | M87* "55 million light years away" | arXiv:1906.11238 annotation gives diameter 42 ± 3 μas, mass (6.5 ± 0.7)×10⁹ M☉ — no distance |
| `eht-sgra-2022` (`:354`) | "~four million solar masses, 27,000 light-years" | No Sgr A* catalog entry found (searched Sagittarius/Sgr A/title+annotation) |
| `eht-m87-2018` (`:358`) | brightest part "shifted by about 30 degrees" | No 2018 follow-up entry; no trace |
| `eht-sgra-pol-2024` (`:359`) | qualitative polarization/jet-hint claim | No EHT polarization catalog entry; no trace |
| `gaia-dr4-2026` (`:360`) | 23 BHs, >5 M☉, max 37 M☉, ~650 ly, WD companion, "2026" | Only trace: arXiv:2404.10486 annotation "Rekord překonává až Gaia DR4 (2026)" — none of the numbers |

Disposition: **Q-TIMELINE-PROV** — needs N06/N16 source verification (and arguably a
provenance field, N02 schema territory). Not patched here: inventing replacement copy
without fetched sources would break the trace rule worse. Flagged for coordinator routing.

Adjacent (N10 owns): `er-epr-2013` (`:349`) states "Entangled particles are connected by a
microscopic Einstein-Rosen bridge — ER = EPR" as fact; ER=EPR is a conjecture. Not patched
here to keep one writer per line (N10 wormhole safe-copy node).

## F5 — TOV verdict / neutron-star boundary (Medium)

**Skill gotcha is stale — evidence contradicts it.** Skill says quiz says ~2.2 M☉ and
Workbench copy says "TOV strop 2,3 M☉". Current code, verified line by line:

- `quizbank.ts:108` (`tov`): "Nad ~2,0–2,3 M☉ (podle stavové rovnice jádra) … zhroutí se" ✓ range + EOS caveat.
- `WorkbenchCalcs.tsx:73-80` (`NeutronStarCalc`): `overTOV = mSol > 2.3`; verdict band
  "v pásmu TOV (~2,0–2,3 M☉, EOS-závislé)"; explanation "TOV strop ~2,0–2,3 M☉ podle EOS".
  Imports are the real modules (`WorkbenchCalcs.tsx:3-9`: `schwarzschildRadius`,
  `fermiMomentumNeutron` from `compact.ts:14-18`) — formula traced ✓.
- `glossary.ts:135-137` (`tov-limit`): no number at all, "The heaviest a neutron star can
  be…" — safe from a wrong number but drops the EOS caveat the other two surfaces carry,
  and the singular "the heaviest" implies a universal constant.

Remaining defects (all patched as text in `patch.diff`, no threshold change):

1. `WorkbenchCalcs.tsx:74`: the `overTOV` branch string "nad TOV limitem — kolaps" lacks the
   EOS caveat that the band branch and the explanation carry. A 2.4 M☉ input with a large
   radius gets an unconditional collapse verdict.
2. `glossary.ts:135-137`: add qualitative EOS dependence (no number — the 2.0–2.3 range
   traces to neither `blackholes.ts`/`compact.ts` nor a catalog annotation, so adding the
   numeral here would fail the trace rule even though the app uses it consistently).

Classification cross-surface note: `gwCatalog.ts:44` `NS_CUT = 3` (M☉) drives `classOf`
(`:51-54`) and is honestly labelled `class_src: "derived-cut"` in the data. But GW190814's
secondary is 2.6 M☉ (`gw-events.json`, note itself says "either the heaviest neutron star
or the lightest black hole") — classed NSBH by the cut, while `NeutronStarCalc` at 2.6 M☉
(comp < 1) says over-TOV collapse. Two app surfaces classify the same mass oppositely.
**Q-GW-NSCUT** (N08 owns GW classification): message the cut as a cataloguing convention
vs align with the TOV band. Not patched here.

Also noted: the `NeutronStarCalc` self-anchor (`WorkbenchCalcs.tsx:75`,
`kotva kompaktnost < 1 pro NS: pass(!isBH)`) is a tautology check (re-tests its own branch),
not an independent numeric anchor like the T_H/S scaling anchors in `BlackHoleCalc:47-48`.
Low; listed for N15 test-battery node, not patched.

## F6 — `gw-events.json` GW190521 row (Medium)

Row traces internally: `cat`/`src_catalog`/`src_ref` all GWTC-2.1, `mass_frame:"source"`,
`ci_level:90`, `mf:147.4` consumed as `remnantMass` with consistency guards
(`gwCatalog.ts:69-71`: `remnantExceedsTotal`, `radiatedMass = m1+m2−mf` = 8.2 M☉ here ✓).
The `note` field, however, asserts "The primary sits in the pair-instability gap, where
collapsing stars are not expected to leave a black hole at all" unconditionally, while the
catalog marks both gap-edge papers contested (O6-10, F2). `patch.diff` does **not** edit
this file: `gw-events.json` is a single-line JSON array, so a one-clause note edit would
produce an unreviewable diff line; coordinator can append "; gap edges contested (O6-10)"
when the file is next regenerated/touched. Field-level SNR/FAR/class auditing is N08's
node and was not duplicated here.

## F7 — Hawking thermodynamics claims (Low; numbers trace)

Computed from `blackholes.ts` constants (`G=6.6743e-11`, `C`, `HBAR`, `KB` at
`blackholes.ts:2-6`; M☉ from `constants.ts:58`):

| Claim | Where | Computed | Verdict |
|---|---|---|---|
| r_s ≈ 3 km per M☉ | `glossary.ts:28`, `quizbank.ts:51` | 2.9533 km | ✓ traced (`schwarzschildRadius`, `:13-16`) |
| T_H(1 M☉) = 61 nK, colder than CMB | `timeline.ts:155`, `quizbank.ts:52,95`, `quizbank.ts:122` (CMB 2,7 K) | 61.70 nK; T_H/T_CMB ≈ 2.3×10⁻⁸ | ✓ traced (`hawkingTemperature`, `:19-22`); "absorbs, doesn't evaporate" (`quizbank.ts:52`) is net-flux vs today's CMB bath — scope unstated, qualitative-only, left unpatched |
| ρ̄ inside horizon, 10 M☉: 1.84×10¹⁷ kg/m³, r_s = 29.5 km, ∝ 1/M² | `quizbank.ts:69` | 1.8429×10¹⁷ kg/m³, 29.53 km | ✓ traced (`meanDensityInsideSchwarzschild`, `:50-54`; equation printed on card matches 3c⁶/32πG³M²) |
| t_evap ∝ M³; 1 M☉ ≈ 2×10⁶⁷ yr; 10 M☉ 1000× slower | `quizbank.ts:122` | 2.0957×10⁶⁷ yr | ✓ traced (`evaporationTimeSeconds`, `:32-35`; printed 5120πG²M³/ħc⁴ matches) |
| S = quarter of horizon area (Planck units); solar hole "~10⁷⁷ bitů" | `quizbank.ts:96` | S/kB = 1.0490×10⁷⁷; bits = S/(kB ln2) = 1.5133×10⁷⁷ | **Unit slip**: quarter-area gives S/kB (dimensionless, `blackholes.ts:24-29`), not bits. "~10⁷⁷ bits" is defensible only as order-of-magnitude. `patch.diff`: "~1,5×10⁷⁷ bitů" |
| Smaller = hotter; slowly evaporates | `glossary.ts:33-35` (`hawking-radiation`) | T_H ∝ 1/M | ✓ qualitative, traced |
| Pure-state radiation + EFT horizon + smooth infall cannot all hold; islands reproduce Page curve in holographic models, not realistic holes | `glossary.ts:318-320` (`black-hole-information-paradox`) | — | ✓ traced to catalog arXiv:1908.10996 + arXiv:2501.08308 annotations; correctly scoped |
| Infinite density hidden behind horizon; censorship is a conjecture; no singularity-resolution framework observationally confirmed | `glossary.ts:24-26,276-278,321-323` | — | ✓ scoped qualitative claims, no numbers |

Studio surfaces: `black-hole` preset Hawking/entropy scaling rows (`presets.ts:176-177`)
trace to the duplicated functions (F8); `StudioCharts.tsx:63-67` plots T_H(M) from the
preset copy with CMB 2.725 K reference — value consistent with quiz 2,7 K ✓.

## F8 — Preset duplication and verify-row strength (Low)

`presets.ts:1-2` admits it: "Self-contained: duplicates AstroMath formulas so Studio works
without Agent A files." Lines `:4-19` re-declare G, C, HBAR, KB, MSUN… and `:57-77` re-implement
`schwarzschildRadius`, `hawkingTemperature`, `bekensteinHawkingEntropy`, `iscoRadius`,
`photonSphereRadius`, `eddingtonLuminosityW`, `iscoRadiusOverM`, `bptEfficiency`.
`StudioCharts.tsx:3-7` imports Hawking/η from this copy, so two independent implementations
of the same physics ship in the bundle. Numeric divergence today: none at displayed
precision (constants agree with `blackholes.ts`/`compact.ts` copies; vs `constants.ts` they
differ only in last digits — e.g. σ_T `presets.ts:17`/`compact.ts:7` = 6.652458705e-29 vs
`constants.ts:42` = 6.6524587321e-29, Δ ≈ 4×10⁻⁹ relative; ħ long form vs truncated
`constants.ts:16`, Δ ≈ 6×10⁻¹⁰). The risk is drift, already realised once: the retrograde
defect (F1) exists in *both* copies and would need fixing twice. Skill guidance ("do not
declare a second G/M☉ in new code; legacy local consts predate") tolerated this as legacy.
No patch: an import refactor of `presets.ts`/`StudioCharts.tsx` is N23 scope and needs the
coordinator's single-writer sequencing; flagged here as the structural root cause behind F1/F3.

Verify rows (`presets.ts:166-207`), audited row by row:

- `black-hole` ISCO row (`:173`): `iscoRadius(rs)/rs` where `iscoRadius` is *defined* as
  3·rs (`:63`) — tautology, cannot fail. Photon row (`:174`) same structure.
- Shadow-edge row (`:175`): `ok: true` hardcoded; `actual` is the constant (3√3/2).toFixed(6)
  = 2.598076 — arithmetic is right (3√3/2 = 2.5980762113…) but the row verifies nothing
  about the scene; only the `relScale` detail text is computed.
- Hawking rows (`:176-177`): scaling checks T_H(M/2) = 2·T_H(M), S(2M) = 4·S(M) at <1e-12 —
  genuine checks (they fail if the mass exponent is wrong) ✓ skill-listed anchors hold.
- `quasar` rows (`:200-204`): L_Edd(2M)/L_Edd(M) = 2 ✓; η(0) anchor ✓; η(0.998) = 0.320994166
  vs computed 0.3209941656 ✓ (tol 1e-5); η monotone ✓; β_app,max = γβ sweep ✓. All traced
  to `compact.ts:21-24,43-61` formulas (via the duplicate copy).
- `pulsar` preset (`:363-376`): Crab anchors P = 33.5 ms, Ṗ = 4.21e-13, I = 1e38,
  B ≈ 3.80e12 G, r_s/R = 0.3446 for 1.4 M☉/12 km — the r_s/R row traces to
  `schwarzschildRadius` ✓ (2·G·1.4M☉/c² = 4135 m; 4135/12000 = 0.3446 ✓); the Crab numbers
  trace to **neither** stipulated source (no Crab-pulsar catalog entry found). Appendix
  flag only — NS boundary, not BH core; route to N15 if pursued.

## F9 — `AgnCalc` fixed η undisclosed (Low)

`WorkbenchCalcs.tsx:96` calls `salpeterTimeYears(0.1, lv)` — η = 0.1 hard-coded
(`compact.ts:27-31` formula itself traced ✓, 450 Myr·η/λ). But the card's formula string
(`:105`) displays generic η(a*) = 1 − E_ISCO and the explanation (`:106`) says spin sets the
efficiency, while the result line (`:101`) never states which η was used; the η(0)/Thorne
anchors (`:99-100`) are checked but not connected to the growth-time output. A reader
cannot reproduce t_sal from the card. `patch.diff` adds one disclosure sentence to the
explanation. **Q-AGN-ETA** (undecided): add a spin/η input to this calculator, or keep the
fixed-η disclosure. Eddington part traces ✓ (`eddingtonLuminosityW`, `compact.ts:21-24`;
L_Edd(1 M☉) = 1.257×10³¹ W consistent with `compact.test.ts:34-35` window).

## Glossary BH matrix (complete)

Skill-listed BH terms all present (verified ids + lines): event-horizon (`glossary.ts:12`),
photon-sphere (`:15`, F3), isco (`:18`, qualitative ✓), ergosphere (`:21` ✓), singularity
(`:24`, F7), singularity-resolution (`:321`, F7), schwarzschild-radius (`:27`, F7),
kerr-black-hole (`:30`, qualitative ✓ — "described by just mass and spin" omits charge;
astrophysically standard, no number, accepted), hawking-radiation (`:33`, F7), wormhole
(`:69`, N10), traversable-wormhole (`:258`, N10), einstein-rosen-bridge (`:261`, N10),
energy-condition (`:264`, ρ+p_r ≥ 0 definition matches preset NEC row `presets.ts:318,325` ✓),
tov-limit (`:135`, F5), supermassive-black-hole-seed (`:324`), pair-instability-mass-gap
(`:291`, F2), black-hole-information-paradox (`:318`, F7), primordial-black-hole (`:288`),
chronology-protection (`:66`, qualitative ✓).
Also audited: black-hole-shadow (`:213` ✓), naked-singularity (`:276` ✓), eddington-limit
(`:45`, qualitative ✓ traced to `compact.ts:21-24` concept), tests-of-general-relativity
(`:327-329`: m_g ≤ 4.7×10⁻²³ eV/c² traces **exactly** to catalog arXiv:1903.04467 ✓).

Two glossary numbers with no trace (not patched — need fetched sources, N16/N06):

- `supermassive-black-hole-seed` (`:324-326`): heavy-seed range 10⁴–10⁵ M☉ traces to catalog
  arXiv:2305.15458 annotation ✓; but "~10 M☉ stellar remnant" and "~10⁹ M☉ within the first
  billion years" have no traced source (arXiv:1911.05791 annotation is qualitative only;
  the 6.5×10⁹ M☉ M87* value is present-day, not an early-growth bound).
- `primordial-black-hole` (`:288-290`): qualitative contested-DM claim; no PBH catalog entry
  found by title/annotation search. Provenance gap → N11 (dark-matter node owns PBH limits).

## Patch sketch (`patch.diff`)

Traced fixes only (F1 chart domain, F2 all three surfaces, F3 qualifiers, F4 superlative
scope, F5 caveats, F7 bits, F9 disclosure). Excluded deliberately: module retrograde
behaviour (Q-ISCO-DOMAIN), `gw-events.json` note (single-line JSON, F6), timeline
untraceable numbers (Q-TIMELINE-PROV), presets import refactor (F8/N23), ER=EPR wording
(N10), AgnCalc spin input (Q-AGN-ETA), NS_CUT (Q-GW-NSCUT/N08).
Coordinator: after applying, re-run the quizbank/glossary content tests (quiz `pair-gap`
title changed — grep tests for the old title string first) and check Q-COPY approval for
the rewritten definition sentences. The sketch was generated from the exact current
source lines and passes `git apply --check` (PATCH-CHECK-OK) against the worktree at
write time; HEAD moved during this audit (coordinator commits landing concurrently), so
re-check applicability at apply time. Not applied by this node.

## Open questions (flagged, never decided)

- **Q-ISCO-DOMAIN**: restrict isco/η functions to prograde [0,1] with a throw, or implement
  the retrograde Bardeen branch — in `compact.ts`, `presets.ts`, and tests.
- **Q-TIMELINE-PROV**: timeline entries carry no source field (`timeline.ts:4-14`); EHT SgrA*/2018/
  polarization and Gaia DR4 numbers need fetched-source verification (N06/N16, schema N02).
- **Q-AGN-ETA**: fixed η = 0.1 disclosure (patched) vs spin-driven η input in `AgnCalc`.
- **Q-GW-NSCUT**: NS_CUT = 3 classification vs TOV-band messaging (N08).
- **Q-COPY**: rewritten glossary/timeline/quiz sentences in `patch.diff` need copy-policy
  approval (roadmap Q-COPY family); numbers in them are catalog-traced, wording is not decided here.
