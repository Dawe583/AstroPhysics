# V-TEST-2 — `webapp/scripts/check-science.mjs` strengthening

Implementation node. Deliverable: `patch.diff` against `webapp/scripts/check-science.mjs`
(1 file, 3 hunks: import, tightened tolerance, replaced weak route + 3 new assertions + count
message). No commit/push/install/server/full gate. The patch was applied to the worktree
file only to run the authorized script, then reverted (`git status` clean).

## 0. Verification

Command (single run, nice):

```
$ cd webapp && nice -n19 node scripts/check-science.mjs
Science regressions passed (21 assertions).
```

Baseline before the patch was `Science regressions passed (18 assertions).` (same command).
18 existing assertions kept; none removed or weakened; 3 added (18 → 21).

## 1. Changed assertions

| # | Line | Before | After | Route |
|---|---|---|---|---|
| A | 21 | `near(orbitalPeriodMin(420),92.8,0.1)` | `near(orbitalPeriodMin(420),92.8240099547169,1e-9)` | A (formula + in-file literals) |
| B | 25 | `deepEqual(planetVisibility(winter),planetVisibility(summer))` | documented stub pin + status honesty pin | stub contract |
| C | new | — | `sunRiseSet(winter,0,0)` and `(winter,50,15)` rise/set strings | A (model constants) |
| D | new | — | `astroNight(new Date('invalid'),50,15)` exact object | contract (unknown ≠ 0) |

## 2. Derivation and tolerance rationale per assertion

### A. `orbitalPeriodMin(420)` (tightened)

Source literals, `webapp/src/lib/surge/satellites.ts:42-50`: `EARTH_MU = 398600.4418 km³/s²`,
`EARTH_R = 6371 km`; `a = 6371 + 420 = 6791 km`;

`T = (2π/60)·√(a³/μ)` min.

- `a³ = 6791³ = 313 185 171 671 km³` (exact integer, < 2⁵³).
- `a³/μ = 785 712.0535… s²`.
- High-precision (Python `Decimal`, 60 digits, π to 50 digits): `T = 92.8240099547168942757305456103735557672531961419888779191868…` min.
- Nearest IEEE-754 double: `92.8240099547169`. A plain-double Python re-implementation of the
  formula with the same literals gives exactly `92.8240099547169` (difference from the Decimal
  value 0.0 after rounding), so the literal is derived from the formula, not copied from the
  function output.

Tolerance `1e-9` min (absolute), justified by both sides:

- **Noise floor**: `ulp(92.824) = 1.421e-14` min. The evaluation is an integer cube (exact), one
  sqrt and two multiplications/one division (each ≤ 0.5–1 ulp), so the result is within a few ulp
  of the exact value; `1e-9` is ≥ 7·10⁴× that. Cross-engine `Math.pow`/`Math.sqrt` last-ulp
  variation cannot reach it.
- **Falsifiability**: sensitivity `δT/T = (3/2)·δa/a` and `−(1/2)·δμ/μ`:
  - 1 km change in `EARTH_R` or altitude (next ISS shell): `δT = 2.0504e-2` min — 2·10⁷× the tolerance;
  - last-digit change in μ (`398600.4418 → .4419`, `δμ = 1e-4`): `δT = 1.1644e-8` min — 11.6× the tolerance;
  - a missing `/60`, wrong exponent or wrong constant: O(1)–O(10) min.

The old `±0.1` min was 1e13× the ulp and larger than the entire effect of a 1 km altitude change
(0.0205 min), i.e. it could not fail for a physically meaningful parameter edit.

### B. `planetVisibility` (replaced tautology)

`ephemeris.ts:52-61`: the function ignores its date argument and returns a literal 5-entry array of
`{planet, status: "Viditelnost nevypočtena", tip}`. It is a documented stub, not an ephemeris.

The patch keeps the two-date equality (it is now explicitly a stub pin: “static notes,
date-independent by design; pin honesty, not ephemeris correctness”) and adds:

`assert.ok(planets.every((p) => p.status === 'Viditelnost nevypočtena'))`

