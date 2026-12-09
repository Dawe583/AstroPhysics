# N23 — Studio static audit: presets, verify rows, chart/slider domains, a11y

- Node: N23 (roadmap `papers/astrophysics-roadmap.tex:139-140`: visual workbench clarity without
  science drift; patch/labels/units/chart semantics; acceptance: numeric outputs preserve
  formulas, no decorative output as measurement, keyboard).
- Worktree: `.worktrees/pwa-ipad`, HEAD `cd4e945`, clean at start.
- Inputs read in full: `webapp/src/lib/studio/presets.ts` (469 lines, all 12 presets + verify rows),
  `webapp/src/components/viz/StudioCharts.tsx` (156), `webapp/src/components/viz/StudioPanel.tsx` (112),
  `webapp/src/pages/VizPage.tsx` (107), `webapp/src/lib/astro/compact.ts`, `blackholes.ts`;
  N09 report (`agents/N09/report.md`, F1–F9) and N26 report (`agents/N26/report.md`, §3.1 + S1–S3)
  re-checked against current lines before reuse.
- Method: static audit only. No browser, build, server, gates, or installs. Numeric checks are
  Python replicas of the exact formulas/constants in `presets.ts` (JS `Math.pow(neg, 1/3)=NaN`
  semantics emulated where relevant); outputs pasted per finding. Rendered/SR behaviour is
  marked UNVERIFIED.
- STRICT scope honoured: this node writes only this report. No `patch.diff`: the only
  ISCO-related patch depends on the undecided **Q-ISCO-DOMAIN** (see §3 options paper), and a
  diff would silently decide it. Candidate snippets for both options are given as text in §3.
- Terminal state: **complete (audit)**. Findings S1–S7 below; Q-ISCO-DOMAIN flagged, not decided.

## Verdict summary

| # | Finding | Severity |
|---|---|---|
| S1 | ISCO/η retrograde falseness extends to chart endpoint: curve drawn to a*=1 reaches η=0.3721 while sub/refY say Thorne 0.321; flat segment is 10 of 60 points at **both** chart sites | High (= N09 F1, extended) |
| S2 | Transit slider labelled "(poměr)" is not Rp/R★: computed k = slider × 0.10825; default 0.0846 → true k=0.009158, depth differs 85× from naive reading | High |
| S3 | Transit grazing verify row FAILs by design at valid parameters (`ok: grazes`); detail "pod i ≈ 89,7°" hardcoded, true only at a=1 AU (84.61° @0.05 AU, 89.87° @2 AU) | Medium |
| S4 | Six verify rows are tautologies or hardcoded literals — PASS badge overstates independent verification | Medium |
| S5 | Dead parameters: 8 sliders change nothing in verify or charts in the webapp (no scene consumer); "PŘEPOČET PŘI KAŽDÉM POHYBU" (`StudioPanel.tsx:87`) is false for them | Medium |
| S6 | Wormhole chart NEC series named "(škál.)" but unscaled — 6×10⁻⁶ of b′ magnitude at default, invisible on shared axis; timemachine `home`≡`gamma` duplicate series | Medium |
| S7 | Log sliders announce the exponent to screen readers (no `aria-valuetext`); value/unit `<span>` unlinked; verify PASS/FAIL and copy feedback not in any live region | Medium (a11y) |

Verified-correct numeric anchors (replica matches `expect` within stated tol): §2 table.
Warp exact-vs-asymptote row passes at **all** slider corners (worst +3.960% vs 5% tol).

## 1. Findings with evidence

### S1 — ISCO domain: chart endpoint contradicts its own subtitle (High; N09 F1 confirmed + extended)

Coded formulas (identical in both copies, N09 F8): `presets.ts:66-77`, `compact.ts:33-52`.
`iscoRadiusOverM` uses only a*² and (1+a*)^⅓+(1−a*)^⅓ ⇒ even; docstring claims a*∈[−1,1]
(`compact.ts:33`). `bptEfficiency` clamps spin to [0, 0.9998] (`presets.ts:72`, `compact.ts:45`).
Replica (arithmetic shown, §3 table for full grid):

