# C4-GRAZING — transit grazing verify predicate

**Node:** C4-GRAZING  
**Repo worktree:** `/Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad`  
**Terminal state:** complete; no wrong predicate found; test-only patch produced.  
**Outputs:** `report.md`, `patch.diff` (this directory only).  
**Source changed:** none. `webapp/src/lib/studio/presets.ts` is untouched.  
**Tests changed in `patch.diff`:** add two regressions to `webapp/src/lib/studio/__tests__/presets.test.ts`; expand its `presets` import. No existing test or check is removed, relaxed, skipped, or rewritten.  
**Not attempted:** S2 transit slider scale; no commit, push, install, server, browser, or full repository gate. `nice -n19` used. Worktrunk inventory was run; this already assigned, otherwise dirty checkout was preserved.  
**Inputs read:** N23 `report.md`, transit verify in `webapp/src/lib/studio/presets.ts`, `StudioPanel.tsx` verdict rendering, `StudioCharts.tsx` transit chart, `webapp/src/lib/astro/exo.ts`, `webapp/src/lib/studio/__tests__/presets.test.ts`, and the matching Swift reference `astro-studio-local-swift/Features/AstroLab/StudioPresets.swift`. C1/C2/C3 outputs were not read or changed.

## Finding

### Location

- `webapp/src/lib/studio/presets.ts:414-440` — `transit` preset.
- `webapp/src/lib/studio/presets.ts:423-426` — `rpDef`, `rpMesh`, `rp`, `k`.
- `webapp/src/lib/studio/presets.ts:430-433` — `aAu`, `impactB`, `grazes`.
- **`webapp/src/lib/studio/presets.ts:433`** — `const grazes = impactB < 1 + k;`.
- `webapp/src/lib/studio/presets.ts:437` — verify row name `hranice teč / minutí`, printed condition `|b| = (a/R☉)|cos i| < 1 + Rp/R☉`, `ok: grazes`, rendered verdict consumed by `StudioPanel.tsx:12,100-111`.
- `webapp/src/lib/studio/presets.ts:106` — `transitDepthPpm(k) = k² · 1e6`; `k=Rp/R*`, not `Rp/R☉` alone.
- `webapp/src/lib/studio/presets.ts:9-12` — `RSUN=6.957e8`, `REARTH=6.371e6`, `AU=1.495978707e11`.
- `webapp/src/lib/studio/__tests__/presets.test.ts` — added `transit grazing boundary` describe; in the applied patch it starts at original line 33 / added line 35.

### What `grazes` checks

`grazes` is **not** hardcoded, not reading `inclDeg` without recomputing it, and not checking whether the verify row itself passed. It checks projected disk overlap at mid-transit:

```ts
k = (REARTH * (rpMesh / rpDef)) / RSUN
impactB = (aAu * AU / RSUN) * abs(cos(inclDeg * π / 180))
grazes = impactB < 1 + k
```

The verify row sets `ok = grazes`. `StudioPanel` renders `ok=true` as `PASS`, `ok=false` as `FAIL`, unless `info` is set; it is not set here. A rendered `FAIL` therefore does **not** by itself mean a formula error. In particular, N23 S3's quoted `a=1 AU`, `inclDeg=89.70°`, `a=2 AU`, etc. examples have `impactB > 1 + k`, i.e. no transit; `ok=false` is the correct verify-row result. N23 separately classifies this row as an **outcome check, not code correctness**, and records its hardcoded `89,7°` detail as a separate S3 detail. No `info` conversion, `ok=true`, detail rewrite, or strictness change was made here.

### Derivation from the in-repo geometry

Normalize stellar radius `R*` to `1`. Let:

```text
k = Rp / R*                         radius ratio; repo lines 423-426
a = aAu · AU                        orbital semi-major axis in metres
b = impactB = (a / R*) |cos i|      projected separation at mid-transit; repo line 432
i = inclDeg                         inclination in degrees; repo uses cos(i), i=90° is edge-on
```

