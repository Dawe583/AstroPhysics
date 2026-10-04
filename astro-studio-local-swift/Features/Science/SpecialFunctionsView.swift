import SwiftUI

struct SpecialFunctionsView: View {
    enum FnMode: String, CaseIterable, Identifiable {
        case gamma = "Γ(x)"
        case zeta = "ζ(s)"
        case bessel = "Bessel J"

        var id: String { rawValue }

        var bounds: ClosedRange<Double> {
            switch self {
            case .gamma: return -4.5...8
            case .zeta: return -5...10
            case .bessel: return 0...30
            }
        }

        var defaultRange: ClosedRange<Double> {
            switch self {
            case .gamma: return -2.5...4.2
            case .zeta: return -5...10
            case .bessel: return 0...20
            }
        }
    }

    @State private var mode: FnMode = .gamma
    @State private var xLo: Double = -2.5
    @State private var xHi: Double = 4.2

    private typealias ParamSlider = AstroCharts.ParamSlider
    private typealias Panel = AstroCharts.ControlsPanel

    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }
    private var hotCol: Color { LabPalette.hot(dark) }
    private var okCol: Color { LabPalette.ok(dark) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Special Functions", eyebrow: "Γ · ζ · Bessel — the working set")
                Picker("Function", selection: $mode) {
                    ForEach(FnMode.allCases) { m in
                        Text(m.rawValue).tag(m)
                    }
                }
                .pickerStyle(.segmented)
                .onChange(of: mode) { _, new in
                    xLo = new.defaultRange.lowerBound
                    xHi = new.defaultRange.upperBound
                }
                rangeCard
                plotCard
                chipsCard
                footnoteCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Special Functions")
    }

    private var loProxy: Binding<Double> {
        Binding(get: { xLo }, set: { xLo = min($0, xHi - 0.5) })
    }

    private var hiProxy: Binding<Double> {
        Binding(get: { xHi }, set: { xHi = max($0, xLo + 0.5) })
    }

    private var rangeCard: some View {
        GlassCard(cornerRadius: 16) {
            Panel {
                VStack(spacing: 12) {
                    ParamSlider(label: "x min", value: loProxy, range: mode.bounds.lowerBound...(mode.bounds.upperBound - 0.5), step: 0.1, format: { numf($0, 1) })
                    ParamSlider(label: "x max", value: hiProxy, range: (mode.bounds.lowerBound + 0.5)...mode.bounds.upperBound, step: 0.1, format: { numf($0, 1) })
                }
            }
        }
    }

    private var series: [AstroCharts.ChartSeries] {
        let n = 480
        let step = (xHi - xLo) / Double(n)
        switch mode {
        case .gamma:
            var cuts: [Double] = [xLo]
            for p in [-2.0, -1.0, 0.0] where p > xLo && p < xHi { cuts.append(p) }
            cuts.append(xHi)
            var out: [AstroCharts.ChartSeries] = []
            for k in 0..<(cuts.count - 1) {
                var pts: [(x: Double, y: Double)] = []
                var x = cuts[k] + max(step * 3, 0.02)
                while x < cuts[k + 1] - max(step * 3, 0.02) {
                    if isNearPole(x) == false {
                        let y = ScienceMath.signedGamma(x)
                        if abs(y) < 80 { pts.append((x, y)) }
                    }
                    x += step
                }
                if pts.count > 1 {
                    out.append(AstroCharts.ChartSeries(name: "Γ", color: accent, points: pts))
                }
            }
            return out.isEmpty ? [] : out
        case .zeta:
            var left: [(x: Double, y: Double)] = []
            var right: [(x: Double, y: Double)] = []
            var x = xLo
            while x <= xHi {
                if abs(x - 1) > 0.03 {
                    let y = ScienceMath.zeta(x)
                    if abs(y) < 40 {
                        if x < 1 { left.append((x, y)) } else { right.append((x, y)) }
                    }
                }
                x += step
            }
            var out: [AstroCharts.ChartSeries] = []
            if left.count > 1 { out.append(AstroCharts.ChartSeries(name: "ζ", color: accent, points: left)) }
            if right.count > 1 { out.append(AstroCharts.ChartSeries(name: "ζ", color: hotCol, points: right)) }
            return out
        case .bessel:
            var j0: [(x: Double, y: Double)] = []
            var j1: [(x: Double, y: Double)] = []
            var x = max(xLo, 0)
            while x <= xHi {
                j0.append((x, ScienceMath.besselJ0(x: x)))
                j1.append((x, ScienceMath.besselJ1(x: x)))
                x += step
            }
            return [
                AstroCharts.ChartSeries(name: "J₀", color: accent, points: j0),
                AstroCharts.ChartSeries(name: "J₁", color: okCol, points: j1)
            ]
        }
    }

    private func isNearPole(_ x: Double) -> Bool {
        guard x < 0.05 else { return false }
        let r = x.rounded()
        return abs(x - r) < 0.02
    }

    private var markers: [(Double, String)] {
        switch mode {
        case .gamma:
            return [(-2, "pole −2"), (-1, "pole −1"), (0, "pole 0")].filter { $0.0 >= xLo && $0.0 <= xHi }
        case .zeta:
            return [(-4, "zero −4"), (-2, "trivial zero"), (0, "ζ(0)=−½"), (0.5, "critical line")].filter { $0.0 >= xLo && $0.0 <= xHi }
        case .bessel:
            return [(2.4048, "J₀ zero₁"), (3.8317, "J₁ zero₁"), (5.5201, "J₀ zero₂"), (7.0156, "J₁ zero₂")].filter { $0.0 >= xLo && $0.0 <= xHi }
        }
    }

    private var facts: [String] {
        switch mode {
        case .gamma:
            return ["Γ(½) = √π ≈ 1.77245", "Γ(n+1) = n!", "poles at 0, −1, −2 …"]
        case .zeta:
            return ["ζ(2) = π²/6 ≈ 1.64493", "ζ(−1) = −1/12", "ζ(0) = −½"]
        case .bessel:
            return ["J₀(0) = 1", "first J₀ zero 2.40483", "drum modes · cylinder waves"]
        }
    }

    private var plotCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                AstroCharts.LineChartView(
                    series: series,
                    xLabel: mode == .zeta ? "s" : "x",
                    yLabel: mode.rawValue,
                    markers: markers,
                    height: 230
                )
                Text(plotCaption)
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private var plotCaption: String {
        switch mode {
        case .gamma: return "Segments break at the poles; |Γ| clipped at 80 to keep the frame readable."
        case .zeta: return "Left branch via the functional equation, right via η acceleration; pole at s=1 splits the curve."
        case .bessel: return "Oscillating decays ~x^(−½); zeros set drumhead and waveguide eigenvalues."
        }
    }

    private var chipsCard: some View {
        GlassCard(cornerRadius: 14) {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                Text("ANCHOR VALUES")
                    .font(LabFont.mono(10.5, weight: .semibold))
                    .tracking(1)
                    .foregroundStyle(.secondary)
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(facts, id: \.self) { f in
                            Text(f)
                                .font(LabFont.mono(11))
                                .padding(.horizontal, 10).padding(.vertical, 6)
                                .background(Capsule().fill(Color.primary.opacity(0.06)))
                                .overlay(Capsule().strokeBorder(Color.primary.opacity(0.12), lineWidth: 1))
                                .foregroundStyle(.primary)
                        }
                    }
                }
            }
        }
    }

    private var footnoteCard: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(dark))
                Text("Γ uses Lanczos log-gamma with reflection (shared with the string amplitude engine); ζ combines Euler-accelerated η, Hasse series and the functional equation; J₀/J₁ are Abramowitz–Stegun rational fits.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }
}
