# N15 — Science numeric test battery: inventory, gaps, proposed additions

Read-only inventory node. Scope executed: `papers/astrophysics-roadmap.tex` N15 + validation section of
`papers/astrophysics-provenance.tex`; every `webapp/scripts/check-*.mjs`; vitest astro/learn suites
(+ adjacent viz/utils noted separately); full export lists of `webapp/src/lib/astro` and
`webapp/src/lib/surge` cross-checked against those tests. One authorized run, output pasted in §1.3.
No code changed, no patch proposed as executable diff (see §9). All `Q-N15-*` items are flags for the
spawner/user; nothing below decides them.

## 1. Contract and baseline evidence

### 1.1 Roadmap N15 (`papers/astrophysics-roadmap.tex:115-116`, verbatim node)

> **N15: Science numeric test battery** — role: science verifier; goal: "Falsifiable checks for repo
> science"; inputs: "astrophysics formulas; constants; science artifacts; recent results"; output:
> "new checks; tolerances; provenance per number; independent route"; acceptance: "checks can fail; no
> value compared to itself; conditions stated; no re-pinning wrong test"; verifiers: "science checks;
> Vitest; Python tests; independent spot calculations"; stop: "stop when a test itself looks wrong; do
> not weaken it". Dependencies: N08, N09, N10, N11, N13, N14.

### 1.2 Provenance validation rules that bind this battery (`papers/astrophysics-provenance.tex:55-66, 68-101`)

1. Required scientific numbers have units, uncertainty or explicit `unknown`; **no invented zeros**;
   unknown fields remain unknown (rules 2–3).
2. Every quoted number findable verbatim in its named source; every derived number recomputable from
   checked-in inputs (rule 4). `derived` requires formula, inputs+units, assumptions, method, output
   unit, **tolerance, independent check**, software version, reproduction command (§Claim classes).
3. Generated artifacts deterministic; atomic writes (rule 5).
4. Checks must fail when claims are weakened; a check proves only what it can falsify; **it must not
   compare a value to itself** (rule 9).
5. Uncertainty: unknown covariances are not silently zero; asymmetric/limit/confidence data retained
   (§Uncertainty propagation). Luminance §: implementation "must reject NaN, infinity and
   out-of-range channels; rounding applied after contrast calculation" (line 87) — note the script
   threshold discrepancy flagged in §2.2 / Q-N15-4.
6. Black-hole anchors named: `r_s=2GM/c²`, `r_g=GM/c²`, `L_E=4πGMm_p c/σ_T` with the caveat that the
   Eddington equation "is not an accretion-rate measurement" and numeric evaluation must state units,
   mass definition, efficiency, rotation (§Black-hole and wormhole anchors).

### 1.3 Baseline run (the single authorized execution)

```
$ cd webapp && nice -n19 node scripts/check-science.mjs
Science regressions passed (18 assertions).
```