Derivation: the literal status string in `ephemeris.ts:55-59` for all five planets. This is the
honesty property: the stub must never claim a computed visibility. No altitude/azimuth property is
derivable because no planetary ephemeris code or per-date data exists in the repo.

**Data-source note**: planet names and tips are static Czech UI copy with no external data source;
there is nothing to verify against. The equality assertion must never be cited as ephemeris
correctness.

### C. `sunRiseSet(winter, …)` (new, the only real computation in `ephemeris.ts`)

`winter = 2026-12-21T12:00Z`, 2026 non-leap → `doy = 31+28+31+30+31+30+31+31+30+31+30+21 = 355`;
`doy + 10 = 365` → `cos(2π) = 1` → `dec = −23.44°` (the Cooper-formula constants at
`ephemeris.ts:15-16`), `alt = −0.833°` (`:28`), `noon = 12 − lon/15` (`:35`).

- lat 0, lon 0: `cosH = sin(−0.833°)/cos(−23.44°) = −0.015845714…`; `H = 90.9079305°`;
  `hHours = H/15 = 6.06052870`. Rise `= 12 − 6.06052870 = 5.93947130 h = 5 h 56.368 min → 05:56 UTC`;
  set `= 18.06052870 h = 18 h 3.632 min → 18:03 UTC`.
- lat 50, lon 15: `sin 50° = 0.766044443`, `cos 50° = 0.642787610`, `sin dec = −0.397777156`,
  `cos dec = 0.917482062`; `cosH = (sin alt − sin 50°·sin dec)/(cos 50°·cos dec) = 0.492054379`;
  `H = 60.5243004°`, `hHours = 4.03495336`; `noon = 11`. Rise `= 6.96504664 h = 6 h 57.903 min → 06:57 UTC`;
  set `= 15.03495336 h = 15 h 2.097 min → 15:02 UTC`.

Tolerance: exact strings, no numeric tolerance. The smallest distance to the next minute boundary is
0.097 min (rise at 50°N); a Python↔JS libm difference is O(1e-10) h ≈ 6e-9 min, ~7 orders of
magnitude below that margin, while any change of declination model, altitude anchor, longitude
correction or latitude branch moves one of the four strings.

Condition: this pins the simplified model (no equation of time; the code note admits up to ~16 min
against a real almanac), **not** real-sunrise accuracy.

### D. `astroNight(new Date('invalid'), 50, 15)` (new)

Guard `moon.ts:82` returns exactly `{astroDusk: null, astroDawn: null, astroNightHours: NaN, whiteNight: false}`
for a non-finite date. `assert.deepEqual` under `node:assert/strict` compares `NaN` as equal
(`Object.is`), so one assertion pins all four fields.

Rationale: the unknown-not-zero rule (provenance rules 2–3/9). Hours must not be coerced to `0`
(looks like “no night”) or `24` (looks like polar night), and no dusk/dawn may be invented. No
tolerance: exact contract.

## 3. Intentionally left as stubs / weak routes

- `planetVisibility` remains a stub; B pins only its honesty and date-independence. When it gains
  a real ephemeris, B must be replaced, not relaxed.
- `moonRiseSet` remains a stub (only `rise === '—'` pinned, pre-existing).
- `predictPasses` remains a stub (`[]`, pre-existing).
- `exposureForSnr` round-trip (line 19) remains a self-route (route C) in this patch: an independent
  pin is available (`(10/5)²/10^(0.4·(20−20)) = 4 s`) but it was not in this node's requested changes.
- `orbitalVelocityKmS(420)` keeps `±0.001` (precise value `7.66129213082409`); only the period
  tolerance was requested.
- `scoreObserving` keeps `≤ 20` (N15 derived exactly 20); not requested here.

## 4. Limitations

- Only `check-science.mjs` was run, once, after the patch (plus the pre-patch baseline), on
  Node v24.20.0. No vitest, lint, typecheck or full gate was run; the patch touches a script only.
- The `sunRiseSet` strings are minute-floored by `fmtTime`, so they are regression pins with a
  0.097 min worst-case boundary margin, not continuous-value tolerances.
- The patch was generated by `git diff`, applied to the worktree file for the run, and reverted;
  `git apply --check` against the clean file succeeds.
