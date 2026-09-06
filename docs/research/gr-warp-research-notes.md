> Imported from the private Strawberry research workspace. Treat web-derived material as research notes; verify claims against the cited primary source.

# General Relativity, Wormholes, Gravitational Waves, and Warp-Drive Proposals

**Status:** Best effort, source-backed research notes (September 2026). Primary sources and review articles were read through arXiv HTML/PDF, APS abstracts, Max Planck Einstein Online, and LIGO. Warp drives and traversable wormholes below are mathematical spacetime constructions, not demonstrated technologies. Claims about positive energy are proposal-specific and contested; all such claims are labelled.

## 1. Core general-relativity and differential-geometry framework

General relativity models spacetime as a smooth four-dimensional manifold M with a Lorentzian metric g of signature (-,+,+,+). The metric defines proper time/length and the causal classes of tangent vectors: timelike g(v,v)<0, null g(v,v)=0, and spacelike g(v,v)>0. The Levi-Civita connection is the unique torsion-free, metric-compatible connection; in coordinates,

```text
Γ^λ_{μν} = 1/2 g^{λσ}(∂_μ g_{νσ} + ∂_ν g_{σμ} − ∂_σ g_{μν}).
```

Free-fall worldlines are geodesics,

```text
d²x^μ/dτ² + Γ^μ_{ρσ}(dx^ρ/dτ)(dx^σ/dτ) = 0,
```

and curvature is encoded by the Riemann tensor, its contraction R_{μν}, and scalar R. The Einstein tensor G_{μν}=R_{μν}−(1/2)Rg_{μν} obeys ∇_μG^{μν}=0 by the contracted Bianchi identity. Einstein’s field equation is

```text
G_{μν} + Λg_{μν} = (8πG/c⁴) T_{μν}.
```

In geometrized units G=c=1 this is G_{μν}+Λg_{μν}=8πT_{μν}. The left side is geometry; T_{μν} is stress-energy. Conservation ∇_μT^{μν}=0 follows from the geometric identity, but a chosen metric/source pair must satisfy it.