```
a*=-1:    coded ISCO 1.000000  signed-Bardeen 9.000000 | coded η 0.057191  signed η 0.037752
a*=-0.5:  coded ISCO 4.233003  signed         7.554585 | coded η 0.057191  signed η 0.045142
a*=+0.998: coded/signed ISCO 1.236971                   | η 0.320994 (both)
a*=+1 chart endpoint: coded η(1)=η(0.9998)=0.372107
```

Chart sites: `StudioCharts.tsx:69` and `:144` (default fallback) both
`lin(-0.2, 1).map(a => bptEfficiency(Math.max(0, a)))`. With N=60 (`:60`), step 1.2/59=0.020339;
**10 points have a*<0** (−0.200…−0.017) and all plot η=0.057191 — a flat fake-retrograde segment,
then the prograde curve rises to **0.372107 at x=1**. The quasar card sub (`:70`) says
"BPT účinnost 0 → Thorneův limit 0,321" and draws `refY: 0.321` (`:45`, `:70`) — but the curve
crosses 0.321 at a*=0.998 and continues to 0.372 at the axis edge. Neither the 0.321 Thorne
value (a*=0.998 equilibrium) nor the a*→1 E_ISCO limit (formula is 0/0 at r=1: numerator
1−2+1=0, denominator √(1−3+2)=0) is what the endpoint shows; it is the clamp value
η(0.9998)=0.372107 presented as the curve's end. N09 noted the upper clamp for a*=1
semantically; the chart-endpoint-vs-subtitle contradiction is the user-visible form.
Also: no spin slider exists anywhere in Studio (`presets.ts` quasar params are `jetBeta`,
`torusTilt` only, `:186-187`), so this chart domain is the **only** place negative spin appears
in Studio. Verify rows (`:201-203`) and `WorkbenchCalcs.tsx:99-100` use only a*≥0 anchors — correct today.

### S2 — Transit preset: slider "(poměr)" ≠ computed Rp/R★ (High)

`presets.ts:414` param `rpRs {min 0.02, max 0.15, step 0.001, value 0.0846}` labelled
"Velikost planety (poměr)". Verify computes (`:421-422`):
`rp = REARTH * (rpMesh / 0.0846); k = rp / RSUN`. Hence k = slider × REARTH/(0.0846·RSUN)
= slider × 0.10825 (REARTH/RSUN = 6.371e6/6.957e8 = 0.00915768; 0.00915768/0.0846 = 0.10825):

```
slider 0.0200 → true k 0.002165 → δ=4.69 ppm      (naive k=slider: 400 ppm)
slider 0.0846 → true k 0.009158 → δ=83.86 ppm     (naive: 7157 ppm, 85× more)
slider 0.1500 → true k 0.016237 → δ=263.64 ppm    (naive: 22500 ppm)
```

So the displayed number is an Earth-scaled index, not the ratio its label claims; only the
grazing row's detail (`:433`, "pravé k = Rp/R☉ = …") reveals the true k. The depth row's
`expect` ("83,86 ppm pro Zemi", `:431`) is correct **for Earth** — but a user who sets the
slider to what they believe is Rp/R★=0.0846 (a Jupiter-size planet) gets Earth's depth.
Consequence for charts: `StudioCharts.tsx:100-105` sweeps genuine k∈[0.003, 0.15] log —
unreachable from the slider (max true k 0.016237, 9.2× below chart max). The chart itself is
honest (its axis is real k, sub Earth value ✓); the slider↔chart↔verify scales disagree.
Intent question (Earth-normalised index vs ratio) is a product decision — flagged
**Q-STUDIO-TRANSIT-SCALE**, not decided here. Fix direction depends on it: relabel/restep the
slider to true k, or change `:421` to `rp = rpMesh * RSUN` (which would make default depth
7157 ppm and break the Earth anchor row — coordinator must not do this silently).

