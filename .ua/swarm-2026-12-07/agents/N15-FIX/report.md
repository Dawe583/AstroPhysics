# N15-FIX — science battery: implemented vs deferred

Implementation node. Deliverable: `patch.diff` creating **one** new file
`webapp/src/lib/astro/__tests__/science-battery.test.ts` (780 lines, 17 describe blocks,
**105 `it` assertions**). Nothing else changed; no commit/push/install/server gate.

## 0. Verification

Command (single worker, nice):

```
cd webapp && nice -n19 npx vitest run --maxWorkers=1 src/lib/astro/__tests__/science-battery.test.ts
```

Output (final run):

```
 RUN  v5.1.2 /Users/dawe/Developer/AstroPhysics/.worktrees/pwa-ipad/webapp

 Test Files  1 passed (1)
      Tests  105 passed (105)
   Start at  15:26:30
   Duration  647ms (environment 73%, setup 14%, transform 8%, tests 3%, import 2%, worker 1%)
```

(The `DEPRECATED test.poolOptions` line is pre-existing `vitest.config.ts` noise, unrelated to this file.)

Every expected literal below was derived by re-implementing the source formula in plain JS with
the in-repo literals (no call to the function under test), and only then verified by the run.
Tolerance notation `relX` = `|actual−expected| ≤ X·|expected|`; `absX` = absolute bound.

## 1. Implemented proposals

| # | Module(s) | Pin summary | Route | Tol |
|---|---|---|---|---|
| B2 | constants table | 12 exact relations table-vs-itself | A | rel1e-12 / rel1e-9 |
| B4 | blackholes | 8 functions at M☉ (and Wien 5778 K) | B + A(rs) | rel1e-9 |
| B5 | orbital | Kepler, v, v_esc, Roche, Hill, synodic, phase, energy, lobe, solver, state | A/B/C | rel1e-9 … rel1e-12 |
| B6 | photometry | distance modulus decades, inversion, apparent mag, Eddington | A | abs1e-12 / rel1e-9 / rel1e-7 |
| B7 | cosmology ⇄ ladder | two quadratures with explicit h0/Ωm/ΩΛ + EdS analytic | **A (two impls)** | rel1e-6 / rel1e-5 / rel5e-6 |
| B8 | quantum | Planck scales vs table, deflection, Casimir, age quadratures | A/B | rel1e-9 / rel1e-6 / rel2e-6 |
| B9 | compact | η(0) algebraic, η(0.998) anchor, Fermi scaling, superluminal 4/3 | A | abs1e-12 / rel1e-9 |
| B10 | exo | transit, geometry, HZ, RV amplitude, semi-major vs AU, Doppler, z | A/B | rel1e-12 … rel1e-9 |
| B11 | rockets (+surge) | γ, twin, circular speed cross-pin, vis-viva, Hohmann, rocket ratios | A/B | rel1e-9 / rel1e-6 |
| B12 | gw | chirp, strain 1/D, inspiral time, Hulse–Taylor vs measured anchor | A/B | abs5e-4 / rel1e-9 / rel5e-3 |
| B13 | spectra | σ identity, T⁴, Wien peak, Planck at peak, grid argmax vs Wien | A/B | rel1e-9 / rel3e-2 |
| B14 | units | temperature fixpoints, AB mag, flux ratios, table cross-equality | A | abs1e-9 / rel1e-12 |
| B15 | kepler2d | circular/parabolic elements, vis-viva, sampling, throw (unit scale only) | A | abs/rel1e-12 |
| B16 | ladder direct | NaN paralaxy, angle, modulus, distance uncertainty, cepheids, MW/TF, H₀ anchors, D_L=2D_C, Gaia, M_Ia | A/B | rel1e-9 / rel1e-12 |
| B19 | gwCatalog | mf>total, mf==total (strict `<`), mf<total branches | B (rule pin) | exact / abs1e-9 |
| B20 | contracts | 4 throw pins + bpt clamp [0; 0.9998] | exact | — |
| B23 | constants | search length/symbol order, formatConstantValue strings | exact | — |