A mathematically rigorous overview is Chruściel, Galloway & Pollack, *Mathematical general relativity: a sampler*: [arXiv HTML](https://arxiv.org/html/1004.1016v2), [PDF](https://arxiv.org/pdf/1004.1016v2). It covers Lorentzian manifolds, global hyperbolicity/Cauchy surfaces, initial-data constraints, black holes and stability.

A readable university-level derivation is Carroll, *Lecture Notes on General Relativity*: [arXiv record](https://arxiv.org/abs/gr-qc/9712019), [PDF](https://arxiv.org/pdf/gr-qc/9712019). It derives the Christoffel symbols, geodesics, Riemann/Ricci curvature, Einstein equations from the Hilbert action, Schwarzschild geometry and weak-field gravitational radiation. Max Planck’s Einstein Online explains the geometric interpretation of gravity and geodesic motion: [Geometric gravity](https://www.einstein-online.info/en/GeomGravity/).

![Lorentzian light-cone/causal structure diagram](https://arxiv.org/html/1004.1016v2/lightcone.png)

## 2. Energy conditions: definitions and what they do (and do not) imply

For a stress-energy tensor T_{μν}, standard pointwise conditions are:

* NEC: T_{μν}k^μk^ν ≥ 0 for every null k^μ.
* WEC: T_{μν}u^μu^ν ≥ 0 for every timelike u^μ (nonnegative local energy density for every observer).
* SEC: (T_{μν}−(1/2)Tg_{μν})u^μu^ν ≥ 0 for every timelike u^μ (in 4D conventions; equivalent curvature-focusing form via Einstein equation).
* DEC: WEC plus the requirement that −T^μ{}_νu^ν is future-directed causal for every future timelike u (roughly, energy flux does not exceed light speed).

The hierarchy is not an equivalence: WEC implies NEC, and DEC implies WEC, but violating one condition does not automatically establish violation of all others. “Negative energy” should be specified relative to an observer; satisfying a single Eulerian density inequality is not the same as satisfying WEC, which quantifies over all timelike observers.

The Raychaudhuri equation for an irrotational null congruence is schematically

```text
dθ/dλ = −(1/2)θ² − σ_{ab}σ^{ab} − R_{ab}k^ak^b
```

(vorticity term omitted when zero). Via Einstein’s equation, NEC implies null focusing. This is why flare-out geometries (wormhole throats) conflict with NEC in ordinary GR.

A review with definitions and quantum-negative-energy bounds is Lobo, *Energy conditions, traversable wormholes and dust shells*: [arXiv HTML](https://arxiv.org/html/gr-qc/0410087v1), [PDF](https://arxiv.org/pdf/gr-qc/0410087). A useful technical review of exotic solutions is Lobo, *Exotic solutions in General Relativity: Traversable wormholes and “warp drive” spacetimes*: [arXiv HTML](https://arxiv.org/html/0710.4474v1), [PDF](https://arxiv.org/pdf/0710.4474v1).

## 3. Black holes and thermodynamics

For a nonrotating spherical vacuum mass M, the Schwarzschild metric is

```text
ds² = −(1−2GM/(c²r))c²dt² + (1−2GM/(c²r))⁻¹dr² + r²dΩ².
```

The Schwarzschild radius r_s=2GM/c² is an event-horizon coordinate boundary in these coordinates; r=0 is a curvature singularity, as shown by the Kretschmann scalar K=48G²M²/(c⁴r⁶) (with convention-dependent c factors). The event horizon is a global causal concept: for an asymptotically flat spacetime, the black-hole region can be represented as B=M−I⁻(𝓘⁺). A horizon is not a material surface.

Wald’s review, *The Thermodynamics of Black Holes*, gives the area theorem (under appropriate assumptions including NEC), the mechanics laws, Hawking temperature, entropy and caveats: [arXiv record](https://arxiv.org/abs/gr-qc/9912119), [HTML](https://arxiv.org/html/gr-qc/9912119v1), [PDF](https://arxiv.org/pdf/gr-qc/9912119v1). In G=c=ℏ=k_B=1 units:

```text
δM = (κ/8π)δA + ΩδJ + …,
S_BH = A/4,
T_H = κ/(2π).
```

The area-increase result is classical and conditional; Hawking radiation and black-hole entropy are semiclassical/quantum-gravity topics. The information paradox remains unresolved in the review’s framing.

Max Planck Einstein Online’s black-hole overview defines the event horizon and summarizes indirect observations: [Black holes](https://www.einstein-online.info/en/blackHoles/). For observational context, its EHT article explains that the observed dark “shadow” is not literally the event horizon and links the M87* and Sgr A* imaging results: [EHT overview](https://www.einstein-online.info/en/spotlight/eht/).

## 4. Gravitational waves

In linearized GR, write g_{μν}=η_{μν}+h_{μν}, |h_{μν}|≪1. In transverse-traceless gauge, a wave has two tensor polarizations (+ and ×):

```text
h_ab = [[h_+, h_×], [h_×, −h_+]].
```

At leading quadrupole order (G=c=1 conventions),

```text
h_jk ≈ (2/r) d²Q_jk/dt²,
L_GW = (1/5)(Q'''_jk Q'''_jk − (1/3)(Q''')²).
```

The exact numerical prefactors depend on the definition of trace-free quadrupole and units; use the source equations when calculating. Sathyaprakash & Schutz, *Physics, Astrophysics and Cosmology with Gravitational Waves* (Living Reviews-associated review), covers linearized theory, TT gauge, quadrupole emission, detector response and matched filtering: [arXiv record](https://arxiv.org/abs/0903.0338), [HTML](https://arxiv.org/html/0903.0338v1), [PDF](https://arxiv.org/pdf/0903.0338v1). Yunes & Siemens review tests of GR with GWs and discusses polarization, massive-graviton dispersion, parameterized deviations and black-hole tests: [arXiv HTML](https://arxiv.org/html/1304.3473v2), [PDF](https://arxiv.org/pdf/1304.3473v2).

LIGO’s official overview states that gravitational waves are spacetime disturbances predicted by GR and that the first direct detection (GW150914) came from a binary-black-hole merger: [LIGO gravitational waves](https://www.ligo.caltech.edu/page/what-are-gw). The LIGO page gives a useful visualization:

![LIGO spacetime curvature illustration](https://www.ligo.caltech.edu/system/media_files/binaries/266/original/162571main_GPB_circling_earth3_516.jpg?1446244237)

![Plus-polarized gravitational-wave deformation](https://arxiv.org/html/0903.0338v1/plus.png)

## 5. Traversable wormholes: Morris–Thorne and general NEC results

Morris & Thorne (1988) introduced a pedagogical static, spherically symmetric traversable-wormhole metric:

```text
ds² = −e^{2Φ(r)}dt² + dr²/[1−b(r)/r] + r²(dθ²+sin²θ dφ²).
```

Φ(r) is the redshift function; finite Φ avoids a horizon. b(r) is the shape function. The throat is at b(r₀)=r₀, and the geometric flare-out condition requires b′(r₀)<1. Their original paper is available as a university-hosted PDF: [Morris–Thorne PDF](https://www.pas.rochester.edu/~tim/introframe/AmJPhysBlackHoles.pdf); journal record/DOI: [AJP 56, 395 (1988)](https://pubs.aip.org/aapt/ajp/article/56/5/395/1044276/Wormholes-in-spacetime-and-their-use-for).

In GR, the flare-out condition translates into NEC violation at/near the throat. Morris–Thorne describe radial tension exceeding energy density and “exotic” stress. This is a statement about the required stress-energy under Einstein’s equation, not evidence that such material exists in macroscopic form. The original paper’s engineering estimates are extreme; stability is model-dependent and not established by the metric alone.

Hochberg & Visser generalized the NEC result beyond static spherical symmetry. Their dynamic-wormhole papers define local throats via null expansions θ_±=0 and a flare-out derivative dθ_±/du_±≥0. Using the Raychaudhuri and Einstein equations they obtain T_{ab}l^al^b≤0 on a simple throat and strict <0 near a strong throat. Time-dependent wormholes have two directional throats that coincide only in the static case. Sources: [The null energy condition in dynamic wormholes](https://arxiv.org/html/gr-qc/9802048v1), [General dynamic wormholes](https://arxiv.org/html/gr-qc/9901020v1).

Morris, Thorne & Yurtsever argued that if an advanced civilization could create and maintain a traversable wormhole, differential time dilation between mouths could turn it into a time machine, raising chronology/causality problems: [PRL 61, 1446 abstract/DOI](https://link.aps.org/doi/10.1103/PhysRevLett.61.1446). The APS full article was access-restricted during extraction, so detailed equations were not independently read from the paper; the abstract-level claim is included only as such.

![Morris–Thorne embedding-diagram source (PDF; see figures)](https://www.pas.rochester.edu/~tim/introframe/AmJPhysBlackHoles.pdf)

## 6. Quantum inequalities and negative energy

Quantum field theory permits local negative renormalized energy in special states, but Ford–Roman quantum inequalities constrain its magnitude-duration product. A representative Lorentzian-sampling bound is

```text
(τ₀/π) ∫_{−∞}^{∞} [⟨T_{μν}u^μu^ν⟩/(τ²+τ₀²)] dτ ≥ −3/(32π²τ₀⁴)
```

for a free massless scalar field in 4D Minkowski spacetime (natural units). The bound is not a universal theorem for every field, state or curved spacetime without qualification. Pfenning & Ford applied such bounds to warp-drive geometries and found severe restrictions; their review states that macroscopic Alcubierre bubbles would require extraordinarily thin walls and enormous integrated negative energy. Sources: [Pfenning–Ford, The unphysical nature of “Warp Drive”](https://arxiv.org/html/gr-qc/9702026), [PDF](https://arxiv.org/pdf/gr-qc/9702026); [Lobo energy-condition review](https://arxiv.org/html/gr-qc/0410087v1).

Interpretation: quantum inequalities constrain proposed uses of negative energy; they do not prove that every semiclassical or modified-gravity wormhole is mathematically impossible. They do make macroscopic engineering claims highly speculative.

## 7. Alcubierre warp drive (1994)

Alcubierre’s metric in units c=1 is

```text
ds² = −dt² + [dx − v_s(t) f(r_s)dt]² + dy² + dz²,
r_s = sqrt([x−x_s(t)]²+y²+z²).
```

A standard smooth shape function is

```text
f(r_s) = [tanh(σ(r_s+R)) − tanh(σ(r_s−R))]/[2 tanh(σR)].
```

The bubble center can follow a timelike geodesic with dτ=dt for an observer at the center, while distant coordinates can assign an arbitrarily large bubble speed. The construction does not make the ship locally outrun light: the local geometry carries the bubble, and no local massive observer crosses a light cone.

The Eulerian energy density for the original metric is negative where the bubble wall has gradients; Alcubierre’s paper gives (in G=c=1 conventions)

```text
T_{αβ}n^αn^β = −[v_s² ρ²/(32π r_s²)](df/dr_s)² ≤ 0.
```

Thus the weak, dominant and strong energy conditions are violated for the standard superluminal construction. Source: Alcubierre, *The warp drive: hyper-fast travel within general relativity*, [arXiv HTML](https://arxiv.org/html/gr-qc/0009013v1), [arXiv record](https://arxiv.org/abs/gr-qc/0009013), [PDF](https://arxiv.org/pdf/gr-qc/0009013).

Lobo’s review explains that negative energy is concentrated in the wall and that simple scaling makes the requirements worsen with speed/size and thinner walls: [review HTML](https://arxiv.org/html/0710.4474v1). McMonigal, Lewis & O’Byrne studied particle geodesics through subluminal and superluminal bubbles, including very large energy/velocity shifts and “time-locking” behavior for some trajectories: [arXiv record](https://arxiv.org/abs/1202.5708), [PDF](https://arxiv.org/pdf/1202.5708). This is an analysis of test-particle motion in an assumed metric, not a propulsion demonstration.

## 8. Natário’s zero-expansion drive (2002)

Natário showed that Alcubierre’s visual “space contracts ahead/expands behind” is not an invariant necessity of all warp-drive coordinate choices. A class of metrics is

```text
ds² = −dt² + Σ_i (dx^i − X_i dt)²,
θ = ∇·X.
```

Choosing a divergence-free shift ∇·X=0 makes the Eulerian expansion scalar vanish. A representative spherical construction is given in the paper. However, Natário derives for zero expansion

```text
ρ = −(1/16π) K_ij K^ij ≤ 0
```

and non-flat drives violate standard energy conditions. For superluminal speed, horizons, infinite blueshifts and visibility/communication limits appear. Source: Natário, *Warp Drive With Zero Expansion*, [arXiv HTML](https://arxiv.org/html/gr-qc/0110086v1), [arXiv record](https://arxiv.org/abs/gr-qc/0110086), [PDF](https://arxiv.org/pdf/gr-qc/0110086). 

![Natário horizon diagram](https://arxiv.org/html/gr-qc/0110086v1/horizon.png)

## 9. Bobrick–Martire: “physical warp drives” (2021)

Bobrick & Martire classify stationary warp drives by subluminal/superluminal speed and the causal character of a preferred vector field. Their key constructive result is a spherically symmetric, positive-energy **subluminal** warp-drive family. One form is

```text
ds² = −N(r)c²dt² + Λ(r)dr² + r²dΩ²,
w(r) = [1−(rΛ(r))′]/(8πr²),
Λ(r) = [1 − (2/r)∫₀^r 4πw(r′)r′²dr′]⁻¹.
```

This is not a demonstrated propulsion device: it is an exact GR stress-energy/geometry construction, and the shell still needs acceleration/external propulsion. The authors argue that superluminal classes and extreme classes face stronger relativistic constraints, horizons and negative-energy problems. They also note that positive-energy subluminal solutions tend to slow proper time inside rather than provide superluminal travel. Source: Bobrick & Martire, [arXiv HTML](https://arxiv.org/html/2102.06824v2), [arXiv record](https://arxiv.org/abs/2102.06824), [PDF](https://arxiv.org/pdf/2102.06824).

![Bobrick–Martire warp-drive region schematic](https://arxiv.org/html/2102.06824v2/WarpSketchFinal2.png)

## 10. Lentz: positive-energy hyper-fast solitons (2020/2021; proposal, contested)

Lentz proposed superluminal soliton geometries in a flat-3-metric/unit-lapse 3+1 formulation, with shift derived from a potential φ. The source paper uses a hyperbolic equation of the form

```text
∂²_xφ + ∂²_yφ − (2/v_h²)∂²_zφ = ρ
```

and claims solutions sourced by positive-energy electromagnetic/plasma fields, satisfying WEC in the intended construction. The paper is: Lentz, *Breaking the Warp Barrier: Hyper-Fast Solitons in Einstein–Maxwell–Plasma Theory*, [arXiv HTML](https://arxiv.org/html/2006.07125v2), [record](https://arxiv.org/abs/2006.07125), [PDF](https://arxiv.org/pdf/2006.07125v2), journal DOI [10.1088/1361-6382/abe692](https://doi.org/10.1088/1361-6382/abe692).

Lentz’s follow-up summarizes the claim and says earlier no-go arguments may not apply because the soliton has nontrivial spatial extent rather than a pointlike fastest path: [Hyper-fast positive energy warp drives, arXiv:2201.00652](https://arxiv.org/html/2201.00652v1). The papers acknowledge serious unresolved issues: astronomical energy scales (example estimates are fractions of a solar mass equivalent for ~100 m scales), horizons at high speeds, self-consistent plasma/Maxwell dynamics, and creation/acceleration/deceleration while respecting ∇_μT^{μν}=0.

**Important objection:** Santiago, Schuster & Visser’s peer-reviewed PRD paper argues that claims of WEC-compliant warp drives check energy density only for one observer family, while WEC requires nonnegative density for *all* timelike observers; it states that physically reasonable warp drives violate WEC/SEC/DEC and, under additional conditions, NEC: [APS abstract/DOI](https://link.aps.org/doi/10.1103/PhysRevD.105.064038), [PDF](https://journals.aps.org/prd/pdf/10.1103/PhysRevD.105.064038). Full APS article text was access-restricted in extraction, so the report relies on the accessible abstract and the arXiv-linked literature summary.

A newer 2025 arXiv critique directly recalculates Lentz’s stress-energy and reports negative-energy regions, identifies derivation errors, and says a modified geometry still violates WEC even for Eulerian observers: Celmaster & Rubin, [arXiv record](https://arxiv.org/abs/2511.18251), [HTML](https://arxiv.org/html/2511.18251v1), [PDF](https://arxiv.org/pdf/2511.18251). This is a preprint and should be treated as a critique requiring further peer-reviewed adjudication, not as a settled final verdict.

## 11. Warp Factory and numerical cross-checks (2024)

Helmerich et al. present Warp Factory, a MATLAB toolkit that computes metric derivatives, Einstein tensors and pointwise NEC/WEC/SEC/DEC over observer classes. Their examples reproduce negative energy/condition violations for Alcubierre and test Van den Broeck, Bobrick–Martire modified-time and Lentz-inspired metrics. Their reported Lentz-inspired runs find that positive/near-zero Eulerian density does not ensure all-observer WEC; violations appear at shift interfaces when other timelike observers are tested. Source: [arXiv HTML](https://arxiv.org/html/2404.03095v1), [PDF](https://arxiv.org/pdf/2404.03095v1), [code repository](https://github.com/pbbp0904/WarpFactory).

![Warp Factory example: Alcubierre energy-density figure](https://arxiv.org/html/2404.03095v1/Figures/AlcubierreEnergyDensity.png)

## 12. Generic no-go and causality issues

The central conceptual distinction is between:

1. A metric that is a formal solution to Einstein’s equations with some T_{μν};
2. T_{μν} satisfying a chosen energy condition for one observer or all observers;
3. A realizable classical matter model whose fields obey their own equations and conservation laws;
4. A globally well-behaved spacetime with no horizons, singularities, instabilities, acausal signaling or chronology violation;
5. An engineering process that creates, accelerates, controls and destroys the geometry.

Most warp-drive papers establish at most (1), sometimes a limited version of (2), and leave (3)–(5) unresolved. A superluminal bubble can have causal horizons: occupants may be unable to see/communicate with the front wall or control the bubble from inside. Combining effective superluminal travel with relative motion/time dilation can produce closed timelike curves in suitable global constructions. Wormholes invite a related time-machine construction. These are mathematical causal-structure concerns, not observations that warp drives exist.

Santiago, Schuster & Visser’s “Generic warp drives violate the null energy condition” is the main broad critique located: [DOI](https://doi.org/10.1103/PhysRevD.105.064038). Natário directly discusses horizons and blueshifts: [Natário HTML](https://arxiv.org/html/gr-qc/0110086v1). Lobo reviews closed timelike curves, Krasnikov tubes, quantum inequalities and energy conditions: [Lobo HTML](https://arxiv.org/html/0710.4474v1).

## 13. Evidence ledger / access notes

| Source / topic | Access | Evidence used | Status / caveat |
|---|---|---|---|
| Chruściel–Galloway–Pollack GR sampler | Read arXiv HTML | Lorentzian geometry, EFE, global hyperbolicity, initial data | Mathematical review |
| Carroll GR notes | Read arXiv HTML/PDF record | Connections, curvature, geodesics, EFE, Schwarzschild | University lecture notes |
| Wald black-hole thermodynamics | Read arXiv HTML | Area theorem, laws, entropy, Hawking T, GSL | Review; semiclassical/open issues labelled |
| Sathyaprakash–Schutz GW review | Read arXiv HTML | TT waves, quadrupole, luminosity, detector response | Living Reviews-associated review |
| LIGO official page | Read extracted page | GW definition and first direct detection | Official observatory source |
| Einstein Online / Max Planck | Read extracted pages | Geometric gravity, event horizon, EHT shadow | Educational/observational context |
| Morris–Thorne 1988 | Read university-hosted PDF extraction | Metric, flare-out, finite redshift, exotic stress | Original paper; university mirror |
| Morris–Thorne–Yurtsever PRL | APS abstract only | Wormhole-to-time-machine argument | Full text blocked by subscription |
| Hochberg–Visser | Read arXiv HTML | Dynamic throat and NEC theorem | Primary papers |
| Ford–Pfenning | Read arXiv HTML | Quantum inequality and warp constraints | Conditions apply to stated QFT setups; not universal without qualifications |
| Alcubierre | Read arXiv HTML | Metric, shape function, negative Eulerian density | Original paper; proposal |
| Natário | Read arXiv HTML | Zero expansion, negative density, horizons | Original paper; proposal |
| Bobrick–Martire | Read arXiv HTML | Classification and positive-energy subluminal family | Proposal; no superluminal positive-energy demonstration |
| Lentz 2020/2021 | Read arXiv HTML | Positive-energy claim, plasma source, assumptions | Proposal; contested |
| Santiago–Schuster–Visser 2022 | APS abstract; full text blocked | All-observer WEC/NEC critique | Peer-reviewed abstract-level evidence |
| Celmaster–Rubin 2025 | Read arXiv HTML | Direct WEC critique of Lentz | New preprint; not treated as settled |
| Warp Factory 2024 | Read arXiv HTML | Numerical energy-condition tests | Toolkit/paper; model-dependent |
| Living Reviews URLs | Extraction failed with certificate errors | None | Used arXiv versions of Living Reviews-associated works instead |
| NASA black-hole page | Extraction failed while page loading | None | Did not rely on it; used Einstein Online/EHT instead |
| Incorrect Lentz ID attempt | arXiv 2108.13894 was unrelated axion-detector paper | None | Correct Lentz sources are arXiv:2006.07125 and 2201.00652 |

## Bottom line

Established GR provides a precise framework: curvature and stress-energy are linked by Einstein’s equation; null geodesic focusing, black-hole area theorems and wormhole flare-out are controlled by energy conditions. Traversable Morris–Thorne wormholes and standard Alcubierre/Natário superluminal bubbles require NEC/WEC-violating stress-energy in classical GR, while quantum inequalities strongly constrain negative energy. Bobrick–Martire show that positive-energy *subluminal* warp geometries can be constructed as formal GR solutions. Lentz claims positive-energy *superluminal* solitons, but these remain speculative: they require extreme energies and unresolved source/lifecycle dynamics, and are challenged by a peer-reviewed all-observer energy-condition critique plus a newer preprint alleging negative-energy regions and derivation errors. No source reviewed provides experimental evidence or an engineering pathway for any warp drive or traversable wormhole.