### S3 — Transit grazing row FAILs by design; hardcoded 89,7° detail (Medium)

`presets.ts:433`: `{…, ok: grazes, detail: "…; pod i ≈ 89,7° tětiva mine"}` where
`grazes = impactB < 1+k` (`:429`), `impactB = (aAu·AU/RSUN)·|cos i|` (`:428`).
At valid slider settings with no transit geometry the math is correct but the row renders
red FAIL and `allOK` goes false (`StudioPanel.tsx:12,103-105`):
a=1 AU default: threshold i>89.73° — slider i=89.70° (step 0.05 from 85) gives
b=215.03·cos(89.7°)=1.126 > 1.009 ⇒ FAIL. a=2 AU: i=89.85° ⇒ b=1.126>1.009 ⇒ FAIL.
The detail's "89,7°" is hardcoded and true only near a=1 AU, k=default:
a=0.05 AU ⇒ i>84.61°; a=2 AU ⇒ i>89.87° (replica: cos-limit (1+k)/(a·AU/RSUN), k=0.009158).
Contrast warp Ford row (`:350`) which correctly uses `info: true, ok: true` for a
by-design-violated bound. The grazing row tests geometry outcome, not code correctness —
it should follow the Ford pattern (decision/coordinator sequencing, not made here).

### S4 — Verify-row strength inventory: tautologies and literals (Medium)

Classification of all 44 rows. **Tautology** = `ok` compares a function to its own definition
(cannot fail unless the function is redefined); **literal** = `actual`/`ok` hardcoded.
Genuine = compares computed value to an independent analytic/external anchor.

