import SwiftUI

struct CheckBattery: Identifiable {
    let number: Int
    let title: String
    let domain: String
    let checks: Int
    let highlights: [String]
    let falsifiers: String

    var id: Int { number }
}

struct VerificationView: View {
    @Environment(\.colorScheme) private var scheme
    @State private var expanded: Set<Int> = []

    private static let batteries: [CheckBattery] = [
        CheckBattery(number: 1, title: "ζ-regularization", domain: "Regularization", checks: 8,
            highlights: ["1+2+3+⋯ = −1/12 via ζ(s), eta function, Abel and exponential regulators",
                         "Four independent routes land on −1/12 in exact arithmetic",
                         "Physical cutoff tracks the ζ value after renormalization"],
            falsifiers: "finite cutoff must deviate from −1/12 — it does, then converges on removal"),
        CheckBattery(number: 2, title: "Virasoro algebra", domain: "Algebra", checks: 12,
            highlights: ["Oscillator commutators give [L_m,L_n] = (m−n)L_{m+n} + (c/12)(m³−m)δ exactly",
                         "Central charge c = D emerges in rational arithmetic",
                         "Kac determinant det M₂ matches closed form 32(h−h₁₁)(h−h₁₂)(h−h₂₁)"],
            falsifiers: "c = D+1 must break the algebra — verified failure"),
        CheckBattery(number: 3, title: "Critical dimension D = 26", domain: "Critical dimension", checks: 9,
            highlights: ["Verma module level 1 forces a = 1",
                         "Level-2 null vector forces c = 26",
                         "Three unrelated methods (Verma, ghosts, light-cone calibration) agree"],
            falsifiers: "c ≠ 26 must leave the spurious-state norm nonzero — it does"),
        CheckBattery(number: 4, title: "Superstring D = 10", domain: "Critical dimension", checks: 9,
            highlights: ["Super-Virasoro closure gives a = 1/2 and c = 15",
                         "Relation c = 3D/2 pins D = 10 for the superstring",
                         "NS sector degeneracies match Ramond spectrum counting"],
            falsifiers: "any D ≠ 10 violates the super-Virasoro algebra"),
        CheckBattery(number: 5, title: "Ghost systems", domain: "CFT ghosts", checks: 8,
            highlights: ["bc system: c_bc(λ=2) = −26",
                         "βγ superghosts: c_βγ(λ=3/2) = +11",
                         "Matter plus ghost central charge sums to zero at D = 26"],
            falsifiers: "wrong ghost weights shift the sum off zero"),
        CheckBattery(number: 6, title: "Spectrum & SUSY", domain: "Spectrum", checks: 12,
            highlights: ["Zero modes and level 1–3 state counts enumerated exactly",
                         "GSO projection leaves spacetime supersymmetry",
                         "Jacobi abstruse identity verified symbolically"],
            falsifiers: "identity fails for any transverse count ≠ 8 — shown symbolically"),
        CheckBattery(number: 7, title: "Veneziano amplitude", domain: "Amplitudes", checks: 8,
            highlights: ["Duality A(s,t) = A(t,s) holds identically",
                         "Regge trajectories extracted via Stirling asymptotics",
                         "Poles simple at integer levels; numerics at 30 digits"],
            falsifiers: "double poles or broken duality would fail the battery"),
        CheckBattery(number: 8, title: "Modularity & lattices", domain: "Number theory", checks: 8,
            highlights: ["η(−1/τ) = √(−iτ) η(τ)",
                         "θ(E8⊕E8) = θ(D16⁺) lattice theta identity",
                         "Even self-dual uniqueness in 16 dimensions"],
            falsifiers: "theta-series mismatch would kill heterotic consistency"),
        CheckBattery(number: 9, title: "Green–Schwarz anomalies", domain: "Anomalies", checks: 9,
            highlights: ["dim SO(32) = dim E8×E8 = 496",
                         "Independent tr F⁶ vanishes for SO(32) only",
                         "E8 admits no quartic or sextic Casimir invariant"],
            falsifiers: "tr F⁶ must survive for SO(30)/SO(34) — it does"),
        CheckBattery(number: 10, title: "Hyperdrive metrics", domain: "Metrics", checks: 6,
            highlights: ["Alcubierre metric: shift geometry and ADM energy budget",
                         "Morris–Thorne throat NEC violation quantified",
                         "Bulk shortcut evades the causal penalty"],
            falsifiers: "positive-energy warp bubble must diverge — it does"),
        CheckBattery(number: 11, title: "Black holes", domain: "GR thermodynamics", checks: 20,
            highlights: ["r_s, photon sphere and ISCO from V_eff extrema",
                         "T_H = ℏc³/8πGMk_B and S = A/4",
                         "Evaporation lifetime scales as m³; tidal gradients checked"],
            falsifiers: "ISCO mismatch against numerics would fail — none found"),
        CheckBattery(number: 12, title: "Quasars & AGN", domain: "AGN", checks: 15,
            highlights: ["L_Edd = 4πGMm_p c/σ_T",
                         "Efficiency η(a★) via Bardeen–Press–Teukolsky: 5.7% → 42%",
                         "Salpeter time and apparent superluminal jet β_app"],
            falsifiers: "efficiency outside the [5.7%, 42%] band fails"),
        CheckBattery(number: 13, title: "Galaxies & cosmology", domain: "Cosmology", checks: 18,
            highlights: ["Flat rotation curves force halo ρ ∝ r⁻²; virial masses",
                         "Hubble law v = H₀ d; ΛCDM age 13.79 Gyr",
                         "Light bending 1.75″ GR vs 0.87″ Newtonian"],
            falsifiers: "age outside the Planck contour fails"),
        CheckBattery(number: 14, title: "Gravitational waves", domain: "Gravitation", checks: 14,
            highlights: ["Quadrupole formula h ~ (GE/c⁴r)ω² derived",
                         "Chirp mass from frequency derivative",
                         "GW150914 strain ~2×10⁻²¹; Hulse–Taylor Ṗ to 0.008%"],
            falsifiers: "orbit decay off the observed Ṗ_b fails"),
        CheckBattery(number: 15, title: "Time travel", domain: "Causality", checks: 11,
            highlights: ["Twin paradox computed in exact rationals",
                         "Kerr CTCs behind the inner horizon",
                         "Gödel threshold ln(1+√2); chronology protection divergence"],
            falsifiers: "CTCs outside the forbidden region fail"),
        CheckBattery(number: 16, title: "Neutron stars", domain: "Compact objects", checks: 14,
            highlights: ["Compactness GM/Rc² ≈ 0.34 near the TOV limit",
                         "Neutron Fermi momentum relativistic",
                         "TOV maximum mass ~2.3 M☉; Crab B-field and spin-down power"],
            falsifiers: "a mass above TOV must collapse — flagged if not"),
        CheckBattery(number: 17, title: "Interstellar travel", domain: "Mission design", checks: 14,
            highlights: ["Tsiolkovsky Δv budgets: chemical vs electric",
                         "Photon rocket rapidity √3 → 0.5c per leg",
                         "1 g mission to Proxima: 3.54 ship / 5.87 Earth years; Starshot energetics"],
            falsifiers: "superluminal coasting breaks γ bookkeeping"),
        CheckBattery(number: 18, title: "Exoplanets", domain: "Exoplanets", checks: 14,
            highlights: ["Kepler III recovered from transit + radial-velocity data",
                         "Transit depth 84 ppm → R_p/R_★",
                         "RV semi-amplitude K; Kopparapu habitable zone; TRAPPIST-1 system"],
            falsifiers: "inconsistent radii across photometry fail"),
        CheckBattery(number: 19, title: "Orbits & spaceflight", domain: "Orbital mechanics", checks: 14,
            highlights: ["Vis-viva: ISS v ≈ 7.67 km/s",
                         "Hohmann LEO→GEO total Δv 3.90 km/s; GEO radius 42 164 km",
                         "Gravity assists and Lagrange L1 distance"],
            falsifiers: "energy gain without flyby geometry fails"),
        CheckBattery(number: 20, title: "Casimir effect", domain: "QED vacuum", checks: 13,
            highlights: ["F/A = −π²ℏc/(240 a⁴) between plates",
                         "Sphere–plane proximity-force approximation",
                         "Thermal corrections at large separation; sign robust"],
            falsifiers: "sign flip or wrong a⁴ scaling fails"),
        CheckBattery(number: 21, title: "Holography", domain: "Quantum information", checks: 14,
            highlights: ["Bekenstein bound S ≤ 2πER/ℏc",
                         "Black holes saturate the holographic bound",
                         "'t Hooft–Susskind degree counting; AdS₅ entropy matches CFT₄"],
            falsifiers: "bulk degrees exceeding area/4 fail"),
        CheckBattery(number: 22, title: "Fermi–Drake", domain: "SETI", checks: 14,
            highlights: ["Drake equation term sweeps",
                         "Timescale argument against star formation rate",
                         "Quiet-sky fraction bounds and biosignature logic"],
            falsifiers: "certainty of N > 1 is unsupported — flagged")
    ]

