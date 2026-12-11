# N09-FIX — Q-ISCO-DOMAIN prograde-only policy (implementation)

- Node: N09-FIX (implementation), follow-up to N09 F1 / N23 S1 and the owner decision on `Q-ISCO-DOMAIN`.
- Owner decision implemented: restrict the ISCO/efficiency functions to the prograde domain `[0, 1]`, with an explicit documented exception, until a retrograde-spin model exists.
- Worktree: `.worktrees/pwa-ipad`, HEAD `fd84107` (read-only for this node). Scratch copy for edits/verification: `/private/var/.../opencode/impl-isco` (`git archive HEAD`, own git repo).
- `patch.diff` beside this report applies cleanly at HEAD (`git apply --check` → `PATCH-APPLIES-CLEAN`). Not applied, not committed.
- Context: HEAD currently carries the earlier option-(b) signed Bardeen branch (commit `9aefdd7`, `A1-ISCO`). This patch re-restricts the canonical module in `webapp/src/lib/astro/` per the new decision; the Studio duplicate is outside this node's ownership (see §5).

## 1. Chosen out-of-domain behavior

**Throw `RangeError`** for `spin < 0 || spin > 1` in both functions; non-finite spin keeps the existing `assertFinite` error. Clamping was rejected: it would silently return prograde values for a retrograde input, which is exactly the silent fake this item bans. Fail-loud matches the module's assert style (`compact.ts:9-11,15,22`).

Explicit documented exception (kept, in the docstrings):

- `bptEfficiency` keeps the upper clamp `a* → 0.9998`, because `E_ISCO` is `0/0` at `a* = 1` (r = 1M ⇒ numerator `1−2+1=0`, denominator `√(1−3+2)=0`). `η(1) = η(0.9998) = 0.3721065520`.
- `iscoRadiusOverM(1) = 1M` is finite, no exception needed.

Docstrings after the patch:

- `iscoRadiusOverM`: „ISCO poloměr v jednotkách M (Bardeen, prográdní): r_ISCO/M pro spin a* ∈ [0, 1]; a* = 0 dává 6M. Retrográdní větev není modelovaná, mimo [0, 1] vyhazuje RangeError."
- `bptEfficiency`: „Účinnost akrece η(a*) = 1 − E_ISCO (Bardeen–Press–Teukolsky), a* ∈ [0, 1] s horním clampem 0,9998 (E_ISCO je v a* = 1 0/0), mimo [0, 1] vyhazuje RangeError. Kotvy: η(0)=1−√(8/9)≈0.0572, η(0.998)≈0.321 (Thorne)."

For `a ∈ [0, 1]` the physics is byte-for-byte unchanged: the removed `orbit` factor was `+1` on the prograde branch, and `Math.abs(spin) === spin` there. Prograde anchors re-verified in tests: r(0) = 6, r(0.998) = 1.2369707, r(1) = 1, η(0) = 0.0571909584, η(0.998) = 0.320994166, η(1) = η(0.9998) finite.

## 2. All callers checked

`grep -rn "iscoRadiusOverM|bptEfficiency|iscoRadius\(" webapp/src` (23 hits before the patch):

| Caller | Inputs | Impact |
|---|---|---|
| `webapp/src/components/lab/WorkbenchCalcs.tsx:8,99-100,103-104` (`AgnCalc`) | `bptEfficiency(0)`, `bptEfficiency(0.998)` | inside domain, unaffected |
| `webapp/src/lib/studio/presets.ts:66-77` | duplicate implementation, signed `[−1, 1]` | **not owned by this node** — still retrograde-capable (see §5) |
| `webapp/src/components/viz/StudioCharts.tsx:6,112,187` | series `lin(-1, 1)` over the Studio copy | **not owned** — chart still sweeps `[−1, 1]` (see §5) |
| `webapp/src/lib/studio/__tests__/presets.test.ts:3,26-32` | cross-copy grid `−1..1` | **not owned** — fails after this patch (evidence in §4) |
| `webapp/src/lib/astro/blackholes.ts:38` `iscoRadius(rSchwarz)` | Schwarzschild `3·r_s`, no spin parameter | nothing to restrict; `science-battery` 3·r_s test untouched and passing |
| `webapp/src/lib/astro/__tests__/compact.test.ts`, `science-battery.test.ts` | owned tests | updated (§3) |