| Preset rows (`presets.ts`) | Class | Evidence |
|---|---|---|
| BH ISCO `:173`, photon `:174` | Tautology | `iscoRadius(rs)/rs` with `iscoRadius=3·rs` (`:63-64`); x/x=3 for any rs>0 |
| BH shadow `:175` | Literal + tautology detail | `ok: true` hardcoded; `actual=(3√3/2).toFixed(6)` = 2.598076 ✓ arithmetic (3√3/2=2.5980762113) but verifies nothing; detail `relScale` = rs(2M)/(2rs)−1 ≡ 0 by linearity (`:171`) |
| BH T_H `:176`, S `:177` | Genuine scaling | Fail if mass exponent wrong; anchors hold (N09 F8) |
| Quasar `:200-204` | Genuine | L_Edd ratio, η(0)=1−√(8/9) (`:198`), η(0.998)=0.320994166 vs 0.3209941656, monotone, β_app sweep (replica §2) |
| Galaxy M_enc `:223`, MW mass `:226`, Λ `:227` | Genuine | Replica §2: 1.790e41 kg, diff 4.118 Gyr |
| Galaxy Kepler `:224`, iso-halo `:225` | Literal | `actual: Math.sqrt(1/2).toFixed(9), ok: true`; `actual: "0,250000", ok: true`. No kepler/ρ function exists in `presets.ts:57-110`; chart computes kepler separately (`StudioCharts.tsx:75`) unverified by these rows |
| Curvature numeric `:250` | Genuine | Replica: −0.10% vs 5% tol (Simpson 2000, tail cut 400b) |
| Curvature OTR/Newton `:251` | Tautology | `alphaN = alphaGr/2` (`:247`); ratio ≡2 |
| Curvature limb `:252` | Genuine | Replica 1.75124″ vs 1.75124 (tol 1%) |
| GW chirp sym `:272`, f-sweep `:273-274` | Genuine property | Powers-law identities of the coded f(τ), fail if exponent signs break |
| GW strain band `:275` | Genuine, param-safe | Replica: h(i)=2.125e-21 (0°), 1.860e-21 (30°), 1.063e-21 (90°) — inside band at **every** inclination-slider value |
| Twin γ `:295`, twin values `:296` | Genuine | γ(0.6)=1.25 exact; home 40/3 via `twinParadox` replica ✓ |
| Twin "skok" `:297` | Tautology | ok compares x(1/β+β)−x(1/β−β)−2βx ≡ 0 (`:297`); `actual` is the litteral 2βx |
| Gödel `:298`, wormhole-Δτ `:299` | Genuine | sinh²(ln(1+√2))=1; Δτ(2)=2.256440 vs expect 2.2564404226 (replica ✓) |
| Wormhole flare `:324` | Genuine numeric | Central difference vs analytic b′=−q; NEC sweep `:326` loop ⟺ q>−1 trivially true on slider q∈[0.25,4] |
| Warp exact-vs-asym `:348` | Genuine | Replica §2: passes all corners, worst +3.960% @ (R=10 m, Δ=3.16 m) |
| Warp E∝1/Δ `:349` | Tautology | `halfBudget` recomputes the asym formula at Δ/2 (`:345`); `warpEnergyExact(Δ/2)` never called — row proves the asymptote scales, not the exact energy |
| Warp Ford `:350` | Info by design ✓ | `info:true` — correct pattern (cf. S3) |
| Pulsar B `:374`, Ė `:375`, compactness `:376` | Genuine anchors, algebraic core | B identical by construction (Ṗ∝1/P ⇒ √(PṖ) const, spread≡0); Crab inputs 33.5 ms/4.21e-13/1e38 hardcoded (`:363`), untraceable per N09 F8; compactness replica 0.344556 ✓ (assumes R=12 km, disclosed in detail) |
| Starship `:401-405` | Genuine/identity pair | sinh(arccosh) cross-check `:402` is a real two-route identity; γ_peak `:403` is inverse-function tautology given `:393`; Proxima anchor replica ✓ 3.53995/5.86575 |
| Transit depth `:431` | Genuine anchor, mis-scaled slider | Earth 83.86 ppm ✓ but see S2 |
| Transit probability `:432` | Tautology scaling | ok: `prob·aAu/(RSUN/AU)−1` with `prob≡RSUN/(AU·aAu)` (`:103`) ≡ 0 |
| Transit grazing `:433` | Outcome, not correctness | See S3 |
| Orbital `:453-457` | Genuine external anchors | Replica §2 all match (ISS 7.6726 km/s, Hohmann 3892.6 m/s, TOF 5.2750 h, GEO 42164.1 km) |

Net: of 44 rows, 6 are tautology/literal (BH×3 counting shadow detail, galaxy×2, curvature×1,
twin-jump, warp-1/Δ, transit-prob — 9 row-slots by strict count). The PASS/FAIL badge
(`StudioPanel.tsx:93-94`) does not distinguish these from genuine anchors; a reader cannot
tell which rows would catch a formula error. This is an honesty-of-evidence defect, not a
wrong-number defect: every `expect` string checked numerically is correct (§2).

### S5 — Dead parameters vs "live verification" claim (Medium)

`StudioPanel.tsx:87` claims "ČISTÁ MATEMATIKA, PŘEPOČET PŘI KAŽDÉM POHYBU"; `:49` "hýbej
posuvníky". In the webapp the only consumers of mapped params are `preset.verify(mapped)`
(`StudioPanel.tsx:11`) and `StudioCharts` via `VizPage.tsx:103-104` — there is no scene
renderer. Parameters consumed by **neither** (moving them changes only the displayed value
and the copied JSON, `StudioPanel.tsx:34-37,108`):