## 2. Arithmetic per pinned number

### B2 — constants table internal relations (route A, table vs itself)

| Relation | Table value vs derived | Observed rel. diff | Tol |
|---|---|---|---|
| ħ = h/2π | 1.054571817e-34 vs 6.62607015e-34/2π = 1.0545718176461565e-34 | 6.13e-10 | 1e-9 |
| R = NA·kB | 8.31446261815324 = 6.02214076e23·1.380649e-23 | 0 | 1e-12 |
| F = NA·e | 96485.33212331002 = NA·1.602176634e-19 | 0 | 1e-12 |
| Φ₀ = h/(2e) | 2.067833848461929e-15 | 1.91e-16 | 1e-12 |
| RK = h/e² | 25812.8074593045 | 5.64e-16 | 1e-12 |
| KJ = 2e/h | 4.835978484169836e14 | 0 | 1e-12 |
| G₀ = 2e²/h | 7.748091729863649e-5 | 0 | 1e-12 |
| Vm = R·273.15/1e5 | 2.2710954641486e-2 | 1.89e-14 | 1e-12 |
| σ = 2π⁵kB⁴/(15c²h³) | 5.670374419184431e-8 vs 5.670374419e-8 | 3.25e-11 | 1e-9 |
| Z₀ = μ₀·c | 376.730313412 | 7.95e-14 | 1e-9 |
| ε₀ = 1/(μ₀c²) | 8.8541878188e-12 | 1.19e-12 | 1e-9 |
| α⁻¹ = 1/α | 137.035999177 | 4.31e-12 | 1e-9 |

Rationale: 1e-12 only where observed ≤ 2e-14 (exact algebra on identical literals); 1e-9 for
relations carrying 7–10-digit truncation (ħ 6.1e-10, σ 3.3e-11, ε₀ 1.2e-12) — still ≥ 1.6× below
the smallest transcription-error scale (last digit of a 10-digit literal ≈ 1e-9).

### B4 — blackholes at M☉ = 1.98847e30 kg

G = 6.6743e-11, c = 299792458, ħ = 1.0545718176461565e-34, kB = 1.380649e-23, b = 2.897771955e-3.

- r_s = 2GM/c² = 2·6.6743e-11·1.98847e30/299792458² = **2953.3393820668784 m**
- ISCO = 3r_s = **8860.018146200635 m**; photon sphere = 1.5r_s = **4430.009073100317 m** (ISCO/photon = 2 exact)
- ρ̄ = M/((4/3)πr_s³) = **1.8428515995982211e19 kg/m³**
- T_H = ħc³/(8πGMkB) = **6.170073828591918e-8 K**
- S/kB = πc³r_s²/(Għ) = **1.0489548855362514e77**
- t_evap = 5120πG²M³/(ħc⁴) = **6.613470759888249e74 s**
- Wien: λ = b/5778 = **5.015181645898235e-7 m** (also asserted identical to `spectra.wienPeak(5778)`)

Tol rel1e-9: identical literals + pow/sqrt (≤ ~10 ulp ≈ 1e-15, margin ~1e5×); for r_s the
table M☉ is the independent input, arithmetic 2GM/c² is the definition.

### B5 — orbital, AU = 149597870700 m, M☉, G, yr = 31557600 s

- T = 2π√(AU³/(GM☉)) = **31557718.872965652 s**; T/yr = **1.0000037668569743**
- v = √(GM☉/AU) = **29785.142169221024 m/s**; v_esc = √2·v = **42122.55201292316 m/s**, v_esc/v = √2
- a from T: keplerSemiMajor(T, M☉) = AU (round-trip, tol rel1e-12)
- Roche rigid = ∛(2ρp/ρs) = ∛2 = **1.2599210498948732**; fluid = ×2.44/1.26 = **1.9365079365079365** (ratio)
- Hill = 1000·∛(24/3) = 1000·∛8 = **2000** (exact integer algebra)
- Synodic(2,3) = 6/1 = **6 d**; φ(2,4,1) = 0.5−0.25 = **0.25**; φ(2,4,4) = frac(2−1) = **0**
- ε(2, 0.5, 4) = −4/(2·2) = **−1 J/kg**, r_p = 1, r_a = 3
- Roche lobe q=1: 0.49/(0.6+ln 2) = **0.3789205183804563**
- Kepler residual: |E − e·sin E − M| < 1e-12 for (M,e) = (1,0.5), (3,0.9) (solver step 1e-14, 60 max iterations)
- Circular state a=1, e=0, M=π/2: x=cos(π/2)≈0, y=1, r=1, vx=−1, vy≈0