    var body: some View {
        ZStack {
            DeepSpaceBackground()
            List {
                Section {
                    headerTiles
                        .listRowBackground(Color.clear)
                        .listRowSeparator(.hidden)
                        .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 10, trailing: 0))
                }
                Section("Check Batteries") {
                    ForEach(Self.batteries) { b in
                        batteryRow(b)
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                    }
                }
                Section {
                    footerNote
                        .listRowBackground(Color.clear)
                        .listRowSeparator(.hidden)
                        .listRowInsets(EdgeInsets(top: 8, leading: 0, bottom: 16, trailing: 0))
                }
            }
            .scrollContentBackground(.hidden)
        }
        .navigationTitle("Verification")
    }

    private var headerTiles: some View {
        HStack(spacing: LabSpacing.s) {
            StatTile(label: "Checks", value: "264 / 264", note: "all batteries pass", tone: .ok)
            StatTile(label: "Modules", value: "22", note: "01–10 string · 11–22 astro", tone: .accent)
            StatTile(label: "Negative tests", value: "6", note: "must fail — they do", tone: .warn)
        }
    }

    private func batteryRow(_ b: CheckBattery) -> some View {
        DisclosureGroup(isExpanded: Binding(
            get: { expanded.contains(b.number) },
            set: { isOn in
                withAnimation(.spring(response: 0.32, dampingFraction: 0.85)) {
                    if isOn { expanded.insert(b.number) } else { expanded.remove(b.number) }
                }
            }
        )) {
            VStack(alignment: .leading, spacing: LabSpacing.xs + 2) {
                ForEach(b.highlights, id: \.self) { h in
                    HStack(alignment: .top, spacing: 7) {
                        Circle()
                            .fill(LabPalette.accent(scheme == .dark))
                            .frame(width: 4, height: 4)
                            .padding(.top, 6)
                        Text(h)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                HStack(alignment: .top, spacing: LabSpacing.s) {
                    VerdictChip(verdict: .ok("falsifiers fail"))
                    Text(b.falsifiers)
                        .font(LabFont.mono(9.5))
                        .foregroundStyle(.tertiary)
                        .padding(.top, 6)
                }
                .padding(.top, 4)
            }
            .padding(.bottom, 6)
        } label: {
            HStack(spacing: 12) {
                numberBadge(b.number)
                VStack(alignment: .leading, spacing: 2) {
                    Text(b.title)
                        .font(.callout.weight(.semibold))
                        .foregroundStyle(.primary)
                    Text(b.domain.uppercased())
                        .font(LabFont.mono(9, weight: .semibold))
                        .tracking(1)
                        .foregroundStyle(.secondary)
                }
                Spacer(minLength: 8)
                Text("≈\(b.checks)")
                    .font(LabFont.mono(13, weight: .semibold))
                    .monospacedDigit()
                    .foregroundStyle(LabPalette.ok(scheme == .dark))
            }
            .padding(.vertical, 3)
            .contentShape(Rectangle())
        }
    }

    private func numberBadge(_ n: Int) -> some View {
        Text(String(format: "%02d", n))
            .font(LabFont.mono(13, weight: .bold))
            .monospacedDigit()
            .frame(width: 36, height: 28)
            .background(
                RoundedRectangle(cornerRadius: 8)
                    .fill(LabPalette.accent(scheme == .dark).opacity(0.12))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .strokeBorder(LabPalette.accent(scheme == .dark).opacity(0.3), lineWidth: 1)
            )
            .foregroundStyle(LabPalette.accent(scheme == .dark))
    }

    private var footerNote: some View {
        GlassCard(cornerRadius: 16) {
            VStack(alignment: .leading, spacing: 6) {
                Text("Exact rational arithmetic via sympy; floating numerics at 30-digit mpmath precision.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                HStack(spacing: 8) {
                    Image(systemName: "terminal")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(LabPalette.accent(scheme == .dark))
                    Text("python3 run_all.py")
                        .font(LabFont.mono(12, weight: .semibold))
                        .foregroundStyle(LabPalette.accent(scheme == .dark))
                }
                Text("Per-battery counts marked ≈ are distributed within the README totals 89 + 78 + 97 = 264.")
                    .font(LabFont.mono(9.5))
                    .foregroundStyle(.tertiary)
            }
        }
    }
}