| Preset | Dead param(s) | Evidence |
|---|---|---|
| black-hole | `inclination` 10–90° (`:163`) | verify uses massScale only (`:167`); chart sweeps M ignoring both (`StudioCharts.tsx:64`) |
| quasar | `torusTilt` 0–90° (`:187`) | blurb claims it switches unification (`:184`); no formula reads it |
| galaxy | `stars`, `omegaMode`, `collision` (`:213-215`) | verify is `() =>` (`:217`); chart always draws both curves (`StudioCharts.tsx:75-76`) regardless of mode choice |
| curvature | `binary` choices (`:238`) | never read in verify (`:240-248`) or chart (`:137-140`) |
| grav-waves | `speed` 0.25–3× (`:261`) | blurb "~400× pomaleji" (`:259`) has no computation; verify/chart fixed at 150 Hz/410 Mpc |
| timemachine | `mode`, `offset` (`:284-285`) | verify is `() =>` fixed β=0.6, x=4, β=0.9 (`:288-292`); chart sweeps β (`StudioCharts.tsx:132`) |

Partially-used: BH `massScale` (verify only), quasar `jetBeta` (verify only), GW
`inclination` (verify only), pulsar `inclDeg` (detail string only, `:374`), orbital
`dvStep` (detail count only, `:454`), transit `inclDeg` (grazing only — no chart).
These may be vestiges of the Swift scene (presets.ts:1 "port StudioPresets.swift"), but in
this app they are decorative controls presented as live inputs. Either wire them or label
them scene-only — coordinator decision; flagged as **Q-STUDIO-DEADPARAMS** in §4.

### S6 — Chart data vs labels: wormhole NEC scale, timemachine duplicate series (Medium)

- **Wormhole** (`StudioCharts.tsx:121-124`): series named `ρ+p_r (škál.)` ("scaled") but code
  plots raw `nec = (−p−1)/(8π·r₀²)` (`:123`). At default r₀=100 m, p=2:
  nec = −3/(8π·10⁴) = **−1.194e-05 m⁻²** vs bp=−2 on the same linear axis — ratio 5.97e-06.
  The NEC curve is a flat line on the axis; its variation with p (the chart's claim
  "NEC vždy < 0") is invisible. Name claims a scaling that does not exist.
- **Timemachine** (`:132-134`): `home = γ·1`, `gamma = γ` — **identical series** plotted and
  legended twice ("doma" and "γ" exactly overlap, by construction since proper time is fixed
  at 1 yr, disclosed in sub `:134`). Two legend entries, one curve.
