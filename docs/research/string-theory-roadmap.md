> Imported from the private Strawberry research workspace. Treat web-derived material as research notes; verify claims against the cited primary source.

# String Theory and Related Subjects: Source-Backed Learning Roadmap

**Research status:** Best effort, source-verified within the bounded universe of university lecture notes, arXiv reviews, MIT OpenCourseWare, Cambridge University Press pages, and selected research reviews checked on 2026-09-06. This is a learning guide, not a claim that every useful source on the web was surveyed.

## At a glance

The most efficient route is:

1. Mathematical and physics prerequisites: special/general relativity, classical and quantum mechanics, electromagnetism, quantum field theory, Lie groups/representations, differential geometry, and basic topology/cohomology.
2. Bosonic string: Nambu–Goto and Polyakov formulations, quantization, constraints, spectrum, conformal field theory, path integral, anomalies, and critical dimension.
3. Superstrings: world-sheet fermions, GSO projection, the five ten-dimensional theories, supergravity limits, anomalies, and supersymmetry.
4. Open strings and branes: boundary conditions, D-branes, Chan–Paton factors, DBI/Yang–Mills limits, RR charge, orientifolds, and BPS objects.
5. Compactification: Kaluza–Klein reduction, toroidal/orbifold and Calabi–Yau compactification, special holonomy, fluxes, moduli, dualities, and effective 4D supergravity.
6. Nonperturbative structure: T/S/U-dualities, M-theory, M2/M5 branes, matrix theory, black holes, and BPS counting.
7. AdS/CFT: D3 near-horizon limit, N=4 SYM, large-N/'t Hooft expansion, bulk-boundary dictionary, correlators, Wilson loops, and black-hole thermodynamics.
8. String cosmology: moduli stabilization, inflation, reheating, moduli/dark-radiation problems, dark energy, string gases, and swampland conjectures—with a clear distinction between controlled constructions and open proposals.

## Recommended core sequence

### Stage 0 — Prerequisites and calibration

**Physics:** Lagrangian/Hamiltonian mechanics; special relativity; electromagnetism; nonrelativistic and relativistic quantum mechanics; general relativity; classical field theory; quantum field theory (canonical and path-integral viewpoints); gauge theory and renormalization.

**Mathematics:** linear algebra and complex analysis; Fourier analysis and distributions; Lie groups/algebras and representations; manifolds, tensors, differential forms, connections, curvature, and spinors; de Rham/cohomology and homology; fiber bundles and characteristic classes; complex, Kähler, and basic Calabi–Yau geometry; ordinary/PDE methods.

**Open prerequisites:**