`aAu` is repo `aAu`, `aAu·AU` is physical `a`, `AU` is repo `AU`, `R*` is repo `RSUN`, `Rp` is repo `rp`, `k=Rp/RSUN`, and `b` is repo `impactB`. The printed verify-row `a/R*` is `aAu·AU/RSUN`. No external or invented numeric constants enter this derivation.

For two projected disks of radii `1` and `k`, centre separation `b`, total contact radius is `1 + k`. The in-repo condition `b < 1 + k` is exactly disk overlap / any transit:

```text
no transit:                 b ≥ 1 + k       (strict equality at b = 1 + k is external tangency)
any transit:                b < 1 + k
positive-area grazing:      1 - k < b < 1 + k
full transit inside star:   b + k < 1       (equivalently b < 1 - k)
```

**Grazing** in the test means positive-area partial occultation `1 - k < b < 1 + k`, not merely no-transit. `b=1 + k` is external tangency and `b=1 - k` is internal tangency; neither is used as the positive-area grazing regression. Strict `<`, not `<=`, is what lines 433 and 437 print. The source itself does not assert `<=`; none was introduced. Full transit also returns `ok=true`, because this row checks *any* transit versus no transit, not full versus grazing.

The currently coded predicate `impactB < 1 + k`, its printed `< 1 + Rp/R☉`, and the derivation above agree. No inequality, term, constant, or `k` computation needs correction for valid grazing. In particular, replacing `1 + k` by `1 - k`, `1`, `k`, `1 + k + k`, `<` by `>`, or `ok` by an unconditional/info pass would contradict repo geometry or weaken verification.

## Known grazing regression added

Test helper in `patch.diff` reproduces repo's own `impactB` inversion without adding any numeric anchor:

```ts
inclDeg(b) = arccos((b * RSUN) / (aAu * AU)) * 180 / π
```

Because verify recomputes `cos(inclDeg·π/180)`, this constructs `impactB=b`. The test uses only repo exports `AU`, `RSUN`, `REARTH`, repo preset parameter values `rpRs`, `aAu`, and derived `k=REARTH/RSUN`. `rpRs` repo default `0.0846` equals in-verify `rpDef=0.0846` at current HEAD; `aAu` repo default is `1`. Under that `rpMesh=rpDef`, verify's `k` is `REARTH/RSUN`. **No claim about S2 slider semantics is used.**

### Valid grazing case

Choose `aAu=1`, `k=REARTH/RSUN`, `b=1`. Since `k>0`,

```text
1 - k  <  1  <  1 + k
```

so `b=1` is positive-area grazing. `b=1` puts the planet centre on the stellar limb; part of the planet disk overlaps the star while part lies outside. Its inclination derivation specializes to

```text
cos i = RSUN / (aAu · AU)
inclDeg = arccos(RSUN / (aAu · AU)) · 180 / π
```

No invented `inclDeg`, `b`, `k`, `Rp`, `R*`, `a`, or ppm number is used. With repo `aAu=1`, `k=REARTH/RSUN=0.009157682909299986`, `1+k=1.0091576829093`, `1-k=0.9908423170907`, and `inclDeg=89.73354689275384`. The actual `k` used by verify is `REARTH/RSUN` in this test configuration.

Unit test:

```ts
expect(k).toBeGreaterThan(0);
expect(grazingRowAtImpactB(1).ok).toBe(true);
```

### Non-grazing case

Same construction, but choose `b=1 + k + k = 1 + 2k`. Because `k>0`, `b > 1 + k`; this is no transit. `inclDeg=inclDeg(1 + k + k)`. Unit test:

```ts
expect(grazingRowAtImpactB(1 + k + k).ok).toBe(false);
```

With repo values, `b=1.0183153658186002`, `inclDeg=89.7286666704671`, while `1+k=1.0091576829093`. This is not a boundary-only test invented against output; `1 + k + k` is `(1+k) + k`, a `k`-sized displacement beyond contact derived from `k=REARTH/RSUN`.

## Before / after verdicts