Tols: rel1e-9 literal pins; rel1e-12 for exact anchors (√2, ∛2, integers, round-trip);
residual abs1e-12 is the defining equation itself (route A, independent of solver internals).

### B6 — photometry

- μ(10 pc) = 5·1−5 = **0**; μ(1) = **−5**; μ(1000) = 5·3−5 = **10**; μ(10000) = **15** (decimal log exact at powers of ten)
- d(0) = 10¹ = **10 pc**; d(15) = 10⁴ = **10000 pc**
- m(−19.3, 10 pc) = −19.3 + 0 = **−19.3**
- L_Edd(M☉) = 4πGM☉mpc/σT = **1.2571032001830631e31 W**; /L☉(3.828e26) = **32839.68652515839**
- table-σT route: 4πGM☉mpc/6.6524587321e-29 = **1.2571031950620245e31 W** (rel diff 4.1e-9, tol rel1e-7)

### B7 — cosmology ⇄ ladder, explicit h0 = 70, Ωm = 0.315, ΩΛ = 0.685

Trapezoid N=1000 (`cosmology.ts`) vs Simpson N=2048 (`ladder.ts`):

| Quantity | cosmology | ladder | rel diff | Tol |
|---|---|---|---|---|
| D_C(0.1) | 417.9868719055343 | 417.9868719776048 | 1.72e-10 | 1e-6 |
| D_C(0.5) | 1878.9068992194377 | 1878.9068981010923 | 5.95e-10 | 1e-6 |
| D_C(1) | 3274.9303457754245 | 3274.9302947025826 | 1.56e-8 | 1e-6 |
| D_C(2) | 5114.770191647164 | 5114.769735021583 | 8.93e-8 | 1e-6 |
| t_L(1) | 7.655305588029391 Gyr | 7.655304228250824 Gyr | 1.78e-7 | 1e-5 |
| t_L(2) | 10.132034004805345 Gyr | 10.132027556186555 Gyr | 6.36e-7 | 1e-5 |

Why these tols: both are O(dz²) quadratures of the same integral; observed ≤ 8.9e-8 (11× margin
for D_C) and ≤ 6.4e-7 (15.7× margin for t_L). E(0) = √(0.315+0.685) = 1 (abs1e-15).
D_H = c/(h0·1000) = 299792458/70000 = **4282.7494 Mpc** (rel1e-12, MPC cancels);
hubbleRedshift(D_H, 70) = 1 (round-trip). EdS route A: D_C(z; Ωm=1) vs closed form
2D_H(1−1/√(1+z)): z=0.5 → 1571.7983158594586 vs 1571.798401128012 (5.4e-8), z=1 → 2508.776514274765 vs
2508.7769549820787 (1.76e-7), z=2 → 3620.2057620765827 vs 3620.207766080802 (5.54e-7); tol rel5e-6
(trapezoid error grows with z, ≥ 9× margin at z=2).

### B8 — quantum

ħ = h/2π = 1.0545718176461565e-34, G = 6.6743e-11, c = 299792458, kB = 1.380649e-23,
ε₀ = 8.8541878188e-12, M☉ = 1.98847e30, R☉ = 6.957e8.