- [Cornell, Manifolds and Differential Forms (PDF)](https://pi.math.cornell.edu/~sjamaar/manifolds/manifold.pdf) — accessible first course; assumes calculus, linear algebra, and multivariable calculus.
- [MIT 18.965 Geometry of Manifolds](https://ocw.mit.edu/courses/18-965-geometry-of-manifolds-fall-2004/pages/lecture-notes) — manifolds, vector bundles, Lie groups, de Rham theorem, and Riemannian geometry.
- [MIT 18.966 Geometry of Manifolds](https://ocw.mit.edu/courses/18-966-geometry-of-manifolds-spring-2007/pages/lecture-notes) — differential forms, de Rham cohomology, Hodge theory, and Kähler/Hodge material.
- [ANU, Ben Andrews, Lectures on Differential Geometry](https://maths-people.anu.edu.au/~andrews/DG) — manifolds through connections, metrics, forms, de Rham cohomology, and curvature.
- [MIT Lie Groups and Lie Algebras II notes](https://ocw.mit.edu/courses/18-755-lie-groups-and-lie-algebras-ii-spring-2024/lists/lecture-notes) — group/algebra and representation background.
- [David Tong, Quantum Field Theory](http://www.damtp.cam.ac.uk/user/tong/qft.htm) — open Cambridge notes, masters level.
- [David Tong, General Relativity](https://www.damtp.cam.ac.uk/user/tong/gr/grhtml) — open Cambridge notes.

**Checkpoint:** You should be able to vary an action, quantize a free field, manipulate Lorentz/spinor representations, use differential forms and Hodge duality, and understand curvature/Riemann tensors before attempting the full world-sheet treatment.

### Stage 1 — First contact: an accessible overview

Use [MIT 8.251 String Theory for Undergraduates](https://ocw.mit.edu/courses/8-251-string-theory-for-undergraduates-spring-2007/pages/lecture-notes) for its 26-session progression. It starts with Lorentz transformations, light-cone coordinates, compact dimensions, quantum mechanics, and relativistic electrodynamics, then reaches relativistic strings, open/closed strings, superstrings, heterotic strings, and Dp-branes. The notes are student-prepared and not fully proofread, so use them as an intuition-building map rather than the final authority for delicate derivations.

A modern, longer introduction is [Maccaferri, Marino, and Valsesia, *Introduction to String Theory*, arXiv:2311.18111](https://arxiv.org/abs/2311.18111) ([PDF](https://arxiv.org/pdf/2311.18111)). It is a 300+ page master's-level introduction to the world-sheet approach for both bosonic and superstrings and has a 2025 SciPost Lectures Notes reference.

### Stage 2 — Bosonic string and world-sheet fundamentals

Primary text: [David Tong, *Lectures on String Theory*, arXiv:0908.0333](https://arxiv.org/abs/0908.0333) ([PDF](https://arxiv.org/pdf/0908.0333)); [course page and chapter PDFs](https://davidtong.org/teaching/string-theory).

Tong's verified sequence is unusually coherent:

1. Classical string: point particles, Nambu–Goto, Polyakov action, Weyl invariance, modes.
2. Quantum string: covariant/light-cone quantization, spectrum, tachyon and graviton.
3. Open strings and D-branes.
4. CFT: Noether currents, OPEs, Ward identities, central charge, Weyl anomaly, radial quantization, Virasoro algebra, state–operator map.
5. Path integrals and ghosts: critical dimension, states and vertex operators.
6. Scattering amplitudes: Veneziano/Virasoro–Shapiro amplitudes, topology sum, torus moduli, one-loop partition function.
7. Low-energy action: beta functions, metric, B-field, dilaton, DBI and Yang–Mills limits.
8. Compactification and T-duality.

For a CFT-only supplement, see [Ginsparg, *Applied Conformal Field Theory*, arXiv:hep-th/9108028](https://arxiv.org/abs/hep-th/9108028) ([PDF](https://arxiv.org/pdf/hep-th/9108028)).

![D-brane illustration from David Tong's lecture notes](https://davidtong.org/images/lectures/dbrane.png)

### Stage 3 — Superstrings and supersymmetry

Study world-sheet supersymmetry, Ramond/Neveu–Schwarz sectors, GSO projection, anomaly cancellation, and the five consistent perturbative superstring theories: type IIA, type IIB, type I, heterotic SO(32), and heterotic E8×E8. Then connect them to ten-dimensional supergravity.

- [Bilal, *Introduction to Supersymmetry*, arXiv:hep-th/0101055](https://arxiv.org/abs/hep-th/0101055) ([PDF](https://arxiv.org/pdf/hep-th/0101055)) — spinors/Poincaré group; SUSY algebra and representations; superfields; gauge theories; SUSY breaking; nonlinear sigma models; N=2 theories; Seiberg–Witten duality.
- [Tong, Supersymmetric Field Theory](https://davidtong.org/teaching/supersymmetric-field-theory/) ([PDF](https://davidtong.org/pdfs/teaching/supersymmetric-field-theory/susy.pdf)) — Cambridge masters-level companion.
- [Krippendorf et al., *Cambridge Lectures on Supersymmetry and Extra Dimensions*, arXiv:1011.1491](https://arxiv.org/abs/1011.1491) ([PDF](https://arxiv.org/pdf/1011.1491)) — bridge from undergraduate/early graduate background to SUSY and extra dimensions.

**Checkpoint:** Derive the 4D N=1 algebra and multiplets, understand central charges/BPS bounds, and explain why a supersymmetric low-energy spectrum can be organized into boson/fermion multiplets. No superpartner has been experimentally established; SUSY remains a theoretical symmetry and model-building tool.

### Stage 4 — D-branes, orientifolds, and gauge theory

- [Polchinski, *TASI Lectures on D-Branes*, arXiv:hep-th/9611050](https://arxiv.org/abs/hep-th/9611050) ([PDF](https://arxiv.org/pdf/hep-th/9611050)) — D-branes as defects on which open-string endpoints live; nonperturbative objects, RR charge, duality, black-hole quantum mechanics, and short-distance spacetime.
- [Polchinski, Chaudhuri, and Johnson, *Notes on D-Branes*, arXiv:hep-th/9602052](https://arxiv.org/abs/hep-th/9602052) ([PDF](https://arxiv.org/pdf/hep-th/9602052)) — T-duality, D-branes, orientifolds, and string duality.
- [Bachas, *Lectures on D-branes*, arXiv:hep-th/9806199](https://arxiv.org/abs/hep-th/9806199) ([PDF](https://arxiv.org/pdf/hep-th/9806199)) — complementary introduction and critical discussion.
- [Polchinski, *Dirichlet-Branes and Ramond-Ramond Charges*, arXiv:hep-th/9510017](https://arxiv.org/abs/hep-th/9510017) ([PDF](https://arxiv.org/pdf/hep-th/9510017)) — original charge/supersymmetry result.

**Projects:** compute the open-string spectrum for NN, DD, and mixed ND boundary conditions; derive the low-energy U(N) gauge theory on coincident D-branes; check the DBI action to quadratic order in F; verify a simple BPS bound.

### Stage 5 — Compactification and mathematical geometry

Compactification turns the 10D/11D theory into lower-dimensional effective physics. Learn Kaluza–Klein reduction first on circles/tori, then orbifolds, then Calabi–Yau manifolds and special holonomy. Track which fields become moduli: volume/Kähler moduli, complex-structure moduli, and the dilaton/axiodilaton. Add fluxes, localized sources, orientifolds, alpha-prime/loop corrections, and nonperturbative terms only after the geometric baseline is clear.

- [Douglas and McAllister, *Compactification of Superstring Theory*, arXiv:2310.20118](https://arxiv.org/abs/2310.20118) ([PDF](https://arxiv.org/pdf/2310.20118)) — mathematical perspective covering KK reduction, Calabi–Yau/special holonomy, orientifolds, D-branes, fluxes, effective potentials, and moduli stabilization.
- [Font, *Introduction to String Compactification*](https://s3.cern.ch/inspire-prod-files-3/3d09e41fe8f986fd8a31547a79514fc6) — introduction to Calabi–Yau and orbifold compactification.
- [Louis, *Moduli Spaces of Calabi–Yau Compactifications*](https://www.physik.uni-hamburg.de/th2/ag-louis/dokumente/lecture-notes-and-talks/moduli-spaces-of-calabi-yau-compactifications.pdf) — Calabi–Yau compactifications in string theory, M-theory, and F-theory.
- [Douglas and Kachru, *Flux Compactification*, arXiv:hep-th/0610102](https://arxiv.org/abs/hep-th/0610102) — broad review of flux compactification and the landscape.
- [A Font, *Nongeometric Flux Compactifications*, arXiv:0708.3984](https://arxiv.org/abs/0708.3984) ([PDF](https://arxiv.org/pdf/0708.3984)) — advanced follow-on after geometric/flux compactification.

**Checkpoint:** Given an internal manifold K, identify harmonic forms and the resulting lower-dimensional fields; explain why special holonomy preserves supersymmetry; state what flux quantization, tadpole cancellation, and moduli stabilization are trying to accomplish.

### Stage 6 — Dualities, M-theory, and nonperturbative physics

- [Schwarz, *Lectures on Superstring and M Theory Dualities*, arXiv:hep-th/9607201](https://arxiv.org/abs/hep-th/9607201) ([PDF](https://arxiv.org/pdf/hep-th/9607201)) — S-duality, relations among all five 10D superstrings, p-branes, six-dimensional vacua, and the quantum extension called M-theory.
- [Townsend, *M-theory from its superalgebra*, arXiv:hep-th/9712004](https://arxiv.org/abs/hep-th/9712004) — brane charges and the 11D superalgebra.
- [Sämann, *Lectures on Higher Structures in M-Theory*, arXiv:1609.09815](https://arxiv.org/abs/1609.09815) ([PDF](https://arxiv.org/pdf/1609.09815)) — an advanced mathematical/higher-structure perspective.
- [Taylor, *The M(atrix) Model of M-Theory*](https://arxiv.org/abs/hep-th/0002016) ([PDF](https://arxiv.org/pdf/hep-th/0002016)) — pedagogical review of matrix theory.
- Reputable book: [Becker, Becker, and Schwarz, *String Theory and M-Theory: A Modern Introduction* (Cambridge University Press)](https://www.cambridge.org/core/books/string-theory-and-mtheory/0D112662D065F738422C8A6E507545AB).

**Checkpoint:** Explain T-, S-, and U-duality at the level of what is mapped and in what regime; derive the relation between type IIA at strong coupling and an 11D circle radius; understand M2/M5 branes as central-charge/BPS objects. M-theory itself has no complete nonperturbative definition in general.

### Stage 7 — AdS/CFT and holography

Recommended path: MIT's graduate course [8.821 String Theory lecture notes](https://ocw.mit.edu/courses/8-821-string-theory-fall-2008/pages/lecture-notes), especially lectures 2–7, 9–18, and 20–25. The verified sequence covers D3-branes, AdS/CFT from scratch, N=4 SYM, 't Hooft counting, CFT and AdS geometry, the scalar mass/operator dimension relation, correlators, Wilson loops, branes in AdS, confinement, and AdS black-hole thermodynamics.

Primary review: [Aharony, Gubser, Maldacena, Ooguri, and Oz, *Large N Field Theories, String Theory and Gravity*, arXiv:hep-th/9905111](https://arxiv.org/abs/hep-th/9905111) ([PDF](https://arxiv.org/pdf/hep-th/9905111)).

Core dictionary to derive:

- D3 near-horizon geometry: \(AdS_5\times S^5\).
- \(R^4=4\pi g_s N\alpha'^2\), \(g_{YM}^2=4\pi g_s\).
- For a scalar in \(AdS_{d+1}\), \(\Delta=d/2+\sqrt{d^2/4+m^2R^2}\) (standard quantization branch).
- Generating-functional relation in the semiclassical limit: \(Z_{string}[\phi_0]\simeq Z_{gauge}[\phi_0]\), with \(Z_{string}\simeq e^{-I_{SUGRA,on-shell}}\).

**Status:** AdS/CFT is a conjectured duality, strongly supported by symmetry, spectra, protected quantities, large-N calculations, and many examples. The cleanest controlled regime is large N and strong 't Hooft coupling on the gauge side, where the bulk is approximated by classical or semiclassical gravity. It is not a theorem for arbitrary QFTs or quantum gravity backgrounds.

### Stage 8 — String cosmology and phenomenology

Primary review: [Cicoli et al., *String Cosmology: from the Early Universe to Today*, arXiv:2303.04819](https://arxiv.org/abs/2303.04819) ([PDF](https://arxiv.org/pdf/2303.04819)). It covers compactification, moduli stabilization, inflation, reheating, moduli domination, kination, dark energy, axions, cosmic strings, dark radiation, and swampland conjectures.

Focused alternative scenario: [Brandenberger, *String Gas Cosmology: Progress and Problems*, arXiv:1105.3247](https://arxiv.org/abs/1105.3247) ([PDF](https://arxiv.org/pdf/1105.3247)); related longer review [String Gas Cosmology](https://arxiv.org/abs/0808.0746).

Topics and order:

1. 4D FLRW/Friedmann dynamics and inflation basics.
2. Moduli and axions after compactification.
3. Flux and nonperturbative stabilization; KKLT and LVS as constructions to study, not established descriptions of our universe.
4. String inflation and eta problem; reheating and cosmic moduli problem.
5. Dark radiation and hidden sectors.
6. Dark energy, landscape, quintessence, and swampland conjectures.
7. Alternatives: string-gas, pre-big-bang, ekpyrotic/cyclic, brane, S-brane, and holographic cosmologies.

**Status:** The review distinguishes state-of-the-art constructions from open problems. Inflationary and dark-energy models are not uniquely selected by string theory; de Sitter uplift, vacuum selection, controlled cosmological evolution, and contact with data remain active research areas. String-gas and pre-big-bang scenarios are interesting alternatives but are not established cosmological descriptions.

## Key equations and what they mean

### World-sheet and spectrum

For embedding fields \(X^\mu(\sigma,\tau)\), with \(T=1/(2\pi\alpha')\):

\[
S_{NG}=-T\int d^2\sigma\sqrt{-\det\gamma_{ab}},\qquad \gamma_{ab}=\partial_aX^\mu\partial_bX_\mu.
\]

Equivalent Polyakov form:

\[
S_P=-\frac{1}{4\pi\alpha'}\int d^2\sigma\sqrt{-g}\,g^{ab}\partial_aX^\mu\partial_bX_\mu.
\]

World-sheet stress tensor constraints generate Virasoro modes:

\[
L_n=\frac12\sum_m\alpha_{n-m}\cdot\alpha_m,\qquad [L_m,L_n]=(m-n)L_{m+n}+\frac{c}{12}m(m^2-1)\delta_{m+n,0}.
\]

Bosonic closed-string mass formula in Tong's conventions:

\[
M^2=\frac{4}{\alpha'}\left(N-\frac{D-2}{24}\right)=\frac{4}{\alpha'}\left(\widetilde N-\frac{D-2}{24}\right),
\]

with level matching. Lorentz consistency gives D=26 for the bosonic string and D=10 for the superstring. The bosonic tachyon signals an instability of the bosonic theory, not a prediction that ordinary matter is tachyonic.

### Low-energy fields

Vanishing world-sheet beta functions impose target-space equations. At leading order for the bosonic metric background, Tong gives \(\beta_{\mu\nu}(G)=\alpha'R_{\mu\nu}=0\) in the simplest case. Including metric, B-field, and dilaton yields a spacetime effective action of the schematic form

\[
S\sim\int d^Dx\sqrt{-G}\,e^{-2\Phi}\left(R-\frac1{12}H^2+4(\nabla\Phi)^2+\cdots\right).
\]

This is an EFT/low-energy expansion, not a complete definition of string theory.

### Branes

A Dp-brane has a world-volume action beginning with

\[
S_{Dp}=-T_p\int d^{p+1}\xi\sqrt{-\det\gamma_{ab}},
\]

and gauge fields enter through the Dirac–Born–Infeld combination

\[
S_{DBI}=-T_p\int d^{p+1}\xi\sqrt{-\det(\gamma_{ab}+2\pi\alpha'F_{ab})}.
\]

For coincident branes, the light open strings produce non-Abelian gauge degrees of freedom; the low-energy limit gives Yang–Mills plus scalar fields and fermions, with supersymmetry depending on the setup.

### Compactification and T-duality

For a circle of radius R, KK momentum is \(n/R\) and winding contributes \(mR/\alpha'\). T-duality maps

\[
R\longleftrightarrow\frac{\alpha'}R,\qquad n\longleftrightarrow m.
\]

This is a perturbative, highly tested structural property of string spectra and world-sheet CFTs.

### Supersymmetry

For 4D N-extended SUSY, Bilal gives

\[
\{Q^I_\alpha,\bar Q_{J\dot\beta}\}=2\sigma^\mu_{\alpha\dot\beta}P_\mu\delta^I{}_J,
\]

and central-charge anticommutators \(\{Q^I_\alpha,Q^J_\beta\}=\epsilon_{\alpha\beta}Z^{IJ}\). Positivity gives BPS bounds; saturation produces shortened multiplets protected in important settings. Bilal also develops superfields, gauge theories, spontaneous breaking, and Seiberg–Witten duality.

### Calabi–Yau/flux compactification

A supersymmetric internal space admits a covariantly constant spinor, \(\nabla_I\epsilon=0\), leading to special holonomy such as SU(n) and Calabi–Yau n-folds. Douglas–McAllister give a warped KK ansatz schematically

\[
ds^2=w^{4/d}g_{\mu\nu}dx^\mu dx^\nu+G_{ij}dy^idy^j+A_{\mu i}dx^\mu dy^i.
\]

For type-IIB flux compactification, a central superpotential contribution is

\[
W_{flux}=\int_KG_3\wedge\Omega,\qquad G_3=F_3-\tau H_3,
\]

with nonperturbative Euclidean D3/gaugino-condensation terms added in stabilized models. The exact EFT depends on geometry, fluxes, localized sources, corrections, and regime of control.

### AdS/CFT

For D3-branes:

\[
R^4=4\pi g_sN\alpha'^2,\qquad g_{YM}^2=4\pi g_s,
\]

and the near-horizon geometry is \(AdS_5\times S^5\). A scalar bulk mass and CFT scaling dimension obey

\[
\Delta=\frac d2+\sqrt{\frac{d^2}{4}+m^2R^2},
\]

for the standard branch. The semiclassical generating-functional statement is

\[
Z_{gauge}[\phi_0]=Z_{string}[\phi_0]\simeq e^{-I_{SUGRA,on-shell}[\phi_0]}.
\]

### Cosmology

At minimum, know the FLRW metric and Friedmann equations, \(\ddot a>0\iff\rho+3p<0\), the slow-roll parameter \(\epsilon=-\dot H/H^2<1\), and why moduli are dangerous light scalars. In the review, gravitationally suppressed modulus decays scale as \(\Gamma_\phi\sim m_\phi^3/M_{Pl}^2\), which can cause late decays and conflict with BBN; this is a phenomenological constraint on scenarios, not a theorem that every compactification has the same modulus spectrum.

## Established, supported, conjectural, and open

| Tier | What belongs here | Appropriate wording |
|---|---|---|
| Established within the framework | Classical relativistic string actions; world-sheet quantization; critical dimensions; perturbative amplitudes/CFT methods; supergravity as low-energy limit; many exact dualities and brane solutions; KK reduction; compactification EFT techniques. | “Well-established calculational structures/consistency results.” |
| Strongly supported but not a general theorem | Gauge/gravity duality in controlled examples; D-brane gauge theories; BPS spectra and black-hole microstate counting in special systems; duality webs connecting theories. | “Conjecture with substantial nontrivial evidence in specified regimes.” |
| Open foundational questions | Complete nonperturbative definition of M-theory or generic quantum string theory; unique vacuum selection; fully controlled realistic de Sitter vacua; exact map for arbitrary nonconformal QFTs. | “Open problem; do not present as solved.” |
| Phenomenological proposals | Supersymmetry beyond the Standard Model; Calabi–Yau/flux model building for the Standard Model; inflation, reheating, dark matter, dark energy, string gases, pre-big-bang, swampland conjectures. | “Model-dependent proposal/conjecture; compare control and data.” |

Douglas–McAllister explicitly note that there is no complete nonperturbative mathematical definition of quantum string/M-theory. The cosmology review presents KKLT/LVS and many cosmological scenarios as constructions and research programs, with unresolved control and phenomenology questions. Bilal's notes state that there is no experimental evidence for supersymmetry. Aharony et al. emphasize the classical/semiclassical-gravity regime of the AdS/CFT review.

## Suggested exercises and milestones

1. Derive the Polyakov equations and stress tensor; impose conformal gauge and obtain Virasoro constraints.
2. Quantize the open string in light-cone gauge; derive the oscillator spectrum and identify the massless vector.
3. Compute the first closed-string massless states and identify graviton, B-field, and dilaton polarization sectors.
4. Work through a 2D CFT example: OPEs, Ward identities, central charge, and Virasoro modes.
5. Apply T-duality to a compact boson and show momentum/winding exchange.
6. Quantize open strings with NN/DD/ND boundary conditions; derive D-brane world-volume fields.
7. Derive the quadratic Yang–Mills limit of DBI and identify the scalar transverse coordinates.
8. Learn enough spinors to verify one SUSY algebra and a BPS inequality.
9. Perform a circle/toroidal KK reduction and count fields; then study harmonic forms on a simple Calabi–Yau example.
10. Derive the D3-brane near-horizon limit and one AdS/CFT two-point function from the scalar wave equation.
11. Compare a controlled supersymmetric AdS vacuum with a proposed de Sitter uplift; list every approximation and possible failure mode.
12. For a string-cosmology proposal, separate microscopic input, EFT assumptions, observables, and current constraints.

## Evidence ledger / source access

| ID | Source and URL | Read/access state | Supports |
|---|---|---|---|
| S1 | Tong, [arXiv:0908.0333](https://arxiv.org/abs/0908.0333), [PDF](https://arxiv.org/pdf/0908.0333) | Read landing page and PDF extraction | Core world-sheet sequence, equations, compactification/T-duality |
| S2 | Tong [course page](https://davidtong.org/teaching/string-theory) | Read | Chapter-level scope and direct chapter PDFs |
| S3 | MIT [8.251 notes](https://ocw.mit.edu/courses/8-251-string-theory-for-undergraduates-spring-2007/pages/lecture-notes) | Read | Accessible progression and session coverage |
| S4 | Maccaferri et al., [arXiv:2311.18111](https://arxiv.org/abs/2311.18111), [PDF](https://arxiv.org/pdf/2311.18111) | Read | Modern bosonic/superstring introduction |
| S5 | Polchinski [hep-th/9611050](https://arxiv.org/abs/hep-th/9611050), [PDF](https://arxiv.org/pdf/hep-th/9611050) | Read | D-branes and duality |
| S6 | Polchinski et al. [hep-th/9602052](https://arxiv.org/abs/hep-th/9602052), [PDF](https://arxiv.org/pdf/hep-th/9602052) | Landing page found/read | T-duality, branes, orientifolds |
| S7 | Schwarz [hep-th/9607201](https://arxiv.org/abs/hep-th/9607201), [PDF](https://arxiv.org/pdf/hep-th/9607201) | Read | Superstring/M-theory dualities |
| S8 | Bilal [hep-th/0101055](https://arxiv.org/abs/hep-th/0101055), [PDF](https://arxiv.org/pdf/hep-th/0101055) | Read | SUSY algebra, BPS, superfields, SW duality |
| S9 | Douglas–McAllister [arXiv:2310.20118](https://arxiv.org/abs/2310.20118), [PDF](https://arxiv.org/pdf/2310.20118) | Read | Compactification, CY, flux, moduli, caveats |
| S10 | Aharony et al. [hep-th/9905111](https://arxiv.org/abs/hep-th/9905111), [PDF](https://arxiv.org/pdf/hep-th/9905111) | Read | AdS/CFT dictionary and regime |
| S11 | MIT [8.821 notes](https://ocw.mit.edu/courses/8-821-string-theory-fall-2008/pages/lecture-notes) | Read | Graduate AdS/CFT sequence |
| S12 | Cicoli et al. [arXiv:2303.04819](https://arxiv.org/abs/2303.04819), [PDF](https://arxiv.org/pdf/2303.04819) | Read | Modern string cosmology review and caveats |
| S13 | Brandenberger [arXiv:1105.3247](https://arxiv.org/abs/1105.3247), [PDF](https://arxiv.org/pdf/1105.3247) | Read | String gas cosmology and problems |
| S14 | Ginsparg [hep-th/9108028](https://arxiv.org/abs/hep-th/9108028), [PDF](https://arxiv.org/pdf/hep-th/9108028) | Landing page/read | CFT supplement |
| S15 | Cornell manifolds [PDF](https://pi.math.cornell.edu/~sjamaar/manifolds/manifold.pdf) | Search result and metadata read | Entry-level manifold/forms prerequisites |
| S16 | MIT geometry [18.965](https://ocw.mit.edu/courses/18-965-geometry-of-manifolds-fall-2004/pages/lecture-notes) and [18.966](https://ocw.mit.edu/courses/18-966-geometry-of-manifolds-spring-2007/pages/lecture-notes) | Search result/pages read | Geometry, Lie groups, de Rham/Hodge |
| S17 | Cambridge Press [Becker–Becker–Schwarz](https://www.cambridge.org/core/books/string-theory-and-mtheory/0D112662D065F738422C8A6E507545AB) | Publisher metadata read | Reputable comprehensive textbook |
| S18 | Cambridge Press [Zwiebach](https://www.cambridge.org/core/books/first-course-in-string-theory/74E0A2533A3CA80D1EE266D2E27F74F2) | Publisher metadata read | Accessible textbook recommendation |

## Gaps and cautions

- The report does not reproduce entire course syllabi or every individual PDF; it links the official landing pages and the most useful direct PDFs.
- Some MIT OCW “PDF” links are resource pages that then expose the file; the course lecture-notes page is the reliable canonical entry point.
- Publisher books are recommended as reputable references but are not all open access. Avoid unofficial mirror links when a publisher or author/arXiv link exists.
- Search results included many low-authority mirrors and dynamically generated pages; they were not used as evidence.
- Equations were checked through extraction from the cited lecture-note/review PDFs, but convention differences (metric signature, normalization of \(g_s\), \(\alpha'\), and supergravity fields) are expected. Always follow the convention stated in the source when calculating.
