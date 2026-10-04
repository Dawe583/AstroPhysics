import SwiftUI
import WidgetKit

struct WidgetFormula: Identifiable {
    let id: Int
    let title: String
    let formula: String
    let note: String
    let status: String
}

enum WidgetCatalog {
    static let formulas: [WidgetFormula] = [
        .init(id: 0, title: "Schwarzschild radius", formula: "r_s = 2GM/c²", note: "Sun: 2953 m", status: "derived"),
        .init(id: 1, title: "Hawking temperature", formula: "T_H = ħc³/8πGMk_B", note: "Sun: 61 nK", status: "derived"),
        .init(id: 2, title: "Bekenstein–Hawking entropy", formula: "S = k_B c³A/4Għ", note: "Sun: 1.05×10⁷⁷", status: "derived"),
        .init(id: 3, title: "Critical dimension", formula: "D = 26 (bosonic)", note: "three independent routes", status: "derived"),
        .init(id: 4, title: "Superstring dimension", formula: "c = 3D/2 = 15 → D = 10", note: "NS sector", status: "derived"),
        .init(id: 5, title: "ζ-regularization", formula: "1+2+3+… = −1/12", note: "four regularizations agree", status: "derived"),
        .init(id: 6, title: "Veneziano amplitude", formula: "A = Γ(−α_s)Γ(−α_t)/Γ(1−α_s−α_t)", note: "simple Regge poles", status: "numeric"),
        .init(id: 7, title: "Eddington luminosity", formula: "L_Edd = 4πGMm_p c/σ_T", note: "1.26×10³¹ W per M☉", status: "derived"),
        .init(id: 8, title: "Accretion efficiency", formula: "η(a*) = 1 − E_ISCO", note: "5.7% → 42%", status: "derived"),
        .init(id: 9, title: "Chirp mass", formula: "M_c = (m₁m₂)^{3/5}/(m₁+m₂)^{1/5}", note: "GW150914: 28.1 M☉", status: "derived"),
        .init(id: 10, title: "ΛCDM age", formula: "t₀ = ∫dz/[(1+z)H(z)]", note: "13.80 Gyr", status: "numeric"),
        .init(id: 11, title: "Casimir pressure", formula: "P = π²ħc/240d⁴", note: "~1.3 atm at 10 nm", status: "derived"),
        .init(id: 12, title: "Bekenstein bound", formula: "I ≤ 2πRE/ħc ln2", note: "area, not volume", status: "derived"),
        .init(id: 13, title: "Warp bubble energy", formula: "E = −v²R²c⁴/36ΔG", note: "exotic matter required", status: "derived"),
        .init(id: 14, title: "Drake steady state", formula: "N = λL", note: "birth rate × lifetime", status: "derived"),
        .init(id: 15, title: "Transit depth", formula: "δ = (R_p/R_★)²", note: "TRAPPIST-1: 84 ppm", status: "derived"),
        .init(id: 16, title: "Relativistic rocket", formula: "m₀/m₁ = e^{(c/v_e)artanh β}", note: "photon √3 anchor", status: "derived"),
        .init(id: 17, title: "Hohmann LEO→GEO", formula: "Δv ≈ 3.90 km/s", note: "two-impulse transfer", status: "numeric"),
        .init(id: 18, title: "Neutron star limit", formula: "M_TOV ≈ 2.2 M☉", note: "collapse beyond", status: "quoted"),
        .init(id: 19, title: "Light deflection", formula: "α = 4GM/c²b", note: "1.75″ at the Sun", status: "derived"),
        .init(id: 20, title: "Twin paradox", formula: "γ = 5/4 at β = 3/5", note: "exact rationals", status: "derived"),
        .init(id: 21, title: "Gödel CTC threshold", formula: "u > ln(1+√2)", note: "0.8814", status: "derived"),
        .init(id: 22, title: "Anomaly-free groups", formula: "dim SO(32) = dim E₈×E₈ = 496", note: "Green–Schwarz", status: "derived"),
        .init(id: 23, title: "Hagedorn growth", formula: "p₂₄(N) ~ e^{4π√N}", note: "exponential degeneracy", status: "derived"),
        .init(id: 24, title: "Kac determinant", formula: "det M₂ = 32(h−h₁₁)(h−h₁₂)(h−h₂₁)", note: "level-2 nulls", status: "derived"),
        .init(id: 25, title: "Virasoro algebra", formula: "[L_m,L_n] = (m−n)L_{m+n} + c/12(m³−m)δ", note: "c = D exactly", status: "derived"),
        .init(id: 26, title: "Ghost balance", formula: "c_matter + c_bc + c_βγ = 0", note: "−26 + 11 = −15", status: "derived"),
        .init(id: 27, title: "Hubble law", formula: "v = H₀ d", note: "67.36 km/s/Mpc", status: "derived"),
        .init(id: 28, title: "Pogson ratio", formula: "5 mag = 100× flux", note: "f/f₀ = 10^{−0.4m}", status: "derived"),
        .init(id: 29, title: "Vis-viva", formula: "v² = μ(2/r − 1/a)", note: "ISS 7.67 km/s", status: "derived")
    ]

    static func formulaOfTheDay(on date: Date) -> WidgetFormula {
        let day = Calendar.current.ordinality(of: .day, in: .year, for: date) ?? 0
        return formulas[day % formulas.count]
    }
}
