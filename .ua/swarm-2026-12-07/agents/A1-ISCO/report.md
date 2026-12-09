# A1-ISCO — signed Bardeen ISCO/η implementation (Q-ISCO-DOMAIN option b)

- Node: A1-ISCO (implementation). User-approved decision: **Q-ISCO-DOMAIN option (b)** —
  implement the correct signed Bardeen retrograde ISCO instead of the prograde-only chart.
- Worktree: `.worktrees/pwa-ipad`, branch `pwa-ipad`, HEAD `729ccf4`.
- Inputs read: `agents/N09/report.md` (F1), `agents/N23/report.md` (S1 + §3 options paper),
  `webapp/src/lib/astro/compact.ts`, `webapp/src/lib/studio/presets.ts`,
  `webapp/src/components/viz/StudioCharts.tsx`, `webapp/src/lib/astro/__tests__/compact.test.ts`,
  `webapp/src/lib/astro/__tests__/science-battery.test.ts`,
  `webapp/src/components/lab/WorkbenchCalcs.tsx` (call sites).
- Deliverable: `patch.diff` in this directory (6 files: 4 source/test edits + 1 new test file
  in the webapp, 1 existing-test contract update). Applies cleanly at HEAD
  (`git apply --check` → PATCH-APPLIES-CLEAN).
- Terminal state: **complete**. Tests green in the patched worktree; worktree reverted after
  evidence collection (see Limits).

## 1. Options considered

| Option | Verdict |
|---|---|
| (a) Restrict both functions to prograde `[0, 1]`, throw outside | Not chosen — superseded by the user decision (b). Would have excluded physically real counter-rotating disks. |
| **(b) Signed Bardeen branch** `r_ISCO(a)` for `a ∈ [−1, 1]` | **Chosen.** Uses `|a|` in Z1/Z2 and the sign of `a` to select the prograde (minus) / retrograde (plus) root. |
| Dedupe `presets.ts` to import `compact.ts` | Rejected. `presets.ts:1-2` states it is deliberately self-contained ("duplicates AstroMath formulas so Studio works without Agent A files"); the dedupe is N23 F8 scope and needs coordinator sequencing. Drift is instead guarded by a new cross-copy test. |
| Symmetric lower clamp `bptEfficiency ∈ [−0.9998, 0.9998]` | Rejected. `a = −1` is finite (r = 9M, E = 5/(3√3)); a lower clamp would fabricate a wrong η(−1) and break the new anchor. |
| One-sided clamp `[−1, 0.9998]` | **Chosen.** The upper clamp is load-bearing (0/0 at a = +1, shown below); the lower end needs none. |

## 2. Exact formulas

Definitions (M units of mass; `a` = spin magnitude, `s` = orbit sign):

```
Z1 = 1 + (1 − a²)^(1/3) · [ (1 + a)^(1/3) + (1 − a)^(1/3) ]
Z2 = √(3a² + Z1²)
r_ISCO/M = 3 + Z2 − s · √( (3 − Z1)(3 + Z1 + 2Z2) ),   s = −1 for a* < 0 (retrograde), s = +1 otherwise
E_ISCO   = ( r^(3/2) − 2r^(1/2) + a* ) / ( r^(3/4) · √( r^(3/2) − 3r^(1/2) + 2a* ) )
η(a*)    = 1 − E_ISCO,   with a* clamped to ≤ 0.9998
```

`a*` is signed in the E_ISCO expression and `r = r_ISCO(a*)`; this is the standard
prograde expression evaluated on the retrograde branch, which is exactly the
counter-rotating orbit (E_retro(r, A) = E_pro(r, A → −A)). No extra sign terms are needed.

Guards (fail-loud, both copies): non-finite spin or `|a*| > 1` throws
`"Spin musí být v intervalu [−1, 1]."` (`compact.ts` keeps `assertFinite` first, house style;
`presets.ts` has no assert helper, so the check is inline `!Number.isFinite(...) || ...`).

## 3. Anchor derivations (arithmetic shown)

`a* = 0` (a = 0): Z1 = 1 + 1·(1 + 1) = 3; Z2 = √(0 + 9) = 3; radicand (3−3)(3+3+6) = 0
→ **r = 3 + 3 − 0 = 6M**.
η: numerator 6√6 − 2√6 = 4√6 = 9.797958971; denominator 6^(3/4)·√(6√6 − 3√6) = √(6√6 · 3√6) = √108 = 6√3 = 10.392304845;
E = 4√6/(6√3) = 2√2/3 = √(8/9) = 0.942809042 → **η(0) = 0.0571909584**.

`a* = −1` (a = 1, s = −1): Z1 = 1 + 0·(2^(1/3) + 0) = 1; Z2 = √(3 + 1) = 2;
radicand (3−1)(3+1+4) = 16 → **r = 3 + 2 + 4 = 9M**.
η: numerator 27 − 6 − 1 = 20; denominator 9^(3/4)·√(27 − 9 − 2) = 3√3·4 = 12√3 = 20.784609691;
E = 20/(12√3) = 5/(3√3) = 0.9622504486 → **η(−1) = 0.0377495514**.

`a* = +0.998` (a = 0.998, s = +1): Z1 = 1.219859976; Z2 = 2.115672555;
radicand 15.044328428, √ = 3.878701900 → **r = 3 + 2.115672555 − 3.878701900 = 1.236970655M**.
η: numerator 0.149365001; denominator 0.219976019; E = 0.679005834 → **η(0.998) = 0.3209941656**
(matches the preset row `0,320994166`, tol 1e-5, and Workbench `|η − 0.321| < 0.005`).

