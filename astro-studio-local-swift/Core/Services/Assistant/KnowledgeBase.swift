import Foundation

struct KnowledgeEntry: Identifiable {
    let id: String
    let title: String
    let keywords: [String]
    let summary: String
    let equation: String?
}

enum KnowledgeBase {
    static let entries: [KnowledgeEntry] = [
        KnowledgeEntry(id: "d26", title: "Why D = 26", keywords: ["critical dimension", "26", "bosonic string", "virasoro"], summary: "The bosonic string only loses its negative-norm (ghost) states in D = 26 spacetime dimensions. Three independent routes agree: the no-ghost theorem (c = 26 from matter + ghost balance), Vermaseren-style module computation on level 2, and the light-cone counting 1 − (D−2)/24 = 0. All give c = 26, hence D = 26.", equation: "D - 2 = 24 \\quad\\Rightarrow\\quad c = D = 26"),
        KnowledgeEntry(id: "d10", title: "Why D = 10 for superstrings", keywords: ["superstring", "10", "fermions", "ramond"], summary: "Adding worldsheet fermions doubles the transverse oscillators. The super-Virasoro algebra closes with a = 1/2 and c = 15, giving D = 10 via c = 3D/2. Both NS and R sectors are consistent only in ten dimensions.", equation: "a = \\tfrac{1}{2},\\; c = \\tfrac{3D}{2} = 15 \\;\\Rightarrow\\; D = 10"),
        KnowledgeEntry(id: "zeta", title: "ζ-regularization and −1/12", keywords: ["zeta", "-1/12", "regularization", "1+2+3"], summary: "The formal sum 1+2+3+… is assigned −1/12 by analytic continuation of ζ(s). Physically it appears because normal ordering of string oscillators shifts the intercept; four independent regularizations (Abel, cutoff, eta function, physical cutoff) agree.", equation: "\\zeta(-1) = -\\tfrac{1}{12}"),
        KnowledgeEntry(id: "veneziano", title: "Veneziano amplitude", keywords: ["veneziano", "amplitude", "beta function", "scattering", "regge"], summary: "The 1968 open-string amplitude A(s,t) = Γ(−α(s))Γ(−α(t))/Γ(1−α(s)−α(t)) has simple poles exactly on Regge trajectories and satisfies crossing s↔t — the seed of string theory.", equation: "A(s,t) = B(-\\alpha(s), -\\alpha(t))"),
        KnowledgeEntry(id: "hawking", title: "Hawking temperature", keywords: ["hawking", "black hole", "temperature", "evaporation"], summary: "A black hole radiates with T_H = ħc³/(8πGMk_B). For one solar mass this is 61 nK — colder than the CMB, so astrophysical holes absorb rather than evaporate until the universe cools enormously.", equation: "T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}"),
        KnowledgeEntry(id: "entropy", title: "Bekenstein–Hawking entropy", keywords: ["entropy", "area", "bekenstein", "quarter"], summary: "Black-hole entropy is a quarter of horizon area in Planck units: S/k_B = πc³r_s²/Għ. A solar-mass hole stores ~1.05×10⁷⁷ bits of area degrees of freedom.", equation: "S = \\frac{k_B c^3 A}{4G\\hbar}"),
        KnowledgeEntry(id: "eddington", title: "Eddington luminosity", keywords: ["eddington", "luminosity", "quasar", "accretion"], summary: "Radiation pressure balances gravity at L_Edd = 4πGMm_p c/σ_T ≈ 1.26×10³¹ W per solar mass. Quasars shining above it must exceed Eddington transiently or be beamed toward us.", equation: "L_{Edd} = \\frac{4\\pi G M m_p c}{\\sigma_T}"),
        KnowledgeEntry(id: "bpt", title: "Accretion efficiency (Bardeen–Press–Teukolsky)", keywords: ["efficiency", "accretion", "spin", "kerr", "thorne"], summary: "Energy released per unit accreted mass rises from 5.7 % (non-spinning) to ~32 % at Thorne's spin cap a* = 0.998, and 42 % in the extremal Kerr limit.", equation: "\\eta(a_*) = 1 - E_{ISCO}(a_*)"),
        KnowledgeEntry(id: "chirp", title: "Chirp mass and gravitational waves", keywords: ["chirp", "gravitational wave", "inspiral", "gw150914"], summary: "GW inspirals are governed by the chirp mass M_c = (m₁m₂)^{3/5}/(m₁+m₂)^{1/5}. GW150914's strain reached ~10⁻²¹ at LIGO, matching GR to within 0.008 % via Hulse–Taylor orbital decay.", equation: "\\mathcal{M} = \\frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}"),
        KnowledgeEntry(id: "lcdm", title: "Age of the ΛCDM universe", keywords: ["age", "cosmology", "lcdm", "planck", "13.8"], summary: "Integrating 1/H(z) over redshift with Planck parameters gives t₀ = 13.80 Gyr. Matter-dominated estimates give 9.3 Gyr; dark energy pushes the age up by ~48 %.", equation: "t_0 = \\int_0^\\infty \\frac{dz}{(1+z)H(z)}"),
        KnowledgeEntry(id: "twins", title: "Twin paradox exact bookkeeping", keywords: ["twin paradox", "time dilation", "relativity"], summary: "At β = 3/5 the Lorentz factor is exactly γ = 5/4: a traveler going out-and-back 4 ly ages 6 years ship-time while Earth logs 7.5. The asymmetry is real — the traveler accelerates.", equation: "\\gamma = \\frac{1}{\\sqrt{1-\\beta^2}}"),
        KnowledgeEntry(id: "casimir", title: "Casimir force", keywords: ["casimir", "vacuum", "plates", "pressure"], summary: "Two neutral conducting plates attract with pressure P = π²ħc/(240 d⁴) — vacuum modes excluded between plates outnumber those outside. At d = 10 nm the pressure reaches ~100 atm.", equation: "P = \\frac{\\pi^2 \\hbar c}{240\\, d^4}"),
        KnowledgeEntry(id: "bekenstein-bound", title: "Bekenstein bound and holography", keywords: ["holography", "bound", "bits", "ads/cft"], summary: "Maximum information in a region scales with area, not volume: I ≤ 2πRE/ħc ln2. This hints that gravity is holographic — made precise by AdS/CFT.", equation: "I \\le \\frac{2\\pi R E}{\\hbar c \\ln 2}"),
        KnowledgeEntry(id: "alcubierre", title: "Alcubierre warp metric", keywords: ["warp", "alcubierre", "hyperdrive", "exotic matter"], summary: "A warp bubble contracts space ahead and expands it behind. Its energy budget E = −v²R²/(36Δ)·c⁴/G is negative — exotic matter — violating the quantum inequalities (Ford–Roman) by many orders of magnitude.", equation: "ds^2 = -dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2"),
        KnowledgeEntry(id: "drake", title: "Drake equation as steady state", keywords: ["drake", "fermi", "civilizations", "seti"], summary: "Solving dN/dt = λ − N/L gives N = λL: birth rate times lifetime. The huge uncertainty is dominated by L alone — spanning 9.7 orders of magnitude.", equation: "N = \\lambda L"),
        KnowledgeEntry(id: "transit", title: "Transit photometry", keywords: ["transit", "exoplanet", "depth", "trappist"], summary: "Transit depth δ = (R_p/R_★)². TRAPPIST-1's planets dim their star by just 84 ppm — detectable because the M-dwarf is tiny. Geometric probability ≈ R_★/a.", equation: "\\delta = \\left(\\frac{R_p}{R_*}\\right)^2"),
        KnowledgeEntry(id: "hohmann", title: "Hohmann transfer", keywords: ["hohmann", "orbit", "delta v", "transfer"], summary: "Cheapest two-impulse transfer between circular coplanar orbits: burn once to enter an ellipse tangent to both, burn again to circularize. LEO→GEO costs 3.90 km/s total.", equation: "\\Delta v_{tot} = |v_p - v_1| + |v_2 - v_a|"),
        KnowledgeEntry(id: "tov", title: "Neutron star limit (TOV)", keywords: ["neutron star", "tov", "chandrasekhar", "collapse"], summary: "Above ~2.2 solar masses neutron degeneracy cannot hold the star against collapse — it becomes a black hole. Observed maximum NS masses (~2.35 M☉) sit right at modern TOV limits.", equation: "M_{TOV} \\approx 2.2\\,M_\\odot"),
        KnowledgeEntry(id: "rocket", title: "Relativistic rocket equation", keywords: ["rocket", "interstellar", "mass ratio", "photon"], summary: "With relativistic exhaust, mass ratio grows as exp((c/v_e)artanh β) — reaching 0.5c with photon drive needs √3 ≈ 1.73 tons per ton delivered. Newtonian math underestimates badly near light speed.", equation: "\\frac{m_0}{m_1} = e^{\\frac{c}{v_e}\\operatorname{artanh}\\beta}"),
        KnowledgeEntry(id: "godel-kerr", title: "Closed timelike curves", keywords: ["time travel", "ctc", "kerr", "godel", "wormhole"], summary: "Kerr spacetime admits CTCs strictly inside the inner horizon r < r₋ (unstable); Gödel's rotating universe needs u > ln(1+√2). Hawking's chronology protection conjecture says quantum effects destroy such loops before they form.", equation: "u > \\ln(1+\\sqrt{2})")
    ]

    static func answer(question: String) -> [KnowledgeEntry] {
        let q = question.lowercased()
        let tokens = q.split { !$0.isLetter && !$0.isNumber }.map(String.init)
        var scored: [(KnowledgeEntry, Int)] = entries.map { entry in
            var score = 0
            for kw in entry.keywords where q.contains(kw.lowercased()) { score += 3 }
            for tok in tokens {
                if entry.title.lowercased().contains(tok) { score += 2 }
                if entry.summary.lowercased().contains(tok) { score += 1 }
            }
            return (entry, score)
        }
        scored.sort { $0.1 > $1.1 }
        return scored.filter { $0.1 >= 2 }.prefix(3).map(\.0)
    }
}