- **Orbital** (`:111-112`): Δv [km/s] and TOF [h] share one unlabeled Y axis (N26 S2#6);
  ranges overlap (TOF 5.275 h vs Δv 3.89 km/s at GEO) so magnitudes read as comparable.
- **BH chart** (`:64-66`): CMB 2.725 K line never intersects the curve in-domain:
  T_H(0.1 M☉)=6.170e-07 K; equality needs M≈2.264e-08 M☉, 6+ orders below chart min.
  Sub text is true ("čára CMB 2,725 K") but on the auto log-Y domain the comparison the
  comparison implies (hotter/colder than CMB) is off-chart. Low.
- **GW chart** (`:79-82`): h(40 Mpc)=2.178e-20 exceeds the stated LIGO band top 1e-20;
  band is stated as reference only, value replica ✓. Low/informational.
- **Warp chart** (`:115-118`): honestly labelled asymptote-only in sub — positive pattern.
  Domain Δ∈[1e-6,3] vs slider Δ∈[1e-6,3.16] ✓ consistent. No defect.
- Chart sweep domains otherwise match function domains: transit a∈[0.05,2] AU = slider ✓
  (`:102` vs `:415`); pulsar P∈[0.05,2] s = slider 50–2000 ms ✓ (`:127` vs `:359`);
  wormhole p∈[0.25,4] = slider ✓; curvature b∈[1.5,8] = slider ✓; starship β∈[0.05,0.99]
  (rel series exp(atanh β), √(3)@β=0.5 replica ✓ 1.7320508). No NaN/div-by-zero reachable:
  accelG≥0.2>0 (`:385`), all log-chart values >0 except warp E at v→min 0.05c still >0.

### S7 — A11y of Studio controls (Medium; static only, rendering UNVERIFIED)

Positives (keep): preset tablists with roving tabindex + Arrow/Home/End + focus move
(`StudioPanel.tsx:21-32,50-55`; `VizPage.tsx:37-48,55-71`), `aria-selected/controls/labelledby`,
choice groups with `aria-pressed` + `role=group` (`:70-73`), range inputs carry
`aria-label={d.label}` (`:77`), PASS/FAIL is text not colour-only (`:93-94`).

Defects:
1. **Log sliders announce the exponent.** Native range value = raw log₁₀ (`presets.ts:42-44`:
   `mapParam = isLog ? 10^raw : raw`). Four log params: wormhole `throatR` raw 0.3–3.7
   (`:308`), warp `R`/`Delta`/`v` (`:335-337`). Default warp `v` raw=0 ⇒ SR hears "0";
   sighted display (`StudioPanel.tsx:67`, `displayParam` `:125-131`) shows "1 c".
   `throatR` raw=2 ⇒ SR "2", display "100 m". No `aria-valuetext` anywhere (grep: zero hits
   in StudioPanel/StudioCharts), and the displayed value+unit `<span>` (`:67`) has no
   id/`aria-describedby` link to the input. `aria-label` is only the text label
   (which embeds "(log m)" but not the value or unit).
2. **Labels are `<span>`, not `<label for>`** (`:66`): clicking the label does not focus the
   slider (mouse/touch users must hit the track). `aria-label` rescues the SR name but
   nothing programmatically ties label↔value.
3. **Verify results are silent to SR users.** Rows re-render on every slider move
   (`:11,89-100`) with no `role="status"`/`aria-live` (grep: none in StudioPanel/Charts);
   the summary pill (`:103-105`) and the copy-button success text (`:106`) likewise.
   A keyboard/AT user dragging a slider gets no announcement that a row flipped PASS→FAIL
   (cf. S3's by-design FAIL). The `VizPage` skeleton has `role="status"` (`VizPage.tsx:28`)
   — the pattern exists, Studio does not use it.
4. Nested tab stops: tabpanel `tabIndex={0}` (`StudioPanel.tsx:59`) inside VizPage tabpanel
   `tabIndex={0}` (`VizPage.tsx:88`) — two stops before reaching any control. Minor.
5. Chart a11y: unchanged from N26 §3.1 (unnamed `role="application"` SVG, no axis labels,
   no data table, unlabeled `refY` at Thorne value `:45`). Not re-litigated here; N26 P0–P6
   sketch covers it. Studio-specific addition: the quasar `refY` line's meaning exists only
   in sub prose (`:70`), and per S1 that prose contradicts the drawn endpoint.

## 2. Numeric replica evidence (all expectations reproduced)

Python replica of `presets.ts` formulas/constants (`nice -n19 python3`, one-off; key outputs):

```
chirp(36,29)=28.095556 M☉ (chart hardcodes 28.09, rel -0.020%)   fgw(0.01)=105.61 Hz > fgw(1)=18.78 Hz
M_enc(220km/s,8kpc)=1.790e41 kg (expect ~1.79e41, rel +0.01%) = 9.003e10 M☉
ΛCDM age (Simpson replica)=13.7952 Gyr; matter-only=9.6773; diff=4.1179 Gyr (expect ≈4.12, ok>4 ✓)
curvature numeric/analytic −0.10% (tol 5%) · limb=1.75124″ (expect 1,7512″, tol 1%)
Crab B=3.8003e12 G (expect ≈3.80e12) · r_s(1.4M☉)/12km=0.344556 ✓
Proxima 1g: ship 3.53995 yr, earth 5.86575 yr (expect ±1% ✓)
ISS v=7.6726 km/s (expect 7,673 ±0.5%), T=92.41 min · Hohmann total 3892.6 m/s (3892.61), TOF 5.2750 h
GEO sideric r=42164.1 km (42164.14) · Δτ(2yr,β=0.9)=2.256440 (expect 2.2564404226)
β_app sweep: β=0.7/0.95/0.99 best/(γβ)−1 = −2.7e-09/−3.7e-08/−1.1e-09 at asin(1/γ) ✓ (tol 1e-3)
warp exact/asym−1: default +0.000%; worst corner (R=10m,Δ=3.16m) +3.960% < 5% tol — row passes everywhere on slider domain
η anchors: η(0)=0.057191 (1−√(8/9)=0.0571909584), η(0.998)=0.320994, η(0.9)=0.155753>η(0.5)=0.082118 ✓
```

So: **no wrong `expect` numbers found**. The defects are domain/label/evidence-strength
(S1–S6), not arithmetic. Slider-vs-clamp audit: the only clamps in the module are
`bptEfficiency` [0,0.9998] (`presets.ts:72`) and `apparentSuperluminalBeta` cosθ clamp
(`:81` — safe: slider β∈[0.7,0.99] keeps denom ≥1−0.99·cos(0.05°)≈0.01000003, no NaN);
`lcdmAgeGyr`/`simpson` have no domain guards but no slider reaches a singular input
(all masses/radii >0 by slider minima). `iscoRadiusOverM(a)` for |a|>1 returns NaN in JS
(`Math.pow(negative, 1/3)`) with no throw in either copy — reachable only via API misuse,
not via any slider (there is no spin slider), but see §3.

## 3. Options paper — Q-ISCO-DOMAIN (analysis only, decision NOT made here)

Evidence grid (replica; coded = current code, signed = Bardeen with s=sign(a), |a| in z₁,z₂,
retrograde branch 3+z₂+√(…); η_signed feeds signed r and signed a into the same BPT E_ISCO
expression, which is already sign-ready):

```
a*      ISCO coded   ISCO signed    η coded(clamp 0..0.9998)   η signed
-1.000  1.000000     9.000000       0.057191                      0.037752
-0.998  1.236971     8.994374       0.057191                      0.037774
-0.500  4.233003     7.554585       0.057191                      0.045142
-0.200  5.329443     6.639040       0.057191                      0.051536
 0.000  6.000000     6.000000       0.057191                      0.057191
+0.500  4.233003     4.233003       0.082118                      0.082118
+0.998  1.236971     1.236971       0.320994                      0.320994
+0.9998 1.100564     1.100564       0.372107                      0.372107
```

Degenerate points (both options must handle): η at a*=+1 is 0/0 (r=1 ⇒ E_ISCO numerator and
denominator both →0) — the 0.9998 clamp is load-bearing prograde regardless of option;
`iscoRadiusOverM(±1)` is finite (=1 prograde / =9 retrograde under (b)); |a*|>1 ⇒ NaN via
fractional powers of negatives in JS in both copies today.

### Option (a) — prograde-only domain, labelled

- Restrict both functions (both copies) to a*∈[0,1] for ISCO (η effectively [0,0.9998] —
  upper policy still needs stating: Thorne 0.998 as physics limit vs formula clamp 0.9998),
  throw outside (consistent with `compact.ts` assert style `:9-11,15,22`; `presets.ts` copy
  currently has **no** asserts — adding a throw path there is new behaviour for its callers).
- Chart: domain [0, 0.998] (or [0,1] with endpoint labelled as clamp) at both sites
  (`StudioCharts.tsx:69,144`), sub/refY made consistent (S1 endpoint fix is required under
  (a) — shrinking to [0,1] alone still draws 0.372 at x=1 against a "0,321" sub).
- Pros: matches every current anchor/test/quiz scoping (N09: quizbank:120 already
  prograde-scoped; `compact.test.ts:11-26` only a*≥0); no new physics claims to teach/anchor;
  smallest diff. Cons: documented [−1,1] contract (`compact.ts:33`) must be rewritten; throw
  `-1` retrograde is astrophysically real input (counter-rotating disks) silently excluded
  rather than answered; two copies must change in lockstep or they drift (N09 F8 — the
  retrograde bug already exists in both copies once).

### Option (b) — signed Bardeen retrograde branch

- Change: in z₁,z₂ use |a*|; final term `3+z2 − s·√((3−z1)(3+z1+2z2))`, s=sign(a*)
  (a*=0 ⇒ s=+1 gives 6 either way). η: clamp policy must be decided inside (b) — symmetric
  [−0.9998, 0.9998] keeps one guard but makes η(−0.9998)=0.0378 an artificial endpoint
  (no photon-capture equilibrium forces it retrograde; formula is finite at −1);
  one-sided [−1, 0.9998] is formula-true but asymmetric to explain. Chart then feeds raw a
  (drop `Math.max(0,a)`) and shows the true retrograde dip: η falls 0.0572→0.0378 as
  a*:0→−1, non-monotone across 0 — a genuinely different curve from today's flat segment.
- Pros: makes the documented [−1,1] contract true in both copies with a ~3-line change each;
  E_ISCO expression needs no sign changes (verified numerically above); no throwing callers.
  Cons: new anchor surface to maintain (the grid above becomes test expectations:
  isco(−1)=9, isco(−0.5)=7.554585, η(−1)=0.037752, η(−0.5)=0.045142); upper clamp asymmetry
  needs a copy decision in chart sub/quiz/glossary (hand-off: quiz `pair-gap` neighbourhood is
  N09, BH glossary N09/N10 — this node does not write that copy); |a*|>1 guard still required
  (throw is the `compact.ts` house style).

### Common to both (not optional)

1. Both copies change together (`compact.ts:33-52` **and** `presets.ts:66-77`) — StudioCharts
   imports the presets copy (`StudioCharts.tsx:4`), WorkbenchCalcs imports compact
   (`WorkbenchCalcs.tsx:8,99-100`); fixing one leaves the chart wrong.
2. Chart endpoint/sub/refY inconsistency (S1) must be resolved whichever option is chosen.
3. Tests: `compact.test.ts:11-26` gains negative-spin cases either way (under (a): throws;
   under (b): the signed anchors above). Today it cannot catch either defect (a*≥0 only).
4. |a*|>1 must throw (or be documented NaN) — today silent NaN in ISCO, silent clamp in η.

**Decision owner: user/coordinator (Q-ISCO-DOMAIN). This node recommends neither option.**

## 4. Open questions flagged (never decided here)

- **Q-ISCO-DOMAIN** (existing, N09): §3 options paper. Blocks any ISCO patch; chart-domain-only
  interim fix (shrink to [0,0.998] + fix sub) is compatible with (a) only — coordinator call.
- **Q-STUDIO-TRANSIT-SCALE** (new flag): is `rpRs` intended as true Rp/R★ (then `:421` is
  wrong by 9.24× and Earth anchor row must change) or as an Earth-normalised index (then
  label "(poměr)" and chart slider coherence are wrong)? Evidence for coordinator: `:421-422,433`.
- **Q-STUDIO-DEADPARAMS** (new flag): wire the 8 dead params (S5) to verify/charts, remove
  them, or label "scéna (mimo web)"? Affects `StudioPanel.tsx:49,87` honesty either way.
- N26 P0–P6 (chart frame/table/naming) and N09 F8 (presets dedup) remain coordinator-sequenced;
  S6/S7 items here slot into N26 P2/P4 and an a11y pass respectively. No new Q-COPY strings
  decided here (axis/sub rewrites in S1/S6 need the copy pass).

## 5. Limits

Static only: no browser (focus visibility, Recharts log-tick rendering, SR slider
announcements, tooltip behaviour UNVERIFIED — code-derived claims only); no build/gates run;
numeric replica is Python re-implementation of the same formulas (catches arithmetic/expect
errors, cannot catch a formula that is wrong in both replica and code — the signed-Bardeen
comparison in §3 is the independent-route check for ISCO specifically). Swift original
(`astro-studio`, main checkout) not audited — dead-param verdicts are webapp-scoped.