No other production caller exists.

## 3. Patch contents

```
 webapp/src/lib/astro/compact.ts                       | 11 +++++------
 webapp/src/lib/astro/__tests__/compact.test.ts        | 25 +++++++++++++---------
 webapp/src/lib/astro/__tests__/science-battery.test.ts | 10 ++++-----
 3 files changed, 28 insertions(+), 28 deletions(-)
```

- `compact.ts`: domain guard `[0, 1]` + `RangeError` in both functions; signed-branch code (`Math.abs`, `orbit`) removed; docstrings rewritten as above.
- `compact.test.ts`: retrograde-acceptance tests replaced by domain tests. Prograde anchors kept; monotonicity now over `[0, 0.5, 0.998, 1]`; `RangeError` pinned for `−0.5, −1, 1.0001, −1.0001` (r) and `−0.5, −1, 1.0001, −1.0001` (η); NaN still throws; the `a*=1` clamp test is unchanged.
- `science-battery.test.ts:748`: the option-(b) contract test („přijímá retrográdní spin") is replaced by the prograde-domain contract: `η(1) = η(0.9998)` and `RangeError` for `−0.5, 2, −2`.

No new user-visible copy (Q-COPY untouched); no code comments added.

## 4. Commands and outputs (scratch)

Lint (from `webapp/`):

```
$ nice -n19 npx oxlint -c .oxlintrc.json src/lib/astro/compact.ts src/lib/astro/__tests__/compact.test.ts src/lib/astro/__tests__/science-battery.test.ts
oxlint exit=0
```

Tests (changed files):

```
$ nice -n19 npx vitest run --maxWorkers=1 src/lib/astro/__tests__/compact.test.ts src/lib/astro/__tests__/science-battery.test.ts
 Test Files  2 passed (2)
      Tests  121 passed (121)
```

Whole astro lib test dir:

```
$ nice -n19 npx vitest run --maxWorkers=1 src/lib/astro
 Test Files  4 passed (4)
      Tests  142 passed (142)
```

Known out-of-scope fallout, the unowned Studio cross-copy test:

```
$ nice -n19 npx vitest run --maxWorkers=1 src/lib/studio/__tests__/presets.test.ts
 ❯ src/lib/studio/__tests__/presets.test.ts (6 tests | 1 failed)
   × souhlasí s astro kopií na mřížce −1..1
RangeError: Spin musí být v intervalu [0, 1] (prográdní doména).
 ❯ iscoRadiusOverM src/lib/astro/compact.ts:36:35
 ❯ src/lib/studio/__tests__/presets.test.ts:29:46
 Test Files  1 failed (1)
      Tests  1 failed | 5 passed (6)
```

This failure is the expected signal that the Studio duplicate must be restricted in lockstep; it is not caused by a wrong prograde value (the other 5 Studio tests pass).

## 5. Remaining Q sub-items (outside this node's file ownership)

1. `webapp/src/lib/studio/presets.ts:66-77` still implements the signed `[−1, 1]` branch; it must adopt the same `[0, 1]` + `RangeError` contract (owner: N23).
2. `webapp/src/components/viz/StudioCharts.tsx:112,187` still builds the η series over `lin(-1, 1)`; under the policy the sweep must cover exactly `[0, 1]` (or `[0, 0.998]` if the Thorne endpoint is chosen). Its subtitles („a* ∈ [−1, 1]: 0,0377 …") and the matching i18n entries (`dict-w6-viz.ts:11,196,226,411`) become wrong and need Q-COPY approval to change.
3. `webapp/src/lib/studio/__tests__/presets.test.ts:26-32` must shrink its cross-copy grid to `[0, 1]` in the same change.
4. Upper-endpoint policy stays as the documented exception: `a* ≥ 0.9998` evaluates to the clamp, while Thorne's equilibrium limit is `0.998`; deciding which one the UI teaches is still open.
5. Retrograde spin stays unmodelled until a retrograde-spin model exists (the condition named in the owner decision).

## Round 2 (final) — Studio copy, chart sweep, full-suite evidence

Expanded ownership this round: `webapp/src/lib/studio/presets.ts`, `webapp/src/lib/studio/__tests__/presets.test.ts`, `webapp/src/components/viz/StudioCharts.tsx` (the actual chart path is `components/viz/`, not `components/studio/`) in addition to the round-1 files.

### Changes on top of round 1

- `presets.ts:66-82`: the Studio duplicate now enforces the same `[0, 1]` prograde domain with `RangeError` („Spin musí být v intervalu [0, 1] (prográdní doména)."); non-finite spin throws the existing style error; the signed branch (`Math.abs`, `orbit`) is removed; the `0.9998` upper clamp at `a* = 1` is kept and documented in the same wording as `compact.ts` („s horním clampem 0,9998 (E_ISCO je v a* = 1 0/0)").
- `StudioCharts.tsx:112,187`: both η series sweeps changed from `lin(-1, 1)` to `lin(0, 1)` so the chart covers exactly the supported domain and cannot throw at runtime. **Copy untouched** (Q-COPY open): the subtitles still say „a* ∈ [−1, 1]: 0,0377 (a* = −1) → …" and are now stale; they are recorded here, not edited.
- `presets.test.ts`: the retrograde anchors (r(−1) = 9M, monotonicity over the sign, cross-copy grid −1..1) are replaced by prograde anchors (r(0)=6, r(0.998)=1.2369707, η(0), η(0.998), η(1)=η(0.9998)), prograde monotonicity, `RangeError` pins for negative/out-of-range spin, and the cross-copy agreement grid now runs `0..1` (11 points).

### Verification (scratch, HEAD archive + all 6 files)

```
$ nice -n19 npx oxlint -c .oxlintrc.json src/lib/astro/compact.ts src/lib/astro/__tests__/compact.test.ts src/lib/astro/__tests__/science-battery.test.ts src/lib/studio/presets.ts src/lib/studio/__tests__/presets.test.ts src/components/viz/StudioCharts.tsx
oxlint exit=0
(warnings only, all pre-existing: presets.ts:13,93 no-loss-of-precision; StudioCharts.tsx:124 no-loss-of-precision, :194 only-export-components)
```

```
$ nice -n19 npx vitest run --maxWorkers=1 src/lib/astro src/lib/studio/__tests__/presets.test.ts
 Test Files  5 passed (5)
      Tests  148 passed (148)
```

Full suite:

```
$ nice -n19 npx vitest run --maxWorkers=1
 Test Files  49 passed (49)
      Tests  427 passed (427)
   Duration  54.39s
```

Typecheck:

```
$ nice -n19 npx tsc -p tsconfig.app.json --noEmit
tsc exit=0
```

### Updated patch

```
 webapp/src/components/viz/StudioCharts.tsx            |  4 +--
 webapp/src/lib/astro/__tests__/compact.test.ts        | 30 +++++++++++-----------
 webapp/src/lib/astro/__tests__/science-battery.test.ts|  9 +++----
 webapp/src/lib/astro/compact.ts                       | 13 +++++-----
 webapp/src/lib/studio/__tests__/presets.test.ts       | 28 ++++++++++----------
 webapp/src/lib/studio/presets.ts                       | 13 ++++++----
 6 files changed, 50 insertions(+), 47 deletions(-)
```

`git apply --check` against the worktree at HEAD `fd84107` → `PATCH-APPLIES-CLEAN`.

### Remaining after round 2

- Chart subtitles and their i18n entries (`dict-w6-viz.ts:11,196,226,411`) still describe the `[−1, 1]` signed curve → Q-COPY.
- Upper-endpoint teaching policy (Thorne `0.998` vs the `0.9998` clamp) and the retrograde-spin model itself remain open as before.
