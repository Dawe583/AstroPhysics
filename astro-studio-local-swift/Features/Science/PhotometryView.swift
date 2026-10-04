import SwiftUI

struct PhotometryView: View {
    @State private var apparentMag: Double = 10
    @State private var absoluteMag: Double = 4.83

    private typealias ParamSlider = AstroCharts.ParamSlider
    private typealias Panel = AstroCharts.ControlsPanel

    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }

    private var modulus: Double { ScienceMath.distanceModulus(apparentMag: apparentMag, absoluteMag: absoluteMag) }
    private var distPc: Double { ScienceMath.distanceFromModulus(modulus) }
    private var distLy: Double { ScienceMath.parsecToLightYears(distPc) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Photometry Bench", eyebrow: "Distance moduli · Pogson's magnitude law")
                heroTiles
                modulusCard
                fluxTableCard
                pogsonCard
                footnoteCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Photometry")
    }

    private var heroTiles: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: LabSpacing.s) {
            StatTile(label: "Pogson ratio", value: "Δm 5 ⇔ ×100", note: "each mag is a 2.512× flux step", tone: .accent)
            StatTile(label: "Sun absolute M_V", value: "+4.83", note: "as seen from 10 pc", tone: .hot)
            StatTile(label: "Andromeda μ", value: "24.4", note: "⇒ ~780 kpc away", tone: .ok)
        }
    }

    private var modulusCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                cardHeader(icon: "ruler", title: "Distance Modulus", subtitle: "μ = m − M · d(pc) = 10^(μ/5 + 1)")
                Panel {
                    VStack(spacing: 12) {
                        ParamSlider(label: "Apparent m", value: $apparentMag, range: 0...25, step: 0.1, format: { numf($0, 1) })
                        ParamSlider(label: "Absolute M", value: $absoluteMag, range: -10...15, step: 0.05, format: { numf($0, 2) })
                    }
                }
                VStack(alignment: .leading, spacing: 0) {
                    ReadoutRow(name: "Modulus μ", value: numf(modulus, 2) + " mag", detail: "m − M")
                    ReadoutRow(name: "Distance", value: sci(distPc) + " pc", detail: numf(distPc / 1000, 2) + " kpc · " + sci(distLy) + " ly")
                    ReadoutRow(name: "Flux ratio vs 10 pc star of M", value: "×" + sci(pow(10, -0.4 * modulus)), detail: "inverse-square dilution factor")
                }
            }
        }
    }

    private let tableMags: [Double] = [0, 1, 2, 3, 4, 5, 10, 20]

    private var fluxTableCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                cardHeader(icon: "tablecells", title: "Magnitude → Flux", subtitle: "f / f₀ = 10^(−0.4 m) · V₀ normalised to 1")
                HStack {
                    Text("m").font(LabFont.mono(10.5, weight: .semibold)).tracking(1).foregroundStyle(.tertiary)
                    Spacer()
                    Text("f/f₀").font(LabFont.mono(10.5, weight: .semibold)).tracking(1).foregroundStyle(.tertiary)
                }
                ForEach(tableMags, id: \.self) { m in
                    HStack(alignment: .firstTextBaseline) {
                        Text("m = " + numf(m, 0))
                            .font(LabFont.mono(13))
                        if m == 5 {
                            Text("100× dimmer")
                                .font(LabFont.mono(9.5, weight: .semibold))
                                .padding(.horizontal, 6).padding(.vertical, 2)
                                .background(Capsule().fill(accent.opacity(0.14)))
                                .foregroundStyle(accent)
                        }
                        Spacer()
                        Text(sci(ScienceMath.fluxFromMagnitude(mag: m)))
                            .font(LabFont.mono(13, weight: .semibold))
                            .monospacedDigit()
                            .foregroundStyle(m == 0 ? accent : .primary)
                    }
                    .padding(.vertical, 4)
                    .overlay(alignment: .bottom) {
                        Rectangle().fill(Color.primary.opacity(0.06)).frame(height: 1)
                    }
                }
            }
        }
    }

    private var pogsonPoints: [(x: Double, y: Double)] {
        stride(from: 0.0, through: 10.0, by: 0.25).map { ($0, ScienceMath.fluxFromMagnitude(mag: $0)) }
    }

    private var pogsonCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                cardHeader(icon: "chart.line.downtrend.xyaxis", title: "Pogson Check", subtitle: "flux falls ×2.512 per magnitude — a straight line on log axes")
                AstroCharts.LineChartView(
                    series: [AstroCharts.ChartSeries(name: "f(m)", color: accent, points: pogsonPoints)],
                    logY: true,
                    xLabel: "m (mag)",
                    yLabel: "f/f₀",
                    markers: [(5, "Δm 5 ⇒ ×100")],
                    height: 175
                )
            }
        }
    }

    private var footnoteCard: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(dark))
                Text("The zero point f₀ is band-dependent (V, bolometric, …); here it is normalised to 1 so ratios are exact. Distance moduli ignore extinction and K-corrections.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private func cardHeader(icon: String, title: String, subtitle: String) -> some View {
        HStack(spacing: 10) {
            Image(systemName: icon)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(accent)
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(LabFont.display(17))
                Text(subtitle).font(LabFont.mono(10.5)).foregroundStyle(.tertiary)
            }
        }
    }
}
