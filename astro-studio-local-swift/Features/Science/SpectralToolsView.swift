import SwiftUI

struct SpectralToolsView: View {
    @State private var nFinal = 2
    @State private var nInitial = 3
    @State private var tempK: Double = 5778
    @State private var logElectronEv: Double = 2

    private typealias ParamSlider = AstroCharts.ParamSlider
    private typealias Panel = AstroCharts.ControlsPanel

    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }
    private var hotCol: Color { LabPalette.hot(dark) }

    private var lambdaNm: Double { ScienceMath.rydbergWavelengthNm(finalN: nFinal, initialN: nInitial) }
    private var lambdaVacNm: Double { ScienceMath.rydbergWavelengthVacuumNm(finalN: nFinal, initialN: nInitial) }
    private var peakNm: Double { ScienceMath.wienPeakNm(tempK: tempK) }
    private var electronEv: Double { pow(10, logElectronEv) }
    private var electronLambdaNm: Double { ScienceMath.deBroglieElectron(energyEv: electronEv) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Spectral Tools", eyebrow: "Rydberg lines · Planck glow · matter waves")
                rydbergCard
                blackbodyCard
                debroglieCard
                footnoteCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Spectral Tools")
    }

    private var rydbergCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                InstrumentHeader(icon: "waveform.path.ecg", title: "Rydberg Calculator", subtitle: "1/λ = R_H (1/n² − 1/n′²)")
                Stepper(value: lowerProxy, in: 1...11) {
                    stepperRow(label: "Lower level n", value: "\(nFinal)")
                }
                Stepper(value: upperProxy, in: 2...12) {
                    stepperRow(label: "Upper level n′", value: "\(nInitial)")
                }
                HStack(spacing: LabSpacing.m) {
                    Circle()
                        .fill(swatchColor)
                        .frame(width: 36, height: 36)
                        .overlay(Circle().strokeBorder(Color.primary.opacity(0.18), lineWidth: 1))
                    VStack(alignment: .leading, spacing: 2) {
                        Text(seriesLabel)
                            .font(LabFont.mono(11))
                            .foregroundStyle(.secondary)
                        Text(numf(lambdaNm, 2) + " nm")
                            .font(LabFont.mono(24, weight: .bold))
                            .foregroundStyle(accent)
                        Text("vacuum " + numf(lambdaVacNm, 2) + " nm")
                            .font(LabFont.mono(10.5))
                            .foregroundStyle(.tertiary)
                    }
                    Spacer()
                    Text(bandLabel)
                        .font(LabFont.mono(11, weight: .semibold))
                        .padding(.horizontal, 10).padding(.vertical, 6)
                        .background(Capsule().fill(Color.primary.opacity(0.06)))
                        .overlay(Capsule().strokeBorder(Color.primary.opacity(0.12), lineWidth: 1))
                        .foregroundStyle(.secondary)
                }
                HydrogenLinesStrip(currentLambda: lambdaNm, accent: accent)
                Text("Headline λ is the standard air wavelength; Hα reads \(numf(ScienceMath.rydbergWavelengthNm(finalN: 2, initialN: 3), 2)) nm.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private var lowerProxy: Binding<Int> {
        Binding(get: { nFinal }, set: { nFinal = min(max(1, $0), nInitial - 1) })
    }

    private var upperProxy: Binding<Int> {
        Binding(get: { nInitial }, set: { nInitial = max(min($0, 12), nFinal + 1) })
    }

    private func stepperRow(label: String, value: String) -> some View {
        HStack {
            Text(label).font(.callout).foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .font(LabFont.mono(15, weight: .semibold))
                .monospacedDigit()
        }
    }

    private var seriesLabel: String {
        switch nFinal {
        case 1: "Lyman series · UV"
        case 2: "Balmer series · visible"
        case 3: "Paschen series · IR"
        case 4: "Brackett series · IR"
        case 5: "Pfund series · IR"
        default: "Series to n = \(nFinal)"
        }
    }

    private var bandLabel: String {
        if lambdaNm < 380 { return "UV" }
        if lambdaNm > 780 { return "IR" }
        return "visible"
    }

    private var swatchColor: Color {
        (380...780).contains(lambdaNm) ? SpectralPaint.at(lambdaNm) : Color.primary.opacity(0.15)
    }

    private var planckPoints: [(x: Double, y: Double)] {
        stride(from: 100.0, through: 2900.0, by: 10).map {
            ($0, ScienceMath.planckSpectralRadiance(wavelengthNm: $0, tempK: tempK))
        }
    }

    private var starClass: String {
        switch tempK {
        case ..<3700: "M-class · cool red"
        case ..<5200: "K-class · orange"
        case ..<6000: "G-class · Sun-like"
        case ..<7500: "F-class · yellow-white"
        case ..<10000: "A-class · white"
        case ..<30000: "B-class · blue-white"
        default: "O-class · blazing blue"
        }
    }

    private var blackbodyCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                InstrumentHeader(icon: "sun.max.fill", title: "Blackbody Spectrum", subtitle: "Planck law B(λ,T) · SI radiance")
                Panel {
                    ParamSlider(label: "Temperature T", value: $tempK, range: 1000...12000, step: 25, format: { numf($0, 0) + " K" })
                }
                AstroCharts.LineChartView(
                    series: [AstroCharts.ChartSeries(name: "B(λ,T)", color: hotCol, points: planckPoints)],
                    logY: true,
                    xLabel: "λ (nm)",
                    yLabel: "radiance",
                    markers: [(peakNm, "Wien peak " + numf(peakNm, 0) + " nm")],
                    height: 170
                )
                HStack(spacing: LabSpacing.s) {
                    Circle()
                        .fill(BlackbodyPaint.at(tempK))
                        .frame(width: 22, height: 22)
                        .overlay(Circle().strokeBorder(Color.primary.opacity(0.2), lineWidth: 1))
                    Text(starClass)
                        .font(LabFont.mono(12, weight: .semibold))
                    Spacer()
                    Text("peak " + numf(peakNm, 0) + " nm")
                        .font(LabFont.mono(12))
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private var electronCurve: [(x: Double, y: Double)] {
        let n = 90
        return (0...n).map { i in
            let e = pow(10, -1.0 + 5.5 * Double(i) / Double(n))
            return (e, ScienceMath.deBroglieElectron(energyEv: e))
        }
    }

    private var debroglieCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                InstrumentHeader(icon: "atom", title: "de Broglie Waves", subtitle: "λ = h/p · relativistic electron")
                Panel {
                    ParamSlider(label: "log₁₀(E/eV)", value: $logElectronEv, range: -1...4.5, step: 0.01, format: { "E ≈ " + sci(pow(10, $0)) + " eV" })
                }
                VStack(alignment: .leading, spacing: 0) {
                    ReadoutRow(name: "Electron wavelength", value: numf(electronLambdaNm, 4) + " nm", detail: sci(electronLambdaNm * 1e-9) + " m")
                    ReadoutRow(name: "Regime", value: regimeLabel, detail: "crystal lattice spacing ≈ 0.1–1 nm")
                }
                AstroCharts.LineChartView(
                    series: [AstroCharts.ChartSeries(name: "λ(E)", color: accent, points: electronCurve)],
                    logX: true,
                    logY: true,
                    xLabel: "E (eV)",
                    yLabel: "λ (nm)",
                    markers: [(electronEv, "you · " + numf(electronLambdaNm, 4) + " nm")],
                    height: 165
                )
            }
        }
    }

    private var regimeLabel: String {
        switch electronEv {
        case ..<1: "cold slow electron"
        case ..<500: "LEED / diffraction territory"
        case ..<5000: "TEM imaging energy"
        default: "relativistic beam"
        }
    }

    private var footnoteCard: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(dark))
                Text("Rydberg uses reduced-mass R_H and air index 1.00029; Planck curves assume an ideal blackbody; de Broglie uses relativistic dispersion valid at all energies.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

private enum SpectralPaint {
    static func at(_ nm: Double) -> Color {
        var r = 0.0, g = 0.0, b = 0.0
        switch nm {
        case ..<380, 780...:
            return Color(red: 0.35, green: 0.36, blue: 0.42)
        case ..<440:
            r = (440 - nm) / 60; b = 1
        case ..<490:
            g = (nm - 440) / 50; b = 1
        case ..<510:
            g = 1; b = (510 - nm) / 20
        case ..<580:
            r = (nm - 510) / 70; g = 1
        case ..<645:
            r = 1; g = (645 - nm) / 65
        default:
            r = 1
        }
        let fade: Double = nm < 420 ? 0.35 + 0.65 * (nm - 380) / 40 : (nm > 700 ? 0.35 + 0.65 * (780 - nm) / 80 : 1)
        return Color(red: min(max(r * fade, 0), 1), green: min(max(g * fade, 0), 1), blue: min(max(b * fade, 0), 1))
    }
}

private enum BlackbodyPaint {
    static func at(_ t: Double) -> Color {
        let tt = min(max(t, 1000), 40000) / 100
        var r: Double = tt <= 66 ? 255 : 329.698727446 * pow(tt - 60, -0.1332047592)
        let gv: Double = tt <= 66 ? 99.4708025861 * log(tt) - 161.1195681661 : 288.1221695283 * pow(tt - 60, -0.0755148492)
        var bv: Double = tt >= 66 ? 255 : (tt > 19 ? 138.5177312231 * log(tt - 10) - 305.0447927307 : 0)
        r = min(max(r, 0), 255)
        let g = min(max(gv, 0), 255)
        bv = min(max(bv, 0), 255)
        return Color(red: r / 255, green: g / 255, blue: bv / 255)
    }
}

private struct InstrumentHeader: View {
    let icon: String
    let title: String
    let subtitle: String

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: icon)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(LabFont.display(17))
                Text(subtitle).font(LabFont.mono(10.5)).foregroundStyle(.tertiary)
            }
        }
    }
}