- ℓP = √(ħG/c³) = **1.6162550244237053e-35** vs table 1.616255e-35 (rel 1.5e-8, tol rel1e-6)
- mP = √(ħc/G) = **2.1764343427178984e-8** vs 2.176434e-8
- tP = ℓP/c = **5.391246448313604e-44** vs 5.391247e-44
- TP = √(ħc⁵/(GkB²)) = **1.4167841621573426e32** vs 1.416784e32
- EP = mP·c² = **1956081636.6983728 J**; qP = √(4πε₀ħc) = **1.8755460384151476e-18 C** (no table twin → literal only)
- Deflection 4GM☉/(c²R☉) = **8.490267017584816e-6 rad** = 1.7512432813682446″ vs comment 1.751″ (tol rel1e-3, comment has 4 s.f.)
- Casimir: F = −π²ħc/(240d⁴) = **−1.3001257732443657e-3 Pa**, E = −π²ħc/(720d³) = **−4.333752577481219e-10 J/m²**; E/(F·d) = 240/720 = 1/3
- Bekenstein 2πRE/(ħc ln2) = **2.867197064293303e26 bit** for R = E = 1
- Gödel ln(1+√2) = **0.8813735870195429**; Drake 0.01·1e6 = 10000
- Kerr J/(Mc) = 1 → false, 1.0000001 → true (strict >); Hubble flat 67.36/67.36 = 1
- ΛCDM age (midpoint, N=2000) = **13.795200389616948 Gyr**; ageAtScaleFactorGyr(1) (N=1500,
  same integrand, different grid) = 13.795209989272365 → rel 6.96e-7, tol 2e-6
- lookback(1) = age(1) − age(0.5) = **7.953447243521213 Gyr**

Rationale: rel1e-9 for literal pins (identical literals, sqrt/log only); rel1e-6 vs table because
the table is 7-digit (half-ulp 2.3e-7, observed ≤ 1.5e-8); rel2e-6 for cross-grid because the grids
differ (2000 vs 1500) and observed 6.96e-7.

### B9–B14 (selected arithmetic)

- **B9**: η(0) = 1−√(8/9) = 0.057190958417936644; Bardeen route gives 0.057190958417936755
  (diff 1.1e-16, abs1e-12). η(0.998) = **0.3209941656162** vs comment 0.321 (diff 5.8e-6, abs1e-3).
  Fermi ħ(3π²ρ/mn)^⅓/(mn c) at ρ=1e15 = **0.05471013340933153**; f(8e15)/f(1e15) = 8^⅓ = 2
  (rel1e-12). β_app = 0.8·0.6/(1−0.64) = 0.48/0.36 = 4/3.
- **B10**: depth = 0.01²·1e6 = 100 ppm; p = R☉/AU = 6.957e8/1.495978707e11 = **0.004650467260962157**;
  HZ = √(1/1.107) = **0.950443247520335**, √(1/0.356) = **1.6760038078849773**, inner<1<outer;
  K(1 M⊕, 1 M☉, 365.25 d) = **0.08945679636122726 m/s**; a = (GM☉P²/4π²)^⅓ = **149597495025.3242 m**,
  ratio to AU 0.9999974887698999 → |ratio−1| = 2.51e-6 < 1e-5 (G·M☉ from table vs the IAU nominal
  GM☉ that defines AU/yr; tol stated for that reason); Doppler λ0√((1+0.5)/(1−0.5)) = λ0√3;
  z = 1.5/1−1 = 0.5; v(z=1) = c·(4−1)/(4+1) = 0.6c = 179875474.8 m/s; λ(2,1) = 4.
- **B11**: γ(0.6) = 1/√(1−0.36) = 1/0.8 = 1.25; twin(0.8,10) = 10/0.6 = 50/3;
  v = √(3.986004356509e14/6791000) = **7661.29207172976 m/s**; surge √(398600.4418/6791)·1000 =
  7661.292130824089 m/s (rel 7.7e-9, tol 1e-6 absorbs the 1.54e-8 μ-literal split); vis-viva at a=r
  equals circular exactly (2/a−1/a = 1/a); Hohmann equal orbits Δv=0, t = π√((7e6)³/μ) =
  **2914.258341321741 s**; R_rel = exp(artanh(0.01)/0.01) = **2.7183724448006217**,
  R_newt = exp(1) = e.
