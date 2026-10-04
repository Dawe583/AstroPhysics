import SwiftUI

struct HyperdriveView: View {
    @State private var chartV: Double = 0.5

    private let kgPerMeter: Double = Phys.c * Phys.c / Phys.G
    private let massSun: Double = Phys.Astro.massSun
    private let massUniverse: Double = 1.5e53
    private let ly = Phys.ly

    private var defaultEnergyMeters: Double {
        StringTheoryMath.warpEnergy(R: 100, vOverC: 1, deltaThickness: 10)
    }
    private var defaultMassKg: Double { defaultEnergyMeters * kgPerMeter }
    private var fordRomanDelta: Double { StringTheoryMath.fordRomanMaxDelta(R: 100) }

    private var ctcForms: Bool {
        StringTheoryMath.formsCTC(distanceMeters: ly, ftlSpeedOverC: 2.0, observerBeta: 0.9)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.l) {
                verdictCard
                alcubierreCard
                budgetCard
                wormholeCard
                causalityCard
                energyChartCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.top, LabSpacing.s)
            .padding(.bottom, LabSpacing.xl)
        }
        .navigationTitle("Hyperdrive")
    }

    private var verdictCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                VerdictChip(verdict: .hot("Verdict first: no wall thickness satisfies both constraints"))
                Text("A warp drive and a traversable wormhole both mathematically exist as solutions of the Einstein equations. Both require negative energy density — not as an extra assumption, but as a necessary consequence of the geometry itself. The Ford–Roman quantum inequality caps the wall near the Planck length, which pushes the required mass past 10⁶² kg; and setting energetics aside entirely, superluminal motion alone already implies travel into the past.")
                    .font(LabFont.prose(15))
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var alcubierreCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "The warp bubble", eyebrow: "1 · Alcubierre metric")
                LaTeXView(tex: #"ds^2 = -dt^2 + \left( dx - v_s\, f(r_s)\, dt \right)^2 + dy^2 + dz^2"#)
                Text("Inside the bubble the metric is flat — no g-forces, no time dilation. All of the work is done by the wall. The Hamiltonian constraint of the ADM formalism (spatial slices exactly flat, ³R = 0) fixes the energy density there:")
                    .font(LabFont.prose(14))
                    .foregroundStyle(.secondary)
                LaTeXView(tex: #"\rho_E = -\frac{v_s^2}{32\pi} \; \frac{y^2+z^2}{r_s^2} \; f'(r_s)^2 \;\; \le \;\; 0"#, fontSize: 15)
                Text("Negative everywhere the wall does anything, for every choice of shape function f. It violates the null, weak, and averaged energy conditions at once.")
                    .font(LabFont.prose(14))
                    .foregroundStyle(.secondary)
                SceneHero(sceneID: "warp-bubble", params: ["R": 3, "delta": 0.9, "v": 1], height: 260)
            }
        }
    }

    private var budgetCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "The energy budget", eyebrow: "2 · where it breaks")
                LaTeXView(tex: #"E = -\frac{v_s^2 R^2}{36\, \Delta} \quad\longrightarrow\quad m = \frac{c^2}{G}\,E \;\;\text{[kg]}"#, fontSize: 16)
                Text("Default configuration R = 100 m, v = c, Δ = 10 m:")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 140), spacing: LabSpacing.s)], spacing: LabSpacing.s) {
                    StatTile(label: "Required mass", value: LabFmt.sci(defaultMassKg) + " kg", note: "negative-energy bill", tone: .hot)
                    StatTile(label: "In solar masses", value: LabFmt.sci(abs(defaultMassKg) / massSun) + " M☉", note: "grows as 1/Δ", tone: .hot)
                    StatTile(label: "Ford–Roman cap Δmax", value: LabFmt.sci(fordRomanDelta) + " m", note: "≈ ℓ_P for any R", tone: .warn)
                    StatTile(label: "Wall vs cap", value: String(format: "%.0f× over", 10 / fordRomanDelta), note: "Δ = 10 m ≫ Δmax", tone: .warn)
                }
                VerdictChip(verdict: .hot("Quantum inequality violated by \(Int(log10(10 / fordRomanDelta))) orders of magnitude"))
                Text("Lower the energy by thickening the wall and you violate the inequality; satisfy the inequality and the thin wall drives the mass past 10⁶² kg. A logical pincer, not an engineering obstacle.")
                    .font(LabFont.prose(14))
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var wormholeCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "The wormhole", eyebrow: "3 · Morris–Thorne")
                LaTeXView(tex: #"ds^2 = -e^{2\Phi(r)} dt^2 + \frac{dr^2}{1 - b(r)/r} + r^2 d\Omega^2"#, fontSize: 16)
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 140), spacing: LabSpacing.s)], spacing: LabSpacing.s) {
                    StatTile(label: "Throat radius", value: "r₀", note: "no horizon, mild tides")
                    StatTile(label: "Flare-out", value: "b′(r₀) < 1", note: "passable neck condition")
                    StatTile(label: "At the throat", value: "ρ + p_r < 0", note: "NEC violated necessarily", tone: .hot)
                }
                LaTeXView(tex: #"\rho + p_r \Big|_{r_0} = \frac{b'(r_0) - 1}{8\pi r_0^2} \;<\; 0"#, fontSize: 15)
                Text("Straight out of the Einstein tensor of the metric: there is no traversable geometry of this type that avoids exotic matter.")
                    .font(LabFont.prose(14))
                    .foregroundStyle(.secondary)
                SceneHero(sceneID: "wormhole", params: ["throatR": 1.1, "shapeExp": 1], height: 260)
            }
        }
    }

    private var causalityCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "The hardest objection", eyebrow: "4 · causality")
                LaTeXView(tex: #"t' = \gamma\,(t - \beta x) \;<\; 0 \quad \text{for} \quad \beta > \frac{T}{X}"#, fontSize: 16)
                Text("A single superluminal hop viewed from a boosted frame lands in its own past; chain two hops with an ordinary subluminal return leg and the loop closes. Checked live: one 2c hop across 1 light-year, observer β = 0.9 →")
                    .font(LabFont.prose(14))
                    .foregroundStyle(.secondary)
                if ctcForms {
                    VerdictChip(verdict: .hot("formsCTC() = true — closed timelike curve"))
                } else {
                    VerdictChip(verdict: .ok("causal order preserved"))
                }
            }
        }
    }

    private var energyChartCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "|E| versus bubble radius", eyebrow: "5 · scaling")
                ControlsPanel {
                    LabSlider(
                        label: "velocity v/c (chart curves)",
                        value: $chartV,
                        range: 0.5...2,
                        step: nil,
                        display: LabFmt.trimmed(chartV) + " c"
                    )
                }
                LineChartView(
                    series: warpSeries(),
                    logY: true,
                    xLabel: "R [m]",
                    yLabel: "|m| [kg]",
                    height: 190
                )
                Text("Slope +2 on log-log axes: |E| ∝ v²R²/Δ. Fixed Δ = 10 m; highlighted curve is the current velocity.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private func warpSeries() -> [ChartSeries] {
        let velocities: [Double] = [0.5, 1.0, 1.5, 2.0]
        return velocities.map { v in
            let pts: [(x: Double, y: Double)] = stride(from: 5.0, through: 500.0, by: 5.0).map { r in
                (x: r, y: abs(StringTheoryMath.warpEnergy(R: r, vOverC: v, deltaThickness: 10)) * kgPerMeter)
            }
            return ChartSeries(
                name: "\(LabFmt.trimmed(v))c",
                color: abs(v - chartV) < 0.01 ? LabPalette.hot(ThemeStore.shared.effectiveDark) : LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(v == 1.0 ? 1 : 0.45),
                points: pts,
                width: abs(v - chartV) < 0.01 ? 3 : 1.6
            )
        }
    }
}