Before means assigned unmodified HEAD. After means a temporary clone with **only** `patch.diff` applied; source predicate unchanged. `rendered actual` below is verbatim verify-row `actual`. Verify-row verdict uses `ok`, rendered by `StudioPanel` as `PASS`/`FAIL`. Unit-test verdict says whether the added test passes, which for the non-grazing case means it correctly observed `ok=false`.

| Case | Derived `b`; geometry | Before verify row | After verify row | Added unit test |
|---|---|---|---|---|
| **Valid grazing** `b=1`; `aAu=1`; `k=REARTH/RSUN`; `1-k < b < 1+k`; `inclDeg=acos(RSUN/(aAu·AU))` in degrees | `b=1.000000000000068` (floating reconstruction); `1+k=1.0091576829093`; `k=0.009157682909299986` | **PASS** `ok=true`; `actual="b = 1.00 vs práh 1.009 → tranzit"` | **PASS** `ok=true`; same `actual="b = 1.00 vs práh 1.009 → tranzit"` | **PASS**; `expect(...ok).toBe(true)` |
| **Non-grazing / no transit** `b=1 + k + k=1+2k`; `b > 1+k`; `inclDeg=acos((b·RSUN)/(aAu·AU))` in degrees | `b=1.0183153658186002`; `1+k=1.0091576829093`; `k=0.009157682909299986` | **FAIL** `ok=false`; `actual="b = 1.02 vs práh 1.009 → ŽÁDNÝ tranzit"` | **FAIL** verify row `ok=false`; same `actual="b = 1.02 vs práh 1.009 → ŽÁDNÝ tranzit"` | **PASS**; test succeeds by asserting `ok=false`. Its `FAIL` cell above is the verify-row verdict, not test failure |

**No before-FAIL → after-PASS transition for valid grazing is claimed**, because no valid grazing failure exists on current HEAD to correct. The valid grazing verdict is `PASS` before and after; the non-grazing verdict is `FAIL` before and after. The patch's after-test `PASS` means both verdicts match correct geometry, not that verify-row `ok` changed.

Positive-area scan on unmodified source at `aAu=1`, repo `rpRs`, `k=REARTH/RSUN`, reconstructed `b` checks `ok=true` at `1-k`, `1-k/2`, `1`, `1+k/2`, and `ok=false` at `1+2k`; `b=1+k` construction is boundary-sensitive only because `inclDeg` must reconstruct `cos(i)`, but `<` itself is false at `b=1+k`. Separate exact construction `aAu=(1+k)·RSUN/AU`, `inclDeg=0`, `b=1+k` returns `ok=false`; at equality `<` is false. It is external tangency/no positive-area transit, not evidence for `<=`. (Some inverse-trig reconstructions of the `b=1+k` boundary can land `impactB` infinitesimally below `1+k` in floating point; exact construction above avoids that.)

## Separate preserved S2 note — **not attempted here**

Source: N23 `report.md:66-89`, finding **S2**, flagged **Q-STUDIO-TRANSIT-SCALE**. Do not silently fix it in C4-GRAZING.

- `presets.ts:418`, `rpRs`, min `0.02`, max `0.15`, step `0.001`, value `0.0846`, is labelled `Velikost planety (poměr)`; N23 calls it `"Velikost planety (poměr)"`, while original Swift uses `"planet size (mesh ratio)"`. The label claims `Rp/R★`, but verify uses `rpRs` as `rpMesh`, **not** as `k`.
- In repo lines 423-426, `rp = REARTH · (rpMesh / rpDef)`, `rpDef=0.0846`, `k=rp/RSUN`. With slider value `s=rpMesh`, `k = s · REARTH / (0.0846 · RSUN)`. REARTH/RSUN = `6.371e6 / 6.957e8 = 0.00915768`; `k = s · 0.00915768 / 0.0846 = s · 0.10825`. N23's preserved numbers:
  - `s=0.0200` → `k=0.002165`, `δ=4.69 ppm`; naive `k=s` would say `400 ppm`.
  - `s=0.0846` → `k=0.009158`, `δ=83.86 ppm`; naive `k=s` would say `7157 ppm`, **85×**; slider max true `k=0.016237`, slider min true `k=0.002165`.
  - `s=0.1500` → `k=0.016237`, `δ=263.64 ppm`; naive would say `22500 ppm`.