- **B12**: ℳ = (34.6·30)^0.6/64.6^0.2 = **28.033150493997724** (abs5e-4 ⇒ 3 decimals, same style as gwCatalog.test). h(400 Mpc) = 4(Gℳc)^⅚(πf)^⅔/(c⁴D) = **2.1783687027801617e-21**;
  1/D law: h·D = **8.713474811120648e-19** per Mpc. τ = 5/256·c⁵a⁴/(G³m²μ) = **2369830425334910.5 s**.
  Ṗb = −(192π/5)(2πGℳ/c³P_b)^⅓·f(e) = **−2.4001975000868665e-12 s/s**; measured comment anchor
  −2.4025e-12 → rel 9.58e-4, tol 5e-3 (m1,m2,Pb rounded to 3 s.f. in code, so the derived value
  cannot reproduce the measured one at % level; tol falsifies exponent/coefficient errors).
- **B13**: σ(1) = table σ exactly; σ(2)/σ(1) = 2⁴ = 16; σ·5778⁴ = **63200699.73478983**;
  λ = b/T = **5.015181645898235e-7 m**; B_λ(λmax, 5778) = **2.6376255458234258e13**;
  grid 120 log points 50–5000 nm (step 1.0394574653722628), argmax = **509.76893426636525 nm**;
  offset to Wien 1.645 %, tol 3 % (< one grid step 3.945 %, so an off-by-one-grid error fails);
  exponent at (50 nm, 100 K) = 2877.6 > 700 → 0.
- **B14**: −40 °C → −40.000000000000014 °F (abs1e-9; the 1.4e-14 is the 255.3722222222222 offset);
  0 °C = 273.15 K exact; 212 °F = 373.15 K; jyToAbMag(3631) = −2.5·log10(3631)+8.9 = **−6.562228223039313e-5**
  (≠ 0 because 8.9 is a rounded AB zero point → pinned as-is, abs1e-9, plus `not.toBe(0)`);
  abMagToJy(0) = 3631; flux ratios 10⁻² and 10²; pc/ly = 3.08567758149137e16/9.4607304725808e15 =
  **3.2615637771674364**; Msun→kg = 1.98847e30; eV→J = 1.602176634e-19; c→m/s = 299792458.
  Table cross-equality: MASS_TO_KG.Msun = M☉, ENERGY_TO_J.eV = eV = e, SPEED_TO_MS.c = c,
  LENGTH_TO_M.pc/ly/AU = pc/ly/AU (exact).
- **B15** (unit scale only, per Q-N15-7): circular r = v = μ = 1 → e = 0, a = p = rp = ra = 1,
  ε = v²/2−μ/r = −0.5, P = 2π√(a³/μ) = 2π; parabolic (r=1, v=√2) → ε = 0, a = ra = ∞, P = null;
  vis-viva √(1·(2/1−0)) = √2; sampleConic(circular, rMax=1, 361) → 361 points all at r = 1;
  elementsOf({0,0},…) throws.

### B16, B19, B20, B23 (direct pins)

- **B16**: parallaxDistanceParsec(0/−1/NaN) all NaN; angleArcsec(1,1) = 648000/π = **206264.80624709636**;
  ladder μ(10 pc) = 0; 10^(0.15/5)−1 = **0.07151930523760641** (≈7 %), 10^(0.4/5)−1 = **0.20226443461741295**
  (≈20 %), anchors abs0.005 (comment is 1 s.f.); cepheid M(10) = −2.81·1−1.43 = **−4.24**,
  inverse( −4.24) = 10; M_MW = 4.81−2.5·log10(2e10) = **−20.942574989159954**; TF(220) = M_MW,
  TF(440) = M_MW−2.5·4·log10(2) = **−23.952874945799767**; D_H = 299792.458/67.36 =
  **4450.600623515439 Mpc** (≈4451), t_H = 3.085677581491367e19/67.36/3.15576e7/1e9 =
  **14.515917780296752 Gyr** (≈14.5); E(0) = 1; D_C(0) = 0, D_C(−1) = NaN;
  D_L(1) = 2·D_C(1) (flat, Ω_K = 0 exactly since Ωm+ΩΛ = 1); Gaia horizon = 1/(0.2 mas/1000) = 5000 pc;
  M_Ia = −19.3.