`a* = +1`: Z1 = 1, Z2 = 2, r = 1; E numerator 1 − 2 + 1 = 0 and denominator
1^(3/4)·√(1 − 3 + 2) = 0 → 0/0. This is why the upper clamp 0.9998 stays: η(1) := η(0.9998) = 0.3721065520.

Full signed grid (Python replica of the exact JS expressions; also reproduced by the JS module
in the test run):

```
a*       r_ISCO/M       η
-1.000   9.000000000    0.0377495514
-0.998   8.994374455    0.0377736253
-0.500   7.554584715    0.0451422270
-0.200   6.639040204    0.0515360425
 0.000   6.000000000    0.0571909584
+0.500   4.233002530    0.0821179933
+0.900   2.320883042    0.1557529920
+0.998   1.236970655    0.3209941656
+0.9998  1.100564370    0.3721065520
+1.000   1.000000000    0.3721065520  (η clamp)
```

Monotonicity checked on a 2001-point grid over [−1, 1]: r strictly decreasing, η strictly
increasing. Non-evenness: r(−0.5) = 7.554585 ≠ r(+0.5) = 4.233003; η(−0.5) = 0.045142 ≠ η(+0.5) = 0.082118.
Before the fix both copies returned the prograde value for negative spin (r(−1) = 1, r(−0.5) = r(+0.5)),
and η clamped any negative spin to η(0) = 0.057191.

## 4. Changes in `patch.diff`

- `webapp/src/lib/astro/compact.ts` — `iscoRadiusOverM`: guard `|a*| ≤ 1`, `a = |a*|`, orbit-sign
  factor on the radical; docstring updated from "prograde" to the signed contract.
  `bptEfficiency`: same guard, lower clamp removed (`Math.min(spin, 0.9998)`), docstring adds
  the clamp rationale and the η(−1) anchor.
- `webapp/src/lib/studio/presets.ts` — identical signed implementation in the Studio copy
  (self-contained by design), inline finite/range guard in both functions.
- `webapp/src/components/viz/StudioCharts.tsx` — both η(a*) chart sites (`:69` quasar and `:144`
  fallback) now sweep `lin(-1, 1)` and pass raw `a` (no `Math.max(0, a)`); sub-captions corrected
  from "0 → Thorneův limit 0,321" to the true endpoints `0,0377 (a* = −1) → 0,372 (a* = 1, clamp)`
  with the Thorne 0,321 reference at a* = 0,998 kept on the dashed `refY` line.
- `webapp/src/lib/astro/__tests__/compact.test.ts` — new anchors and guards (below).
- `webapp/src/lib/astro/__tests__/science-battery.test.ts` — the old test asserting the clamp
  contract (`bptEfficiency(-0.5) === bptEfficiency(0)`, `bptEfficiency(2) === bptEfficiency(0.9998)`)
  encoded the behaviour the user decision replaced. It is updated to the new, stronger contract:
  retrograde η below η(0) and above η(−1), the +1 clamp preserved, and out-of-range inputs throw.
  This is a contract change required by the approved decision, **not** a weakening: the old
  silent clamp on `2` is now a throw.
- `webapp/src/lib/studio/__tests__/presets.test.ts` (new) — anchors for the Studio copy and a
  cross-copy agreement test on the −1…1 grid, so the duplicated implementations cannot drift.

## 5. Tests

`compact.test.ts` additions: r(−1) = 9 (12 dp), r(0.998) = 1.2369707 (4 dp), monotone over
[−1, −0.5, 0, 0.5, 0.998] and r(−0.5) > r(+0.5), throws for ±1.0001; η(0) = 0.0571909584 (10 dp),
η(0.998) = 0.320994166 (8 dp), η(−1) < η(−0.5) < η(0), η(−0.5) ≠ η(+0.5), η(1) = η(0.9998) finite,
throws for ±1.0001 and NaN.

`presets.test.ts` (new): same anchors for the Studio copy, monotone/non-even checks,
throws outside |a*| ≤ 1, and `presets` ≡ `compact` on the 21-point grid −1…1 (12 dp).

## 6. Evidence

Patched worktree, `nice -n19 npx vitest run --maxWorkers=1` on the three affected test files:

```
 Test Files  3 passed (3)
      Tests  125 passed (125)
   Duration  1.45s
```

`npx oxlint` on all six changed/added files: 0 errors; only pre-existing warnings
(`no-loss-of-precision` literals at presets.ts:13/90 and StudioCharts.tsx:81,
`only-export-components` at StudioCharts.tsx:151) — none in the new lines.

Preset verify rows and `WorkbenchCalcs` call sites use only a* ≥ 0 anchors (0, 0.5, 0.9, 0.998),
whose values are unchanged by this patch (η(0) and η(0.998) identical to the old code).

## 7. Limits / notes

- STRICT scope: no commit, push, install, server, browser or full gates. Chart rendering and
  a11y of the new sub-caption are static-only claims; no browser check was run.
- While this node ran, a foreign task modified `webapp/src/pages/OverviewPage.tsx` and
  `webapp/src/store/index.ts` in the same worktree; they were left untouched. After reverting
  this node's files, `git status` shows only those foreign modifications plus this directory.
- The patch was generated with `git diff` against HEAD `729ccf4` and `git apply --check`
  passes on the reverted worktree. Re-check applicability if HEAD moves before applying.
- η(−1) = 0.0377495514 is the exact formula value; N23's grid printed 0.037752 (rounding of
  r to 6 decimals). The chart caption uses 0,0377.