- `transitDepthPpm(k)=k²·1e6`, Earth anchor at `rpMesh=rpDef`, `k=REARTH/RSUN`, `δ=83.8632 ppm` verifies **Earth**, not Jupiter-scale `k=0.0846`. Product choice remains whether `rpRs` should mean true `Rp/R*`, an Earth-normalised index, or something else; which label/fix/chart coherence should change is not decided. This node adds no S2 test and no S2 source change. The C4 grazing regression uses `k=REARTH/RSUN` independently of S2 by setting `rpMesh=rpDef`, not by relying on the slider meaning `k`.
- Studio chart `StudioCharts.tsx:99-106` sweeps genuine `k∈[0.003,0.15]`; slider reachability/scale mismatch is S2, not S3. Nothing here changes it.

## Preserved S3 boundary note

N23 S3 also records hardcoded verify `detail`, `"pod i ≈ 89,7° tětiva mine"`, at current `presets.ts:437`. The hardcoded `89,7°` is true only in limited cases; N23 gives e.g. `a=1 AU` threshold `i>89.73°`, `a=0.05 AU` threshold `i>84.61°`, `a=2 AU` threshold `i>89.87°`, and `k=REARTH/RSUN`. The `ok` predicate recomputes `impactB`; it does not trust this detail. No hardcoded-detail correction was made, per task scope. N23's optional recommendation to match Warp Ford (`info:true`, `ok:true`, `presets.ts:354`) for outcome-not-correctness is **not** applied; converting this verify check to `info` or unconditional `ok=true` would weaken verification. Hardcoded S2 content remains separate; S2 slider scaling remains unattempted.

## Verification evidence

All commands used `nice -n19`. No full repository gates. Tests/lint ran in a **temporary clone** with `patch.diff` applied, preserving assigned worktree contents; `git apply --check patch.diff` was also run successfully in the assigned worktree. No repo source/test file in the assigned worktree was edited; only this `report.md` and `patch.diff`. Pre-existing changes/files belonging to other nodes were not touched.

1. **Unmodified targeted baseline** (`webapp/`, `npx vitest run --maxWorkers=1 src/lib/studio/__tests__/presets.test.ts`): `1 passed`, `4 tests passed`.
2. **Patched targeted** (`npx vitest run --maxWorkers=1 src/lib/studio/__tests__/presets.test.ts`): `1 passed`, `6 tests passed`; plus the 4 pre-existing tests in that file, i.e. +2 C4 tests.
3. **Patched full webapp unit suite** (`npx vitest run --maxWorkers=1`): **17 files passed, 245 tests passed**. The Vitest 5.1.2 `test.poolOptions` removal deprecation notice was printed; it is not a test failure.
4. **Full `npx oxlint`**: exit code `0`; no errors, only warnings. Warnings shown are existing warnings, not C4 test warnings. Final targeted `npx oxlint src/lib/studio/__tests__/presets.test.ts src/lib/studio/presets.ts`: exit code `0`, only two pre-existing `no-loss-of-precision` warnings, `presets.ts:13` and `presets.ts:90`, both outside `patch.diff`.
5. **Before/after verify outputs** on unmodified and test-only-patched source are identical for C4 cases; outputs are recorded above verbatim. No formula check was disabled.
6. **Scope check:** `git diff -- webapp/src/lib/studio/presets.ts webapp/src/lib/studio/__tests__/presets.test.ts` in assigned worktree has no C4 changes; `git apply --check` on `patch.diff` passes. No browser, server, install, commit, push, full repository check battery, S2 change, or test weakening.

### Patch contents

`patch.diff` is a unified diff. The only production-file references in test imports are `AU`, `REARTH`, `RSUN`, `getPreset`; `transitDepthPpm`, `k`, `impactB`, `grazes`, `inclDeg`, `rpRs`, `aAu`, S2, rendering, and verify `ok` are otherwise untouched. The test selects verify row index `2`, the currently listed third row at `presets.ts:434-438`, not a tautological check. No comments added.