- **B19** rule pins from `gwCatalog.ts:70-71`: mf = 25 > total 20 → exceeds = true, radiated = null;
  mf = 20 → exceeds = true, radiated = null (strict `<`); mf = 19.9 → exceeds = false,
  radiated = 0.1.
- **B20**: schwarzschildRadius(0), keplerPeriod(0,1), dopplerWavelength(1,c), distanceModulus(0)
  throw; bptEfficiency(−0.5) = bptEfficiency(0) and bptEfficiency(2) = bptEfficiency(0.9998)
  (clamp [0; 0.9998], exact double equality).
- **B23**: searchConstants("") = 55 = table length; searchConstants("planck") symbols =
  [h, ħ, b, ℓP, tP, mP, TP, Ωm, ΩΛ] (b via "Planckovy křivky", Ωm/ΩΛ via "Planck 2018");
  formatConstantValue: 0→"0", 299792458→"2.99792×10^8", 5e-8→"5.00000×10^-8", 12345→"12345".

## 3. Deferred (with reason)

| # | Reason |
|---|---|
| B1 | Already implemented by the coordinator as `webapp/src/lib/astro/__tests__/ladder.test.ts` (2 tests over all 11 `runLadderChecks` entries). Not duplicated. |
| B3 | Blocked by Q-N15-1. The me-derived cluster (+1.36e-9) is a provenance question; pinning it would either fail today or require an unjustified tolerance. Explicitly instructed not to pin. |
| B7 literal pins | Only the cross-implementation comparison + analytic EdS route is pinned. Full-precision per-implementation literals would be regression copies (route B) with no independent derivation value; cross-route already falsifies both implementations. |
| B8 `planckCharge` vs table | No table twin exists for qP (table has no charge entry) → literal-only pin, kept. |
| B15 beyond unit scale | Q-N15-7: kepler2d uses absolute 1e-12 energy thresholds; classification at astrophysical μ/r is a contract question. Pinned only at μ = r = 1 as the report allows. |
| B16 full matrix | Only the rungs not already covered by B1 were added; the full B16 list overlaps B1 for parallax/modulus/round-trip. |
| B17, B18 | Surge modules (`moon`, `ephemeris`, `satellites`, `snr`, `lightcurve`, `lines`, `unitsQuick`). The deliverable file lives in `lib/astro/__tests__` and the P1/P2 surge items (incl. `sunRiseSet` simplified-model strings and `lightStats` population-σ, Q-N15-8) are out of this file's scope; no surge file was touched. |
| B20 surge subset | `exposureForSnr(20,20,0,0)` NaN pin is a surge contract; astro throw/clamp contracts are covered. |
| B21 | No tolerance-bearing numeric test proposed by N15; learn-content provenance is N05/N07 work. |
| B22 | `lib/viz` adjacent module, outside `lib/astro`; seeded `estimatePeriod` pin belongs to a viz battery. |

Q flags encountered but **not decided**: Q-N15-1 (B3 skipped), Q-N15-2 (B7 passes all params
explicitly), Q-N15-6 (σT cross-check at rel1e-7 absorbs the 4.1e-9 split), Q-N15-7 (B15 unit
scale only), Q-N15-8/Q-N15-9 (surge, deferred), Q-N15-10 (B19 pins the rule as-is, not the
unknown-as-false judgement).

## 4. Notes

- No existing test was modified or weakened; the patch adds a single new file.
- The battery can fail: every pin compares a function output to a value derived from formulas,
  table entries or a second implementation; no value is compared to itself. The only
  same-expression checks are explicitly algebraic identities (√2, ∛2, 2⁴, 1/a), not
  implementation-vs-itself.
- Tolerances are ≥ 10× above the observed cross-implementation differences unless a comment anchor
  or a grid step dictates otherwise (stated per case above).