private struct HydrogenLinesStrip: View {
    let currentLambda: Double
    let accent: Color

    private let lo = 90.0
    private let hi = 1900.0

    private func xpos(_ nm: Double) -> CGFloat {
        CGFloat(log(nm / lo) / log(hi / lo))
    }

    private var ticks: [Double] {
        var out: [Double] = []
        let groups: [(Int, ClosedRange<Int>)] = [(1, 2...8), (2, 3...9), (3, 4...12), (4, 5...12), (5, 6...12)]
        for (nf, ns) in groups {
            for ni in ns {
                let l = ScienceMath.rydbergWavelengthNm(finalN: nf, initialN: ni)
                if l >= lo, l <= hi { out.append(l) }
            }
        }
        return out.sorted()
    }

    private let labeled: [(Double, String)] = [
        (102.57, "Lyβ"), (121.57, "Lyα"), (434.05, "Hγ"), (486.13, "Hβ"), (656.28, "Hα"), (1875.1, "Paα")
    ]

    var body: some View {
        GeometryReader { geo in
            let w = geo.size.width
            let visL = xpos(380) * w
            let visR = xpos(780) * w
            VStack(spacing: 2) {
                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: 5).fill(Color.primary.opacity(0.08))
                    LinearGradient(
                        colors: Array(stride(from: 380.0, through: 780.0, by: 20)).map { SpectralPaint.at($0) },
                        startPoint: .leading, endPoint: .trailing
                    )
                    .frame(width: max(visR - visL, 0))
                    .offset(x: visL)
                    Canvas { ctx, size in
                        for t in ticks {
                            let x = xpos(t) * size.width
                            var p = Path()
                            p.move(to: CGPoint(x: x, y: 0))
                            p.addLine(to: CGPoint(x: x, y: size.height))
                            ctx.stroke(p, with: .color(.primary.opacity(0.30)), lineWidth: 1)
                        }
                        let cx = xpos(min(max(currentLambda, lo), hi)) * size.width
                        var cur = Path()
                        cur.move(to: CGPoint(x: cx, y: -2))
                        cur.addLine(to: CGPoint(x: cx, y: size.height + 2))
                        ctx.stroke(cur, with: .color(accent), lineWidth: 2.5)
                    }
                }
                .frame(height: 20)
                .clipShape(RoundedRectangle(cornerRadius: 5))
                Canvas { ctx, size in
                    for (l, name) in labeled {
                        let x = xpos(l) * size.width
                        ctx.draw(
                            Text(name).font(LabFont.mono(8)).foregroundStyle(.secondary),
                            at: CGPoint(x: x, y: size.height / 2)
                        )
                    }
                }
                .frame(height: 12)
            }
        }
        .frame(height: 34)
    }
}