Vitest was **not** run (outside this node's authorization: only `check-science.mjs` once). Test counts
below are by source inspection: 11 vitest files, 80 `it(...)` blocks (a naive regex finds 81 because
`quizbank.test.ts:26` contains `.test(` inside an `expect(.../regex/.test(id))` — 1 false positive).

## 2. Inventory: `webapp/scripts/check-*.mjs` (4 files)

### 2.1 `check-science.mjs` — 28 lines, 18 assertions, imports `lib/surge` only

Helper: `near(a,b,t=1e-8)` = absolute `|a−b|<t` (no relative mode; two call sites pass custom `t`).
Inputs are fixed UTC dates `winter=2026-12-21T12:00Z`, `summer=2026-06-21T12:00Z`.

| # | Assertion (line) | Numeric claim pinned | Route / independence | Weakness |
|---|---|---|---|---|
| 1 | `astroNight(winter,89).astroNightHours ≈ 24` (9) | Polar night at 89°N, Dec solstice: 24 h (model `h=0` branch in `moon.ts:92`) | Model-defined value; falsifies declination/hour-angle branch breaks | `24` is the model's own convention, not an external ephemeris |
| 2 | `astroNight(summer,89).whiteNight === true` (10) | Sun never reaches −18° at 89°N June solstice | Branch pin | Boolean only; hours at same input (=0 by code) unpinned — see Q-N15-9 |
| 3 | `astroNight(summer,-89).astroNightHours ≈ 24` (11) | Southern polar night June | Symmetric branch | as #1 |
| 4 | `astroNight(winter,60).whiteNight === false` (12) | 60°N December does get astronomical night | Branch pin | — |
| 5 | `astroDusk(lon=0) − astroDusk(lon=15) ≈ 1 h` (13) | Longitude correction is exactly 15°/h (code `moon.ts:97`) | Self-route (same formula both sides differ by construction) | Pins the `/15` coefficient only |
| 6 | `moonInfo(2000-01-06T18:14Z).illumination ≈ 0` (14) | Reference new moon (`REF_NEW` in `moon.ts:27`, `SYNODIC=29.530588853`) → illumination 0 | Definition anchor; falsifies phase-offset edits | Only new-moon point pinned (no quarter/full — B17) |
| 7 | `calcSnr{mag20,m0 20,1 s,1 fr,ext0}.snr = 5` (16) | Pogson/Poisson model normalization: SNR=5 at `m=m0`, t=1 s (`snr.ts:30`) | Definition anchor | `stackedSnr`, `limitingMag`, `verdict` at this input unpinned |
| 8 | `calcSnr{mag25,...}.snr = 0.5` (17) | 5 mag fainter → flux ×0.01 → SNR ×0.1 (`10^(0.4·−5)`) | Independent Pogson arithmetic | — |
| 9 | `calcSnr{frames:100}.limitingMag = 25` (18) | `m0+2.5·log10(t·frames)=20+5` | Independent log arithmetic | — |
| 10 | `calcSnr{exposureS: exposureForSnr(20,20,10,0)}.snr = 10` (19) | Inverse pair consistency | **Self-route**: function vs its own inverse; falsifies asymmetric edits to one side only | Label weak-route; anchor is target 10 (input choice) |
| 11 | `Number.isNaN(calcSnr{frames:0}.snr)` (20) | Invalid input → NaN, not 0/throw (`snr.ts:25-26`) | Contract pin (unknown-not-zero exemplar) | Only `snr` property checked; `verdict` string for invalid input unpinned |
| 12 | `orbitalPeriodMin(420) ≈ 92.8 ± 0.1 min` (21) | Circular orbit, `a=6371+420 km`, `μ=398600.4418 km³/s²` (`satellites.ts:42-50`) | Hardcoded rounded literal, no derivation comment in script | Tolerance 0.1 min ≈ 0.11 % is ~1000× looser than float determinism of the in-file literals; precise value 92.8240099547169 (B17 tightens) |
| 13 | `orbitalVelocityKmS(420) ≈ 7.6614 ± 0.001 km/s` (22) | `√(μ/a)` same literals | as #12 | Precise 7.66129213082409; ±0.001 ≈ 0.013 % |
| 14 | `predictPasses(ISS_PRESET,winter,6) deepEqual []` (23) | **No fabricated passes**: stub returns empty (`satellites.ts:77-79`) | Honesty pin (unknown ≠ invented schedule) | Non-science behavior pin; correctly labeled by code comment |
| 15 | `moonRiseSet(winter,50,15).rise === '—'` (24) | Lunar rise/set not computed from phase alone (`ephemeris.ts:42-44`) | Honesty pin | `set`/note unpinned |
| 16 | `planetVisibility(winter) deepEqual planetVisibility(summer)` (25) | Date-independence of the "not computed" stub (`ephemeris.ts:53-61`) | **Value compared to itself** at two inputs — violates the letter of provenance rule 9 if read as a science check; valid only as stub-behavior pin | Must never be cited as ephemeris correctness |
| 17 | `scoreObserving{cloud100,wind0,hum30,temp10,seeing1}.score ≤ 20` (26) | Heuristic cap: cloud ≥90 % → score ≤20 (`observing.ts:56-58`) | Exact derived value is 20 (components 0/100/100/100/100, weights .45/.20/.15/.10/.10 → 55, capped 20) | Inequality wastes falsifiability; B17 proposes exact `=20` |
| 18 | `apodUrl(2026-02-03) === 'https://apod.nasa.gov/apod/ap260203.html'` (27) | URL date formatting (YYMMDD) | Format pin | Non-science |

Coverage inside this file: 2 moon functions, 2 SNR functions, 3 satellite functions (+`ISS_PRESET`
as argument), 2 ephemeris stubs, 1 observing heuristic + 1 URL helper. **Zero `lib/astro` imports.**

### 2.2 `check-contrast.mjs` — WCAG luminance gate (not astrophysics, but a deterministic numeric gate)

Implements sRGB linearization + `C=(L1+0.05)/(L2+0.05)` in-script; asserts 7 token pairs ≥ 4.5
(`--nm-orange/red/green` on `--nm-surface` and on own 16 % soft blend; HC orange on white).
Numeric claims: relative-luminance coefficients 0.2126/0.7152/0.0722 and γ=2.4 transform (quoted
WCAG values, cf. provenance §Relative luminance, which writes the linear-segment threshold as
`c ≤ 0.04045`; the script uses `0.03928`, the sRGB-standard threshold). **Verified harmless here:**
no 8-bit channel `k/255` falls in `(0.03928, 0.04045]` (`10/255=0.039216` is below both,
`11/255=0.043137` above both), and the blend helper rounds to integers, so both thresholds give
identical results on every input this script can produce. Doc/script mismatch still flagged
(Q-N15-4). Threshold 4.5 applied uniformly (large-text 3:1 distinction from the paper not modeled);
exit code 1 on any failure. This check *can* fail and compares computed ratios to the normative 4.5,
not to itself — rule-9 compliant.

### 2.3 `check-docs.mjs` — docs-consistency gate (numeric claims about the repo, not science)

Header states its own method: "čísla se porovnávají mezi sebou, ne s natvrdo danou hodnotou"
(numbers compared among themselves). Pins: absence of stale strings (`106 testů`, `1515 stránek`,
retention-denial phrases); cross-doc agreement of the E2E test count (single unique value across
4 docs — **agreement among docs, not against ground truth**, unless `argv[2]` expected count is
passed, lines 51-63); sync retention claims of 100 versions in two docs; `pwa.md` theme/background
colors equal to `manifest.webmanifest` values (cross-artifact equality); stale hex absence;
"sporná" marking of production URL. Falsifiability: catches doc-internal drift and (with argv) wrong
counts; without argv a unanimously-wrong count passes — by design, per its header.

### 2.4 `check-weekly-review.mjs` — planner date/count gate (adjacent, non-science)

SSR-renders `WeeklyReview` via vite middleware mode; pins week-boundary inclusion (Mon–Sun of
current week via date-fns `startOfWeek(...,{weekStartsOn:1})`), counts rendered as
`Splněno: 1 z 2 · Otevřené: 1` for a Mon-done/Sun-open pair, exclusion of before/after/undated
tasks, empty-state `role="status"` + Czech copy, native date-input label, reflection `<details>`.
Numeric claims are counting semantics; **time-dependent** (`new Date()`), unlike the fixed-date
science checks. Deterministic within a run; boundary behavior at week rollover is exercised only
for the current week (offsets −1…7 relative to this week's Monday).

No other `check-*.mjs` exists. Nothing in `webapp/package.json` scripts was executed beyond §1.3
(per authorization); whether CI wires these four gates is outside this inventory's evidence.

## 3. Inventory: vitest astro/learn suites (+ adjacent)

Counts by `it(` inspection. All astro/learn expectations below were recomputed independently
(Python, IEEE-754 double, same literal inputs) during this inventory; all currently-stated
expected values reproduce within their stated tolerances.

### 3.1 `src/lib/astro/__tests__/compact.test.ts` — 9 tests, the strongest astro suite

| Test | Numeric claim pinned | Expected derivation (as written in test) | Tol |
|---|---|---|---|
| `iscoRadiusOverM(0)=6` | Bardeen ISCO at a*=0 is 6M | Literal 6 | `toBeCloseTo(6,10)` abs <5e-11 |
| `iscoRadiusOverM(0.998)∈(1.23,1.25)`, `<isco(0)` | Near-extremal prograde ISCO ≈1.24M (Thorne-limit spin) | Range | abs width 0.02 (±0.8 %); actual 1.2369706551751847 |
| `iscoRadiusOverM(NaN)` throws | Non-finite spin rejected (`compact.ts:9-11,35`) | Contract | — |
| `eddingtonLuminosityW(M☉)/[4πG·M☉·mp·c/σT from ASTRO_CONSTANTS] ≈ 1` | `L_Edd=4πGMm_pc/σ_T` for 1 M☉ | **Independent route**: expected computed at runtime from `constants.ts` values (G, M☉, mp, c, σT), implementation uses its own literals in `compact.ts:2-7` | ratio `toBeCloseTo(1,6)` ≈5e-7; plus bracket (1.25e31, 1.27e31) ±0.8 %. Actual (compact literals): 1.2571032001830631e31 W; (table σT): 1.2571031950620245e31 W — cross-literal diff 4.1e-9 rel, absorbed |
| `salpeterTimeYears(0.5)=225e6`, `=salpeterTimeYears(0.5,1.0)` | `t_Sal=450 Myr·η/f_Edd`, default ratio 1 | Literal + default-equivalence | exact `toBe` |
| ratio `salpeter(0.5)/salpeter(0.25)=2` | Linear in η | Algebraic identity | exact |
| `salpeter(0.5,2)=112.5e6`; ratio(0.1,1)/(0.1,10)=10 | Inverse in f_Edd | Literal + identity | exact / `toBeCloseTo(10,8)` |
| `salpeter(0.5,0)=salpeter(0.5,1e-9)` | Ratio clamped below at 1e-9 (`compact.ts:30`) | Self-comparison at clamp value — falsifiable only against clamp removal (÷0 → ∞ ≠) | exact |
| `salpeter(NaN)` throws | — | Contract | — (negative η unpinned: impl `assertFinite` only → returns negative time; Q-N15-3) |

### 3.2 `src/lib/astro/__tests__/gwCatalog.test.ts` — 12 tests, data+derivation pins over `gw-events.json`

| Test | Numeric claim pinned | Derivation | Tol |
|---|---|---|---|
| `chirpMass(34.6,30.0)≈28.033` and same from JSON event m1/m2 | `ℳ=(m1m2)^0.6/(m1+m2)^0.2` GW150914 | Test title carries 10-decimal value 28.0331504940 (formula in title); inputs duplicated literal + JSON | `toBeCloseTo(·,3)` abs <5e-4 |
| `chirpMass(98.4,57.2)≈64.838` (+JSON) | GW190521 (title: 64.8384699399) | as above | 5e-4 |
| `chirpMass(33.76,32.26)≈28.728` (+JSON) | GW250114_082203 (title: 28.7279725144) | as above | 5e-4 |
| `classOf` BNS/BBH/NSBH incl. boundary **exactly 3.0 counts BH-side** (7 assertions) | `NS_CUT=3` convention (`gwCatalog.ts:44,51-55`) | Boundary pins at 2.99/3.0 both orientations | exact strings |
| `deriveGw(GW170817)`: total 2.73; chirp 1.185; q 0.87; η 0.249; `mf=null → remnantMass null, radiatedMass null, remnantExceedsTotal false` | Derived quantities + **unknown-not-zero**: unpublished remnant stays null (`gwCatalog.ts:69-71`) | JSON arithmetic | 5e-4 (chirp/q/η), 1e-6-ish (`toBeCloseTo(·,6)`) total |
| `deriveGw(GW150914).radiatedMass≈3.1`, class BBH | `total−mf` when mf<total | JSON subtraction | abs <5e-7 (`toBeCloseTo(·,6)`) |
| `deriveGw(GW190521)`: total 155.6, radiated 8.2 | as above | JSON | as above |
| `deriveGw(GW190425)`: mf null → nulls/false | Unknown branch 2nd event | JSON | — |
| `deriveGw(GW190521).chirpDeviationPct≈+2.43` | `100·(ℳcalc/mc_catalog−1)` vs catalog mc in JSON | Cross-route (derived vs catalog) | `toBeCloseTo(·,2)` abs <5e-3 |
| Provenance survival: `class_src="ambiguous"` (GW190814), `mass_frame="source"`, `ci_level=90`, `src_ref` arXiv ids / "GWOSC GWTC-2.1" contains | Derivation must not strip source fields (GW-DATA-01) | Literal data pins vs JSON | exact |

Gaps inside this suite: the `remnantExceedsTotal=true` branch and the `mf == total` boundary
(`>=` vs `<` in `gwCatalog.ts:70-71`) are never exercised by any tested event; `chirpMass` has no
input validation in `gwCatalog.ts:47-49` (negative → NaN via `Math.pow`, zero-sum → ∞) and no test
pins either behavior (contract conflict with throwing twin `gw.ts:chirpMassSolar` — Q-N15-3);
`classOf(NaN)` falls through to `"NSBH"` unpinned.

### 3.3 `src/lib/learn/__tests__/quizbank.test.ts` — 7 tests; numeric science = 3 positive + 4 negative text pins

- Structure: unique ids; only `def./eq./kb.` prefixes; a definition card for every glossary term
  having EN term+definition (front/back equality against `glossary.ts` source strings — generation
  integrity, compares generated deck to its own source data, not to physics);
  all 44 `CONCEPT_IDS` present as `kb.*`; count decomposition
  `|QUIZ|=|def|+|eq(formula∪number kinds)|+|kb|` with `eq.`-prefix count ≡ formula-count.
- **Positive numeric pins** (F13 corrections, NBSP-normalized): `kb.transit` back contains
  `7 400 ppm`; `kb.lcdm` contains `42,5 %`; `kb.casimir` contains `~1,3 atm`.
- **Negative pins**: no `kb.*` back contains `jen o 84 ppm`, `~48 %`, `~100 atm`, `zestárně o 6 let`.
- Everything else numeric in `eq.*` formula cards and remaining `kb.*`/glossary prose is unpinned
  (see B21). No formula is ever evaluated; KaTeX rendering is not asserted here.

### 3.4 `src/lib/learn/__tests__/srs.test.ts` — 5 tests, no science numerics

Pins merge semantics (newer `updatedAt` wins per card; `reviewCount` max; `lastDay`/`updatedAt`
from newer store), `gradeCard` stamps store timestamp, corrupt-payload backup to
`SRS_CORRUPT_BACKUP_KEY` (unparsable + shape-invalid), and legacy blobs missing `updatedAt`
loaded with `0`. The last is a deliberate, test-pinned unknown→0 migration fill for scheduling
metadata (contrast with science rule "never coerce unknown to zero" — scheduling timestamps are
not scientific quantities; noted, not flagged as violation).

### 3.5 Adjacent suites (outside astro/learn scope, listed for completeness)

- `src/lib/viz/__tests__/lightcurve.test.ts` (4 tests, module `lib/viz/lightcurve.ts`, **not** surge):
  seeded synth (`hashRnd` LCG, default seed 5 — deterministic) + MAD-threshold dip detection +
  median depth fit. Pins: recall >0.5, precision >0.8 at depth 0.02/noise 0.003; precision >0.6 at
  depth 0.005; detection >0 at depth 0.02/noise 0.01; `|fit.depth−0.02|<0.006` (30 % of depth —
  statistical acceptance, falsifies gross breakage only); depth 0 → `[]`. `estimatePeriod`
  (viz/lightcurve.ts:68) untested (B22). Note: the "gaussovský šum" comment describes
  `(rnd+rnd+rnd−1.5)·2·noise` — a bounded Irwin–Hall triangular sum, not Gaussian.
- `src/lib/__tests__/utils.test.ts` (3 tests): `clamp`, `percent` exact integer pins,
  `isOverdue` date semantics (uses `Date.now()`).
- Remaining files (`sync` ×2, `push`, `pwaUpdate`, `research/markdown`) contain no science numerics
  and are excluded from the coverage matrix except in the 11-file/80-test count.

## 4. Coverage matrix: exports vs pinned values

Method: every `export function/const` in `src/lib/astro/*.ts` and `src/lib/surge/*.ts` (types
excluded from counts) searched against the 11 vitest files + 4 check scripts. "Pinned" = a test
asserts a numeric/behavioral outcome of that export. Internal self-checks that no gate imports
are marked separately — they are **not** coverage for CI purposes.

### 4.1 `lib/astro`: 132 exported functions, 6 pinned in gates (4.5 %); 33 exported consts/tables

| Module | Fn | Pinned in gates | Zero-pinned functions (complete list) |
|---|---|---|---|
| `blackholes.ts` | 8 | **0** | schwarzschildRadius, hawkingTemperature, bekensteinHawkingEntropy, evaporationTimeSeconds, iscoRadius, photonSphereRadius, meanDensityInsideSchwarzschild, wienPeakWavelength |
| `compact.ts` | 6 | 3 (§3.1) | fermiMomentumNeutron, bptEfficiency, apparentSuperluminalBeta |
| `constants.ts` | 2 + table(55) | table used as lookup only (5 symbols: G, M☉, mp, c, σT — via §3.1 ratio) | searchConstants, formatConstantValue; every individual table value (incl. uncertainties) unpinned — see §6 for internal-consistency findings |
| `cosmology.ts` | 6 | **0** | hubbleDistanceMpc, hubbleRedshift, expansionE, comovingDistanceMpc, luminosityDistanceMpc, lookbackTimeGyr |
| `exo.ts` | 10 | **0** | transitDepthPpm, radialVelocityAmplitude, geometricTransitProbability, kopparapuHZInner, kopparapuHZOuter, semiMajorFromPeriod, dopplerWavelength, redshiftFromWavelength, radialVelocityFromRedshift, wavelengthFromRedshift |
| `gw.ts` | 4 (+1 alias) | **0** | chirpMassSolar, gwStrainEstimate, gw150914StrainEstimate (alias), inspiralTimeSeconds, hulseTaylorPdot |
| `gwCatalog.ts` | 3 | **3** (§3.2) | — (branches mf≥total, mf==total unexercised) |
| `kepler2d.ts` | 3 | **0** | elementsOf, speedAtRadius, sampleConic |
| `ladder.ts` | 29 (+24 consts) | **0 in any gate** | All 29 incl. runLadderChecks. Ungated internal `runLadderChecks()` (11 boolean checks, `ladder.ts:371-460`, rendered only by `LadderPage.tsx:107` useMemo) exercises: parallaxDistanceParsec, parallaxArcsec, distanceModulus, distanceFromModulus, apparentMagnitude, typeIaPeakAbsoluteMagnitude, comovingDistanceMpc, luminosityDistanceMpc, angularDiameterDistanceMpc, redshiftOfMaximumAngularDiameterDistance, hubbleDistanceMpc, hubbleRecessionVelocity, hubbleDistanceHorizonMpc, expansionRate, transverseComovingDistanceMpc, transverseFromComovingMpc. Not even internally: angleArcsec, distanceUncertaintyFraction, cepheidAbsoluteMagnitude, cepheidPeriodDays, milkyWayAbsoluteMagnitudeV, tullyFisherAbsoluteMagnitude, hubbleTimeGyr, comovingDistanceCurveMpc, lookbackTimeGyr, angularSizeArcsec, gaiaTenPercentHorizonParsec |
| `orbital.ts` | 14 | **0** | getG, getMsun, keplerPeriod, keplerSemiMajor, orbitalVelocity, escapeVelocity, rocheLimit, solveKeplerEquation, orbitStateFromMeanAnomaly, orbitalEnergy, hillSphere, rocheLobeRatio, synodicPeriodDays, conjunctionPhase |
| `photometry.ts` | 5 | **0** | distanceModulus, distanceFromModulus, apparentMag, absoluteMag, eddingtonLuminosity (wrapper; inner fn pinned via compact directly) |
| `quantum.ts` | 18 | **0** | casimirPressure, casimirEnergyPerArea, bekensteinBits, cmbPhotonNumberDensity, drakeEquation, goedelThreshold, kerrCTCRadiusCondition, lightDeflectionAngle, lcdmAgeGyr, ageAtScaleFactorGyr, lookbackTimeGyr, hubbleDistanceMpcFlat, planckLength, planckMass, planckTime, planckTemperature, planckEnergy, planckCharge |
| `rockets.ts` | 8 | **0** | getMuEarth, visVivaSpeed, circularOrbitSpeed, hohmannDeltaV, relativisticRocketMassRatio, newtonianRocketMassRatio, twinParadox, timeDilationFactor |
| `spectra.ts` | 4 | **0** | planckRadiance, wienPeak, stefanBoltzmann, sampleBlackbody |
| `units.ts` | 12 (+8 tables) | **0** | convertLength, convertMass, convertTime, convertEnergy, convertTemperature, convertPressure, convertAngle, convertSpeed, convertData, jyToAbMag, abMagToJy, magDiffToFluxRatio |

### 4.2 `lib/surge`: 30 exported functions, 11 pinned in gates (37 %) — of which 3 are honesty stubs

| Module | Fn | Pinned | Zero-pinned functions |
|---|---|---|---|
| `ephemeris.ts` | 3 | moonRiseSet (stub `'—'`), planetVisibility (stub equality) | **sunRiseSet — the only real computation in the file** |
| `journal.ts` | 5 | 0 | bibKey, toBibtex, exportBibtex (pure formatting, non-science), downloadTextFile, printPage (browser side effects) |
| `lightcurve.ts` | 2 (+SAMPLE_CSV) | **0** | parseLightcurveCsv, lightStats |
| `lines.ts` | 3 (+table) | **0** | searchLines, redshifted, redshiftFromObserved (table wavelengths themselves are quoted data with no per-entry source — §6.3) |
| `moon.ts` | 3 | moonInfo, astroNight (5 assertions) | recommendTargets (seasonal heuristic) |
| `observing.ts` | 4 | scoreObserving (1 inequality), apodUrl | quoteForDate; apodArchiveUrl (exercised indirectly via apodUrl, never pinned) |
| `onboarding.ts` | 3 (+2 consts) | 0 | isTourDone, markTourDone (localStorage), pwaReadiness (async DOM/navigator) — non-science |
| `satellites.ts` | 4 | orbitalPeriodMin, orbitalVelocityKmS, predictPasses (stub) | orbitsPerDay |
| `snr.ts` | 2 | calcSnr (3 value + 1 NaN), exposureForSnr (roundtrip) | — |
| `unitsQuick.ts` | 1 | 0 | quickConvert |

Headline asymmetry: `lib/surge` (night-planner helpers) has the only scripted science gate although
its pinned set is mostly stubs/heuristics/formats; `lib/astro` (the actual formula library ported
from `AstroMath.swift`) has 6/132 functions pinned, concentrated in 2 modules from one recent LV wave.

## 5. NaN / unknown / throw / clamp contracts (as implemented, per module family)

Three incompatible contracts coexist; same-named duplicates disagree. Nothing here is decided —
proposals in §7 pin only behaviors needed for numeric identity, contract corners are deferred to Q-N15-3.

| Family | Modules | Invalid-input behavior | Exemplars pinned today | Unpinned corners found |
|---|---|---|---|---|
| **Throw** | blackholes, exo, orbital, photometry, spectra, most of quantum/rockets/cosmology/units (`linConvert`), compact `assertFinite` | `Error("…musí být…")` on non-finite / ≤0 | isco NaN spin, salpeter NaN η (§3.1) | — |
| **NaN-return** | ladder (stated header contract, `ladder.ts:5` "nikdy nevyhazuje"), surge `snr`/`satellites`, `astroNight` (NaN hours + null times), `lines.redshiftFromObserved` (lab≤0), `unitsQuick` (error-object instead) | Returns NaN / `[]` / `'—'` | calcSnr frames=0 (§2.1 #11) | ladder: **zero** NaN pins despite ~29 functions; satellites alt<0; astroNight invalid date/lat/lon |
| **Silent clamp** | salpeter ratio floor 1e-9; bpt spin clamp [0,0.9998] (retrograde silently → 0); planckRadiance exponent>700 → literal 0 (true underflow limit, not unknown); sampleConic radius filter | Saturates | salpeter clamp (§3.1) | bpt clamps unpinned (B9) |
| **Silent NaN/∞ (no guard)** | `gwCatalog.chirpMass` (neg/zero-sum), `cosmology.expansionE` (negative radicand → NaN; no validation at all), `iscoRadiusOverM` \|a\|>1 → NaN via fractional pow of negative, `rockets.relativisticRocketMassRatio` β≥1 → ∞/NaN, `quantum.lcdmAgeGyr` h0≤0 → ∞, `hubbleDistanceMpcFlat` h0=0 → ∞, `kepler2d.speedAtRadius` negative radicand → NaN, `spectra.sampleBlackbody` points≤1 → throws indirectly via planckRadiance(NaN) | Undefined-by-accident | none | All listed; pinning these as-is would bless accidents — Q-N15-3 first |
| **Unknown ≠ 0 (correct)** | gwCatalog mf null → remnant/radiated `null` (but `remnantExceedsTotal=false` boolean coercion, Q-N15-10); `lightStats([])→null`; `parseLightcurveCsv("")→[]`; kepler2d `periodS=null` for e≥1 (but `a=Infinity` parabolic — mixed convention); predictPasses `[]`; moonRiseSet/planetVisibility `'—'`/"nevypočtena"; srs legacy `updatedAt→0` (metadata, §3.4) | null/empty/sentinel | GW nulls (§3.2), calcSnr NaN (§2.1) | lightStats null, astroNight NaN-hours, kepler2d null period unpinned (B17/B15) |
| **Unknown → 0 collision** | `scoreObserving` invalid ranges → `{score:0, grade:"Neplatné vstupy"}` — score 0 collides with genuine worst score, disambiguated only by grade string | 0 + grade | none | Pin current pair `(0, grade)` or change — Q-N15-3 |
| **Accepts unphysical** | `salpeterTimeYears` negative η → negative time; `redshiftFromObserved(lab>0, obs<0)` → z<−1; `hubbleRecessionVelocity(d<0)` → negative v (ladder finite-check only); `drakeEquation` accepts 0 (fine, boundary) | Returns values | none | Q-N15-3 |

Duplicate-name contract conflicts (same function name, opposite invalid behavior):
`distanceModulus` photometry (throws ≤0) vs ladder (NaN ≤0); `distanceFromModulus` same split;
`hubbleDistanceMpc` cosmology (throws) vs ladder (NaN) vs quantum `hubbleDistanceMpcFlat` (throws on
v<0 but not on h0≤0); `lookbackTimeGyr` ×3 (cosmology throws/trapezoid, ladder NaN/Simpson, quantum
throws/age-difference) with **different default parameter sets** (§6.2).

## 6. Constants: sources, duplication, internal consistency

### 6.1 `ASTRO_CONSTANTS` (55 entries, `constants.ts:12-68`)

- Structure: symbol/name/value/unit/description/category, optional `uncertainty`, optional
  `exact:true`. Only **one** entry cites a versioned source in its description: G
  ("CODATA 2022", value 6.6743e-11, σ 1.5e-15). Astronomical nominal entries cite IAU 2015 in text
  (M☉/R☉/L☉ descriptions). Ωm/ΩΛ descriptions say "Planck 2018".
- `exact:true` set = SI-2019 definitional constants and exact derivations (c, h, ħ, kB, σ, NA, R,
  F, atm, Vm, e, eV, Φ0, G0, RK, KJ, AU, pc, ly, yr, R☉, L☉, gn) — **plus `b` (Wien constant,
  2.897771955e-3 m·K)**, whose defining equation involves the transcendental Planck root
  (x≈4.9651142317…); CODATA-style practice lists `b` with an uncertainty. Flagged Q-N15-1, not decided.
- No uncertainty and no exact flag: R⊕, MJ, Ωm, ΩΛ. H0 = 70 with `uncertainty: 0.5` and description
  "Výchozí hodnota pro výpočty (nastavitelná 60–80)" — the 0.5 is unsourced within the repo and
  matches neither ladder Planck 67.36±0.54 nor SH0ES 73.04±1.04 (both cited in `ladder.ts:23-30`).
- Measured entries carry CODATA-style uncertainties (mp, mn, me, u, a0, α, α⁻¹, R∞, Eh, λC, re, σT,
  μB, μN, ℓP, tP, mP, TP, Z0, ε0, μ0, Mu, mp/me, M☉, M⊕) but no per-entry source/version field.

### 6.2 Duplication scan (literal search over `src/lib`, tests excluded)

Every physics module re-declares its own literals instead of importing `constants.ts`:

- `G=6.6743e-11`: blackholes, compact, constants, exo, gw, orbital, quantum (+ `studio/presets.ts`, outside lib scope).
- `c=299792458`: 11 astro files + `surge/unitsQuick.ts` (+ viz/studio).
- `ħ`: compact/blackholes/quantum use full `1.0545718176461565e-34` (= h/2π from the exact h);
  constants table rounds/truncates to `1.054571817e-34` (rel. diff 6.1e-10).
- `σT`: compact `6.652458705e-29` vs constants `6.6524587321e-29` (rel. diff 4.1e-9, only
  cross-checked today via §3.1 Eddington ratio at 5e-7).
- `M☉=1.98847e30`, `M⊕=5.97217e24`, `R☉=6.957e8`, `AU`: constants/units/unitsQuick use integer
  `149597870700`; exo uses `1.495978707e11` (same intended value).
- Parsec mantissa: `3.08567758149137` (constants, cosmology ×1e6 as MPC_M) vs
  `3.0856775814913673` (gw, ladder PC_M, quantum) — rel. diff ~1e-16, float noise only.
- Year: `31557600` (constants yr, units TIME yr) vs `3.15576e7` (ladder, quantum) — identical value.
- `μEarth`: rockets `3.986004356509e14 m³/s²` vs satellites `398600.4418 km³/s²` (=3.986004418e14)
  — rel. diff 1.54e-8, neither file states a source (Q-N15-5). ISS circular speed agrees to
  7.7e-9 rel. anyway (B11 cross-pin).
- **Three H0/Ω default sets**: constants+cosmology (70, 0.315, 0.685 — cosmology.ts defaults mirror
  constants), ladder Planck (67.36, 0.3153, 0.6847, cited Planck 2018 A&A 641 Tab. 2) + SH0ES
  (73.04±1.04, cited), quantum (67.36, 0.3153, Ωr=9.2e-5). Any cross-module numeric comparison
  MUST pass parameters explicitly (B7 does). Which set is canonical: Q-N15-2.

### 6.3 Internal relations recomputed from the table itself (Decimal/float, this inventory)

**Consistent cluster** (observed rel. diff ≤ stated truncation): R=NA·kB (0.0),
F=NA·e (~0), KJ=2e/h (0), G0=2e²/h (0), Φ0=h/(2e) (1.9e-16), RK=h/e² (5.6e-16),
Vm=R·273.15/1e5 (1.9e-14), σ=2π⁵kB⁴/(15c²h³) (3.3e-11, =10-digit truncation bound),
Z0=μ0·c (8e-14), ε0=1/(μ0c²) (1.2e-12), α⁻¹ vs 1/α (4.3e-12), R∞=α/(4πa0) (5.9e-12),
ħ vs h/2π (6.1e-10, truncation), tP vs ℓP/c (1.2e-7, 7-digit truncation).

**Inconsistent cluster — the battery's one currently-failing candidate (B3/Q-N15-1):**
every relation involving the table's `me = 9.1093837015e-31` disagrees with the value implied by
the table's other entries by the **same factor ≈ +1.36e-9 relative**:

| Relation | From table entries | Tabulated | Rel. diff |
|---|---|---|---|
| mp/me | 1836.1526759209592 (Decimal: 1836.1526759209595031…) | 1836.152673426 | +1.36e-9 |
| Eh = α²·me·c² | 4.3597447162242650e-18 | 4.359744722206e-18 | −1.37e-9 |
| λC = h/(me·c) | 2.426310238683e-12 | 2.42631023538e-12 | +1.36e-9 |
| a0 = ħ/(me·c·α) (ħ=h/2π) | 5.291772112670741e-11 | 5.29177210544e-11 | +1.37e-9 |
| μB = eħ/(2me) | 9.274010078e-24 | 9.2740100657e-24 | +1.33e-9 |
| re = α·λC/(2π) (tab λC) | 2.8179403242826155e-15 | 2.8179403205e-15 | +1.34e-9 |

All six imply `me` ≈ 9.1093837015e-31 × (1+1.36e-9) ≈ 9.1093837139e-31 — i.e. the me entry is
consistent with a different source vintage than mp, α, Eh, λC, a0, μB, re, mp/me in the same table
(the discrepancy is ~4× the tabulated σ(me)=2.8e-40 and ~200× truncation). This inventory does
**not** assert any external CODATA value and does not decide which entries to correct (N16/Q-N15-1).
Per roadmap stop rule: do not weaken a future tolerance to make B3 pass; resolve provenance first.

Other quoted-data tables without per-entry provenance (battery can only regression-pin, never
science-verify, from repo alone): `SPECTRAL_LINES` wavelengths (`surge/lines.ts:13-33`, 19 lines, no
source field), ladder measured anchors (Proxima 768.07 mas, LMC 49590 pc, Virgo 16.5 Mpc — cited in
comments), `gw-events.json` masses (src_ref exists per event — the exception, §3.2).

### 6.4 Conditions-stated audit (roadmap acceptance: "conditions stated")

Present in code comments: snr Poisson-only/no-background disclaimer (`snr.ts:23`, exemplary);
moon/astroNight simplified-model disclaimers incl. ±16 min equation-of-time note
(`ephemeris.ts:38`); satellites circular-orbit + predictPasses stub honesty; cosmology linear
Hubble "malé z" (`cosmology.ts:8`); ladder source citations per rung (best in repo); compact BPT
anchors in comment (`compact.ts:42`); kopparapu regime names; roche fluid coefficient formula.
**Missing/ implicit**: exo radial-velocity amplitude — sin i = 1 (edge-on) unstated
(`exo.ts:15` formula comment has no inclination condition); transit depth — uniform-disk, no limb
darkening unstated (`exo.ts:9`); HZ — cloud/albedo model absorbed in Kopparapu coefficients,
unstated beyond regime names; photometry apparent/distance modulus — extinction = 0 unstated
(`photometry.ts:7-31`); blackholes Hawking temperature/entropy — non-rotating, uncharged implicit
(only ISCO/photon-sphere labels say Schwarzschild); gw strain/inspiral — circular, leading-order
quadrupole implicit (`gw.ts:14,25`); surge `cmbPhotonNumberDensity` — temperature assumption
absent (constant return, `quantum.ts:27-30`). Flagged as Q-N15-11 (copy/provenance decision);
numeric pins in §7 do not depend on these wordings.

## 7. Proposed battery additions, ranked

Conventions: expected values are **hardcoded literals derived in this inventory from in-repo
constants/formulas** (Decimal/float recomputation shown by the derivation column), never by calling
the function under test. Tolerances: `rel1e-12` = exact integer/rational algebra on identical float
literals; `rel1e-9` = identical literals + pow/sqrt/log (≤ ~10 ulp, margin ~100×);
`rel1e-6` = cross-file truncated literals (ħ 6e-10, σT 4e-9, 7-digit table values ≤2.3e-7 half-ulp)
or cross-grid quadrature; comment-anchor tolerances are ≥ comment rounding unit. JS `Math.*` vs
this inventory's Python: both IEEE-754 double; summation order replicated where relevant; every
proposed tolerance has ≥10× margin over the observed Python↔formula difference unless stated.
Route strength: **A** = expected from a different algebraic/table route; **B** = hardcoded literal
regression (falsifies future edits/typos, not premises); **C** = identity/roundtrip (weakest,
labelled).

### P0 — gate the ungated, pin the constants, solar anchors

| # | Function (input) | Expected | Derivation (in-repo) | Tol & rationale | Route |
|---|---|---|---|---|---|
| B1 | `runLadderChecks()` → all `passed===true` (11 checks) + `parallaxDistanceParsec(1)===1`, `parallaxArcsec(1)===1` | all true / 1 | Internal anchors already in `ladder.ts:371-460`, incl. external Wright-calculator D_C(1)≈3395 Mpc ±3 % (observed Simpson value 3402.6925373983, +0.23 %) | Boolean; internal 3 % anchor unchanged | A/B mixed: converts UI-only self-check (`LadderPage.tsx:107`) into a gate; falsifies ~16 ladder functions at once |
| B2 | Constants exact relations (table vs itself): ħ=h/2π; R=NA·kB; F=NA·e; Φ0=h/(2e); RK=h/e²; KJ=2e/h; G0=2e²/h; Vm=R·273.15·1e-5; σ=2π⁵kB⁴/(15c²h³); Z0=μ0·c; ε0=1/(μ0c²); α⁻¹=1/α | observed diffs §6.3 (0 … 6.1e-10 ħ, 3.3e-11 σ) | `constants.ts` values only | rel1e-12 for F/R/KJ/G0/Φ0/RK/Vm (obs ≤2e-14); rel1e-9 for ħ, σ, ε0, Z0, α⁻¹ (obs ≤6.1e-10, tol > truncation, catches ≥1e-9 transcription errors) | A (table-internal, independent of any function) |
| B3 | **BLOCKED candidate** mp/me, Eh, λC, a0, μB, re relations (§6.3 table) | consistent me within rel ≤3e-10 (combined tab σ) | table entries | Currently **fails by 1.36e-9** — do not add as passing pin and do not widen tol; resolves only via Q-N15-1 provenance decision | A — most valuable falsifiable check found |
| B4 | `schwarzschildRadius(1.98847e30)=2953.3393820668784` m; `iscoRadius(that)=8860.018146200635`; `photonSphereRadius=4430.009073100317`; `meanDensityInsideSchwarzschild(M☉)=1.8428515995982211e19` kg/m³; `hawkingTemperature(M☉)=6.170073828591918e-08` K; `bekensteinHawkingEntropy(M☉)=1.0489548855362513e77`; `evaporationTimeSeconds(M☉)=6.613470759888249e74` s; `wienPeakWavelength(5778)=5.0151816458982347e-07` m | as listed | 2GM☉/c², ħc³/(8πGM☉kB) with ħ=h/2π (exact h), πc³rs²/(Għ), 5120πG²M³/(ħc⁴) — G, c, M☉, kB, b from `constants.ts`; 5778 K is a fixture input | rel1e-9 (identical literals; ħ route via exact h avoids table-ħ truncation) | B (literal) + A for rs (table route) |
| B5 | `keplerPeriod(149597870700, 1.98847e30)=31557718.872965652` s (ratio to yr 31557600: 1.0000037668569743); `orbitalVelocity(M☉,AU)=29785.142169221024` m/s; `escapeVelocity(M☉,AU)=42122.55201292316`; `escape/orbital=√2`; `keplerSemiMajor(31557718.872965652,M☉)=AU`; `rocheLimit(1,1,1)=1.2599210498948732` (∛2), fluid ×1.9365079365079365 (=2.44/1.26); `hillSphere(1000,24,1)=2000`; `synodicPeriodDays(2,3)=6`; `conjunctionPhase(2,4,1)=0.25`, `(2,4,4)=0`; `orbitalEnergy(2,0.5,4)={−1,1,3}`; `rocheLobeRatio(1)=0.3789205183804563`; `getG()=6.6743e-11`, `getMsun()=1.98847e30`; `solveKeplerEquation`: residual `E−e·sinE−M≈0` for (M=1,e=0.5) and (M=3,e=0.9); `orbitStateFromMeanAnomaly(1,0,π/2,1)`: x≈0,y=1,vx=−1,vy≈0,r=1 | as listed | AU/M☉/G/yr from `constants.ts`; integer anchors (∛8=2, synodic 6/1) are exact algebra; Kepler residual is the defining equation itself (independent of solver internals) | rel1e-9 literals; rel1e-12 exact anchors & √2 & yr-ratio (abs 1e-12); residual abs1e-12 (solver stops at 1e-14 step, `orbital.ts:61`) | A (residual, integer anchors) / B / C (semiMajor roundtrip) |
| B6 | `distanceModulus(10)=0, (1)=−5, (1000)=10, (10000)=15`; `distanceFromModulus(0)=10, (15)=10000`; `apparentMag(−19.3,10)=−19.3`; `eddingtonLuminosity(M☉)={watts:1.2571032001830631e31, solar:32839.68652515839}` — all `photometry.ts` (throw-contract twin of ladder, pin separately) | as listed | 5·log10(d)−5 definition at powers of ten; watts via compact literals; solar via L☉=3.828e26 (identical literal in both files) | abs1e-12 (exact powers); rel1e-9 watts/solar; **plus** cross-check watts vs table-σT derivation 1.2571031950620245e31 at rel1e-7 (tol > observed 4.1e-9 literal diff, < typo scale) — complements existing §3.1 ratio pin | A |
| B7 | Cross-implementation cosmology⇄ladder with **explicit identical params** (h0=70, Ωm=0.315, ΩΛ=0.685): `comovingDistanceMpc(1)`: cosmology 3274.930346 vs ladder 3274.930295 Mpc; `lookbackTimeGyr(2)`: 10.132034 vs 10.132028 Gyr; `expansionE(0)=1`; `hubbleDistanceMpc(1,70)=4282.7494` (=299792458/70000, MPC cancels algebraically); `hubbleRedshift(4282.7494,70)=1` | as listed | Trapezoid N=1000 (`cosmology.ts:34`) vs Simpson 2048 (`ladder.ts:174`) — two independent quadratures/parameterizations; observed rel diffs ≤8.9e-8 (comoving z∈{0.1,0.5,1,2}), ≤5.9e-7 (lookback z=2) | comoving rel1e-6 (≥11× observed); lookback rel1e-5 (≥17× observed, trapezoid O(dz²)); expansionE abs1e-15; hubble rel1e-12 | **A (strongest available route: two implementations)** — requires explicit params per Q-N15-2 |

### P1 — remaining astro modules

| # | Function (input) | Expected | Derivation | Tol & rationale | Route |
|---|---|---|---|---|---|
| B8 | `planckLength()=1.6162550244237053e-35` (tab 1.616255e-35); `planckMass()=2.1764343427178984e-08` (tab …434e-8); `planckTime()=5.391246448313604e-44` (tab …247e-44); `planckTemperature()=1.4167841621573426e+32` (tab …784e32); `planckEnergy()=1956081636.6983728` J (tab mP·c²=1.956086…e9); `planckCharge()=1.8755460384151476e-18` C; `lightDeflectionAngle(M☉,R☉)=8.490267017584816e-06` rad (=1.7512432813682448″ vs code-comment anchor 1.751″); `casimirPressure(1e-6)=−1.3001257732443657e-03` Pa; `casimirEnergyPerArea(1e-6)=−4.333752577481219e-10` J/m² (ratio/d=1/3); `bekensteinBits(1,1)=2.867197064293303e+26`; `goedelThreshold()=0.8813735870195429`; `drakeEquation(0.01,1e6)=10000`; `kerrCTCRadiusCondition(1)=false`, `(1.0000001)=true`; `hubbleDistanceMpcFlat(67.36,67.36)=1`; `lcdmAgeGyr()=13.795200389616948` Gyr, `ageAtScaleFactorGyr(1)` equal within grids, `lookbackTimeGyr(1)=7.953447243521213` | as listed | √(ħG/c³) etc. with ħ=h/2π, G/c/kB/ε0/ℓP/mP/tP/TP/M☉/R☉ from table; deflection 4GM☉/(c²R☉); Casimir π²ħc/(240d⁴), /(720d³); age quadrature defaults (`quantum.ts:58`) replicated | Planck-vs-tab rel1e-6 (obs ≤1.6e-7; >7-digit half-ulp 2.3e-7, ≪ exponent-typo effects); deflection literal rel1e-9 + comment anchor rel1e-3 (comment 4 s.f.); Casimir rel1e-9; age literal rel1e-6, ageAt(1) cross-grid rel2e-6 (obs 7.0e-7, grids 2000 vs 1500) | A (tab Planck values are a separate route) / B |
| B9 | `bptEfficiency(0)=0.057190958417936644` (=1−√(8/9)); `bptEfficiency(0.998)=0.3209941656162`; `fermiMomentumNeutron(1e15)=0.05471013340933153`, ratio f(8e15)/f(1e15)=2; `apparentSuperluminalBeta(0.8,0.8)=1.3333333333333333` (β=.8, sinθ=.6 → .48/.36); pole `apparentSuperluminalBeta(1,1)` throws; `fermiMomentumNeutron(0)` throws | as listed | η(0) exact algebra via E_ISCO(r=6,a=0)=√(8/9) — independent of impl's Bardeen route; 0.998 anchor = code comment "η(0.998)≈0.321 (Thorne)" (`compact.ts:42`); fermi ħ(3π²ρ/mn)^⅓/(mn·c), ħ=h/2π, mn=tab | bpt(0) abs1e-12; bpt(0.998) abs1e-3 vs comment (obs diff 6e-6; comment rounding 5e-4) **and** rel1e-9 literal; fermi rel1e-9, scaling rel1e-12 | A |
| B10 | `transitDepthPpm(0.01)=100`; `geometricTransitProbability(1,1)=0.004650467260962157`; `kopparapuHZInner(1)=0.950443247520335`, `Outer(1)=1.6760038078849773` (Teff default 5780); `radialVelocityAmplitude(1,1,365.25)=0.08945679636122726` m/s; `semiMajorFromPeriod(365.25,1)=149597495025.32397` m; `dopplerWavelength(1e-6,0.5c)=1.7320508075688772e-06` (√3); `redshiftFromWavelength(1,1.5)=0.5`; `radialVelocityFromRedshift(1)=179875474.8` (0.6c); `wavelengthFromRedshift(2,1)=4` | as listed | R☉/AU, √(1/1.107), √(1/0.356) coefficients in code; K with M⊕/M☉ (tab) at P=365.25 d (Julian yr/86400, tab yr); a via GM☉P²/4π² | rel1e-9 literals (K rel1e-9); semiMajor vs tab AU ratio 0.9999974887698985 at abs1e-5 (obs offset 2.5e-6 from nominal GM☉/Julian mismatch — tol must exceed it, stated honestly); exact anchors abs1e-9/rel1e-12 | B (+ordering inner<1<outer at L=1 as weak A) |
| B11 | `timeDilationFactor(0)=1`, `(0.6)=1.25`; `twinParadox(0.8,10).earthYears=16.666666666666668` (γ=5/3); `circularOrbitSpeed(getMuEarth(),6791000)=7661.29207172976` m/s; cross-check vs `surge orbitalVelocityKmS(420)`=7.66129213082409 km/s; `visVivaSpeed(μ,a,r)` at a=r equals circular; `hohmannDeltaV(μE,7e6,7e6)`: dv≈0, `transferTimeS=2914.258341321741`; `relativisticRocketMassRatio(0.01,0.01)=2.718372444800622`; `newtonianRocketMassRatio(0.01,0.01)=2.718281828459045` (=e); `getMuEarth()=3.986004356509e14` | as listed | 3-4-5 triangle exact; μ literals in-file; TOF=π√(aT³/μ) | exact anchors rel1e-12; literals rel1e-9; cross-module rel1e-6 (μ literals differ 1.54e-8 rel → speed 7.7e-9 obs); hohmann dv abs1e-6 m/s (float cancellation 2/r−1/r) | A (exact/cross) / B |
| B12 | `chirpMassSolar(34.6,30.0)≈28.0331504940` (duplicate of gwCatalog, throwing twin); `gwStrainEstimate(400)=2.1783687027801614e-21` (per-1-Mpc coefficient 8.713474811120646e-19; **400 Mpc is a fixture input, not a repo claim about GW150914 distance**); `inspiralTimeSeconds(M☉,M☉,R☉)=2369830425334910.5` s; `hulseTaylorPdot()=−2.4001975000868665e-12` literal **and** within rel5e-3 of code-comment measured −2.4025e-12 (obs diff 9.6e-4) | as listed | (Gℳc)^{5/3}… with G/c/M☉/pc literals in `gw.ts`; HT formula with in-code m1=1.441,m2=1.387,e=0.617,Pb=7.75h | chirp abs5e-4 (match existing gwCatalog style); strain/inspiral rel1e-9 (identical literals); HT literal rel1e-9, measured anchor rel5e-3 (inputs rounded to 3 s.f. in code → derived Ṗ uncertainty few×1e-3; falsifies exponent/coefficient errors, not sub-% premise) | A for HT-measured; B else |
| B13 | `stefanBoltzmann(1)=5.670374419e-08` (=σ tab), ratio SB(2)/SB(1)=16; `stefanBoltzmann(5778)=63200699.73478983`; `wienPeak(5778)=5.0151816458982347e-07`; `planckRadiance(wienPeak(5778),5778)=2.6376255458234258e13`; `sampleBlackbody(5778)` argmax = 509.76893426636525 nm; `planckRadiance(50e-9,100)=0` (exponent>700 guard branch) | as listed | σ/b/h/c/kB tab literals (identical in `spectra.ts`); Wien λ=b/T; Bλ peak literal; grid: 120 log-spaced pts 50–5000 nm, step factor 1.0394574653722628; guard: exponent hc/(λkT)≈2878>700 | SB/Wien/Planck rel1e-9; argmax vs Wien rel3e-2 (obs offset 1.65 % < one grid step 3.95 % — tol < step falsifies off-by-one-grid) | A (argmax-vs-Wien is two formulas) / B |
| B14 | `convertTemperature(−40,'C','F')=−40`; `(0,'C','K')=273.15`; `(212,'F','K')=373.15`; `jyToAbMag(3631)=−6.562228223039313e-05`; `abMagToJy(0)=3631`; `magDiffToFluxRatio(5)=0.01`, `(−5)=100`; `convertLength(1,'pc','ly')=3.2615637771674364`; `convertMass(1,'Msun','kg')=1.98847e30`; `convertEnergy(1,'eV','J')=1.602176634e-19`; `convertSpeed(1,'c','ms')=299792458`; `convertLength(NaN,…)` throws | as listed | pc/ly/M☉/eV/c literals identical in `units.ts` tables vs `constants.ts`; −40 fixed point; AB: −2.5log10(3631)+8.9 (3631 Jy zero point stated in `units.ts:103` — observed −6.6e-5 ≠ 0 exposes the rounded 8.9 offset, pin it as-is) | abs1e-9 temperature (float offset 255.3722222222222); jy abs1e-9 (near-zero crossing — reltol meaningless); others rel1e-12 | A (cross-file literals) / B |
| B15 | `elementsOf({1,0},{0,1},1)`: e≈0, kind circular, a=1, p=1, rp=ra=1, periodS=2π, energy=−0.5; escape `{0,√2}` at μ=r=1: kind parabolic, a=Infinity, periodS=null, ra=Infinity; `speedAtRadius(1,Infinity,1)=1.4142135623730951`; `sampleConic(circular,1,361)` all radii =1 (count 361); `elementsOf({0,0},…)` throws | as listed | Circular state v=√(μ/r) by definition; vis-viva 2/r−1/a with 1/∞=0 | abs/rel1e-12 at **unit scale only** — impl thresholds are absolute 1e-12 on energy (`kepler2d.ts:31,44`), scale-dependent at astrophysical μ/r (Q-N15-7); do not generalize pin beyond μ=r=1 | A at unit scale |

### P1/P2 — ladder direct, surge remainder, contracts, formatting

| # | Function (input) | Expected | Derivation | Tol & rationale |
|---|---|---|---|---|
| B16 | Ladder direct pins (NaN-contract module): `parallaxDistanceParsec(0/−1/NaN)=NaN` (×3 `Number.isNaN`); `angleArcsec(1,1)=206264.80624709636` (=648000/π); `distanceModulus(10)=0` (ladder twin of B6); `distanceUncertaintyFraction(0.15)=0.07151930523760641`, `(0.4)=0.20226443461741295` (comments: ≈7 %, ≈20 %); `cepheidAbsoluteMagnitude(10)=−4.24`, `cepheidPeriodDays(−4.24)=10`; `milkyWayAbsoluteMagnitudeV()=−20.942574989159954`, `tullyFisherAbsoluteMagnitude(220)`=same, `(440)=−23.952874945799767`; `hubbleDistanceHorizonMpc(67.36)=4450.600623515439` (comment ≈4451), `hubbleTimeGyr(67.36)=14.515917780296752` (comment ≈14.5); `expansionRate(0)=1`; `comovingDistanceMpc(0)=0`, `(−1)=NaN`; `luminosityDistanceMpc(1)` Planck literal 6805.3850747966 (=2×3402.6925373983, flat ⇒ D_M=D_C); `gaiaTenPercentHorizonParsec()=5000`; `typeIaPeakAbsoluteMagnitude()=−19.3` | as listed | slope/zero-point, M☉V=4.81, L=2e10, c/H0, KM_PER_MPC/YEAR_S literals in `ladder.ts`; log10(10)=1 exact | rel1e-9 literals; cepheid abs1e-12/rel1e-12 (exact log10(10)); NaN pins exact predicate. (B1 already covers several via runLadderChecks; B16 pins the uncovered rungs 2–3 + NaN contract) |
| B17 | Surge remainder: tighten `orbitalPeriodMin(420)=92.8240099547169`, `orbitalVelocityKmS(420)=7.66129213082409` (keep §2.1 loose pins or replace — literal now derived from in-file μ/R); `orbitsPerDay(420)=15.51322767355652`; `orbitalPeriodMin(−1)=NaN`, `orbitalVelocityKmS(−1)=NaN`; `moonInfo(2000-01-21T12:36:01.438Z).illumination=1` (REF+ SYNODIC/2 = +1275721438.45 ms), quarter `2000-01-14T03:25:00.719Z → 0.5`; `astroNight(invalid date,50)`: hours NaN + dusk/dawn null + whiteNight false; `astroNight(summer,89)`: whiteNight true **and** hours 0 (pair-pin, Q-N15-9); `sunRiseSet(2026-06-21,0,0)`: rise `05:56 UTC`, set `18:03 UTC` (±1 min if parsed); `scoreObserving(cloud100…)=20` exact (from §2.1 #17 derivation), perfect-conditions `=100` exact, invalid seeing 6 → `{0,"Neplatné vstupy"}` (current behavior, Q-N15-3) | as listed | μ=398600.4418, R=6371 in-file; SYNODIC/REF_NEW in `moon.ts:25-27`; Cooper declination −23.44°·cos(2π(doy+10)/365), alt −0.833° (`ephemeris.ts:15-38`; equator solstice: cosH=−0.0158456, rise 5.9394717 h → floor-minute 05:56, set 18.0605283 h → 18:03) — **regression of the simplified model, explicitly not real-sunrise accuracy** (code note allows ±16 min) | rel1e-9 tightened literals (rationale: deterministic float on identical literals; replaces 0.1 min/0.001 loose tols); moon abs1e-6 (ms-rounded fixture dates); sunRiseSet exact strings |
| B18 | Surge data/logic: `parseLightcurveCsv(SAMPLE_CSV)` → 11 pts, first {0,12.42}, last {1,12.62}; `lightStats(·)={n:11, mean:12.491818181818182, median:12.47, std:0.08122003579706179, min:12.38, max:12.62, amplitude:0.24}`; `lightStats([])=null`; `parseLightcurveCsv("")=[]`; malformed-row skip `"time,mag\n1,10\nbad,row\n2,20"` → [{1,10},{2,20}]; `redshifted(656.28,1)=1312.56`; `redshiftFromObserved(656.28,1312.56)=1`; `redshiftFromObserved(0,100)=NaN`; `quickConvert("wave-nm",500)` → eV 2.479683968664005, freq 5.99584916e14 Hz; `quickConvert("length-km",149597870.7)` AU=1; `quickConvert(·,NaN)` → `[{label:"Chyba",…}]` | as listed | SAMPLE_CSV literals in-file; std is **population** ÷n (÷(n−1) would give 0.08518429219265485 — pinning current convention, Q-N15-8); Hα 656.28 test-fixture input; hc/λ/e with tab-exact h, c, e literals (`unitsQuick.ts:47-48`) | rel1e-9 (amplitude abs1e-9, float obs 0.23999999999999844); exact arrays |
| B19 | gwCatalog missing branches: synthetic event {m1:10,m2:10,mc:8.705505632961241,mf:25,…} → `remnantExceedsTotal=true, radiatedMass=null`; mf==total boundary (20) → exceeds true, radiated null (strict `<`); mf just below total → radiated = difference | rule values | Code rule `gwCatalog.ts:70-71` stated as regression spec (not a science claim) | exact |
| B20 | Contract spot-pins (one per family, §5): throw — `schwarzschildRadius(0)`, `keplerPeriod(0,1)`, `dopplerWavelength(1,c)` (β≥1), `photometry.distanceModulus(0)`; NaN — `ladder.parallaxDistanceParsec(0)` (B16), `exposureForSnr(20,20,0,0)=NaN`; clamp — `bptEfficiency(−0.5)=bptEfficiency(0)`, `bptEfficiency(2)=bptEfficiency(0.9998)` | as listed | Branch conditions in source | exact/throws. (Silent-NaN corners in §5 deliberately **not** proposed as pins pending Q-N15-3) |
| B21 | Learn: no new numeric pins proposed from repo alone. `7400 ppm` cannot be re-derived from repo constants (no Jupiter radius in `constants.ts`; MJ is mass only), so existing pins stay quoted-data regressions. Proposed instead: (i) inventory count of numeric literals inside `eq.*`/`kb.*` backs (provenance-per-number gap list for N05/N07), (ii) extend negative-string pins only with numbers already corrected elsewhere in repo history — neither is a tolerance-bearing numeric test | — | §3.3 evidence | — |
| B22 | Adjacent viz: `estimatePeriod(detectDips(synthLightCurve(300,40,0.02,5,0.003),0.02)) === 40` (seeded default seed=5; median of start gaps) — exact integer; keep existing statistical bounds as-is | 40 | `viz/lightcurve.ts:68-78` median-upper definition on seeded data | exact (deterministic seed) |
| B23 | Formatting/data pins (cheap, non-science): `searchConstants("")` → length 55; `searchConstants("planck")` → 9 entries symbols [h, ħ, b, ℓP, tP, mP, TP, Ωm, ΩΛ] (b via description "Planckovy křivky", Ωm/ΩΛ via "Planck 2018"); `formatConstantValue(0)="0"`, `(299792458)="2.99792×10^8"`, `(5e-8)="5.00000×10^-8"`, `(12345)="12345"` | as listed | Counted from `constants.ts` rows/fields; `toPrecision(6)` semantics | exact strings/counts |

### Explicitly not proposed (and why)

- Any pin whose expected value needs a number absent from the repo (external ephemerides, CODATA
  web values, GW150914 distance, Jupiter radius, CMB temperature for the 410.7 cm⁻³ constant in
  `cmbPhotonNumberDensity` — regression-pin `=410.7` only if desired, labelled quoted-data).
- Pins blessing the silent-NaN/unphysical corners in §5 (`redshiftFromObserved` obs<0, negative
  salpeter η, gigascale kepler2d classification, `lcdmAgeGyr(0)`) — contract decisions (Q-N15-3)
  must precede them; pinning accidents would freeze them.
- Re-deriving `exp`/`log` identities already covered by construction (the §2.1 #16 pattern).

## 8. Q-flag register (flagged, never decided here)

| ID | Question | Evidence | Blocks |
|---|---|---|---|
| Q-N15-1 | Constants provenance: per-entry source/version (only G cites CODATA 2022); `b` marked `exact:true`; H0 `70±0.5` unsourced; Ωm/ΩΛ/R⊕/MJ without uncertainty; **me-vintage cluster §6.3 (+1.36e-9)** | §6.1, §6.3 | B3; any CODATA claim for the table as a whole. Owner suggested: N02/N16 |
| Q-N15-2 | Canonical H0/Ωm/ΩΛ defaults: constants/cosmology (70/0.315/0.685) vs ladder/quantum Planck (67.36/0.3153/…) vs SH0ES (73.04) — which do UIs/docs present as "the" values? | §6.2 | B7 must pass params explicitly until decided |
| Q-N15-3 | Error contract per module (throw vs NaN vs clamp vs silent-NaN) and same-name duplicates with opposite contracts; unphysical-accepting corners §5; `scoreObserving` invalid→0 collision | §5 | B20 corners beyond spot-pins |
| Q-N15-4 | Wien/sRGB threshold 0.03928 (script) vs 0.04045 (provenance.tex:79); `b exact` overlaps Q-N15-1. (Verified numerically inert for 8-bit hex.) | §2.2 | Doc alignment only |
| Q-N15-5 | μEarth/Earth-R canonical literals: rockets μ vs satellites μ (1.54e-8 rel.), neither sourced | §6.2 | B11 cross-pin tol (rel1e-6 absorbs either way) |
| Q-N15-6 | σT canonical truncation (compact vs constants, 4.1e-9) for Eddington consumers incl. `photometry.eddingtonLuminosity` | §6.2 | B6 tol choice (absorbed at rel1e-7) |
| Q-N15-7 | kepler2d absolute 1e-12 energy thresholds are scale-dependent; parabolic/elliptical classification at astrophysical μ/r | `kepler2d.ts:31,43-44` | B15 generalization beyond unit scale |
| Q-N15-8 | `lightStats` population std (÷n) vs sample std (÷n−1) — intended convention for user CSVs? | `lightcurve.ts:49` | B18 std pin semantics |
| Q-N15-9 | `astroNightHours=0` during white night vs 24 polar night — hours alone ambiguous, `whiteNight` bool carries meaning; should hours be null/NaN when night never starts? | `moon.ts:88-94` | B17 pair-pin vs contract change |
| Q-N15-10 | `deriveGw`: unknown mf → `remnantExceedsTotal=false` (bool) while remnant/radiated are null — unknown-as-false acceptable? | `gwCatalog.ts:70` | B19 boundary pins (rule as-is) |
| Q-N15-11 | Missing physical conditions in comments (§6.4: RV sin i, limb darkening, extinction=0, Schwarzschild assumption, circular leading-order GW, CMB temperature) | §6.4 | Copy decisions (adjacent Q-COPY territory); no numeric block |
| Q-N15-12 | Scope beyond this node: Python/exporter numeric gates (`export-tess-slice.py --check`, seed determinism, pytest science-adjacent tests) were excluded by the spawning task; roadmap N15 inputs list them. Battery completeness across repo needs a scope decision | §1 | Spawner decision |

## 9. Deliverable form

No `patch.diff` is attached: the proposed assertions in §7 are unverified against vitest (running
vitest was outside this node's authorization — only `check-science.mjs` once, §1.3), and an
unexecuted diff risks being mistaken for a tested one. §7 is written as paste-ready specs
(function, input, expected literal, tolerance, route) mirroring existing styles
(`compact.test.ts` ratio form for relative checks; `Number.isNaN` predicates for NaN contracts).
Recommended implementation order follows P0→P1→P2 above; B3 stays out until Q-N15-1 is decided.

## 10. Limitations of this inventory

- Expected literals were recomputed in Python (IEEE-754 double, Decimal where stated) replicating
  each formula from the source — not by executing the TypeScript (except §1.3). Proposed tolerances
  carry ≥10× margin over observed cross-implementation differences; last-ulp `Math.pow` divergence
  between JS engines cannot be excluded at rel1e-12 pins (kept only for exact-integer/algebraic
  anchors where the operations are correctly rounded or integer-exact).
- `studio/presets.ts` and `lib/viz/*` duplicate some constants/formulas; noted where seen (§6.2,
  B22) but not inventoried function-by-function (outside the spawned lib/astro+lib/surge scope).
- Swift `AstroMath` originals and Python tests (roadmap N15 verifiers list them) were not inspected
  — Q-N15-12. Whether the same formulas are pinned there is unknown to this node.
- Coverage counted "pinned in gates" = vitest + check-*.mjs. UI-rendered values (LadderPage
  `runLadderChecks`, studio presets) may be visible to users without being gated — that is the gap B1 addresses.
