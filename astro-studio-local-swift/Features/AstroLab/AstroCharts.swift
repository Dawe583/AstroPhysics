import SwiftUI
import Charts

enum AstroCharts {
    struct ChartSeries {
        let name: String
        let color: Color
        let points: [(x: Double, y: Double)]
        var width: CGFloat = 2
    }

    struct LineChartView: View {
        var series: [ChartSeries]
        var logX = false
        var logY = false
        var xLabel = ""
        var yLabel = ""
        var refLines: [Double] = []
        var markers: [(Double, String)] = []
        var height: CGFloat = 190

        var body: some View {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                scaledChart.frame(height: height)
                if !markers.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(markers.indices, id: \.self) { i in
                                HStack(spacing: 3) {
                                    Circle().fill(LabPalette.accent(ThemeStore.shared.effectiveDark)).frame(width: 5, height: 5)
                                    Text(markers[i].1)
                                        .font(LabFont.mono(9.5))
                                        .foregroundStyle(.secondary)
                                }
                            }
                        }
                    }
                }
            }
        }

        @ViewBuilder
        private var scaledChart: some View {
            let base = Chart { marks }.chartLegend(.hidden)
            switch (logX, logY) {
            case (true, true): base.chartXScale(type: .log).chartYScale(type: .log)
            case (true, false): base.chartXScale(type: .log)
            case (false, true): base.chartYScale(type: .log)
            default: base
            }
        }

        @ChartContentBuilder
        private var marks: some ChartContent {
            ForEach(visibleRefLines.indices, id: \.self) { i in
                RuleMark(y: .value("Reference", visibleRefLines[i]))
                    .foregroundStyle(Color.secondary.opacity(0.45))
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 4]))
            }
            ForEach(series.indices, id: \.self) { s in
                let pts = filtered(series[s].points)
                ForEach(pts.indices, id: \.self) { j in
                    LineMark(
                        x: .value(xLabel.isEmpty ? "x" : xLabel, pts[j].x),
                        y: .value(yLabel.isEmpty ? "y" : yLabel, pts[j].y)
                    )
                    .foregroundStyle(series[s].color)
                    .lineStyle(StrokeStyle(lineWidth: series[s].width))
                }
            }
            ForEach(visibleMarkers.indices, id: \.self) { i in
                RuleMark(x: .value("Marker", visibleMarkers[i].0))
                    .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.5))
                    .lineStyle(StrokeStyle(lineWidth: 1, dash: [2, 3]))
            }
        }

        private var visibleRefLines: [Double] {
            logY ? refLines.filter { $0 > 0 } : refLines
        }

        private var visibleMarkers: [(Double, String)] {
            logX ? markers.filter { $0.0 > 0 } : markers
        }

        private func filtered(_ pts: [(x: Double, y: Double)]) -> [(x: Double, y: Double)] {
            var out = pts
            if logY { out = out.filter { $0.y > 0 } }
            if logX { out = out.filter { $0.x > 0 } }
            return out
        }
    }

    struct ParamSlider: View {
        let label: String
        @Binding var value: Double
        let range: ClosedRange<Double>
        var step: Double?
        var format: (Double) -> String

        var body: some View {
            VStack(spacing: 4) {
                HStack {
                    Text(label)
                        .font(.callout)
                        .foregroundStyle(.secondary)
                    Spacer()
                    Text(format(value))
                        .font(LabFont.mono(13, weight: .semibold))
                        .monospacedDigit()
                }
                Slider(value: steppedBinding, in: range)
            }
        }

        private var steppedBinding: Binding<Double> {
            guard let step else { return $value }
            return Binding(
                get: { value },
                set: { value = min(range.upperBound, max(range.lowerBound, ($0 / step).rounded() * step)) }
            )
        }
    }

    struct ControlsPanel<Content: View>: View {
        @ViewBuilder let content: () -> Content

        var body: some View {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                content()
            }
            .padding(LabSpacing.m)
            .background(RoundedRectangle(cornerRadius: 14).fill(.ultraThinMaterial))
            .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(Color.primary.opacity(0.08), lineWidth: 1))
        }
    }
}

func sci(_ v: Double, _ digits: Int = 3) -> String {
    guard v.isFinite else { return "—" }
    if v == 0 { return "0" }
    let a = abs(v)
    if a >= 1e5 || a < 1e-3 {
        let exp10 = Int(floor(log10(a)))
        let mant = v / pow(10.0, Double(exp10))
        return String(format: "%.\(max(digits - 1, 1))f×10", mant) + astroSuperscript(exp10)
    }
    return numf(v, digits)
}

func numf(_ v: Double, _ digits: Int = 3) -> String {
    guard v.isFinite else { return "—" }
    if v == 0 { return "0" }
    let s = String(format: "%.\(digits)f", v)
    var t = s
    while t.hasSuffix("0") { t.removeLast() }
    if t.hasSuffix(".") { t.removeLast() }
    return t == "-0" ? "0" : t
}

func astroSuperscript(_ n: Int) -> String {
    let map = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"]
    let digits = abs(n).description.map { map[Int(String($0))!] }.joined()
    return (n < 0 ? "⁻" : "") + digits
}
