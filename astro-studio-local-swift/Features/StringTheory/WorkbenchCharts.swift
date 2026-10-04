import SwiftUI
import Charts

struct ChartSeries: Identifiable {
    let id = UUID()
    let name: String
    let color: Color
    let points: [(x: Double, y: Double)]
    var width: CGFloat = 2
}

struct LineChartView: View {
    var series: [ChartSeries]
    var logY = false
    var xLabel = "x"
    var yLabel = "y"
    var refLines: [Double] = []
    var markers: [(Double, String)] = []
    var yDomain: ClosedRange<Double>?
    var height: CGFloat = 200

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            scaledChart
                .frame(height: height)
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
        let base = Chart { marks }
            .chartLegend(.hidden)
        if logY {
            base.chartYScale(type: .log)
        } else if let d = yDomain {
            base.chartYScale(domain: d)
        } else {
            base
        }
    }

    @ChartContentBuilder
    private var marks: some ChartContent {
        ForEach(refLines.indices, id: \.self) { i in
            RuleMark(y: .value("Reference", refLines[i]))
                .foregroundStyle(Color.secondary.opacity(0.45))
                .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 4]))
        }
        ForEach(series) { s in
            let pts = logY ? s.points.filter { $0.y > 0 } : s.points
            ForEach(pts.indices, id: \.self) { j in
                LineMark(
                    x: .value(xLabel, pts[j].x),
                    y: .value(yLabel, pts[j].y)
                )
                .foregroundStyle(s.color)
                .lineStyle(StrokeStyle(lineWidth: s.width))
            }
        }
        ForEach(markers.indices, id: \.self) { i in
            RuleMark(x: .value("Marker", markers[i].0))
                .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.5))
                .lineStyle(StrokeStyle(lineWidth: 1, dash: [2, 3]))
        }
    }
}

struct ControlsPanel<Content: View>: View {
    @ViewBuilder let content: () -> Content

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
            content()
        }
        .padding(LabSpacing.m)
        .background(RoundedRectangle(cornerRadius: 14).fill(Color.primary.opacity(0.05)))
        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(Color.primary.opacity(0.08), lineWidth: 1))
    }
}

struct LabSlider: View {
    let label: String
    @Binding var value: Double
    let range: ClosedRange<Double>
    var step: Double?
    var display: String

    var body: some View {
        VStack(spacing: 4) {
            HStack {
                Text(label)
                    .font(.callout)
                    .foregroundStyle(.secondary)
                Spacer()
                Text(display)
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

enum LabFmt {
    static func num(_ v: Double, _ digits: Int = 3) -> String {
        guard v.isFinite else { return "—" }
        if v == 0 { return "0" }
        let s = String(format: "%.\(digits)f", v)
        return s.hasSuffix(".") ? String(s.dropLast()) : s
    }

    static func sci(_ v: Double, _ sig: Int = 3) -> String {
        guard v.isFinite else { return "—" }
        if v == 0 { return "0" }
        let a = abs(v)
        if a >= 1e5 || a < 1e-3 {
            let exp10 = Int(floor(log10(a)))
            let mant = v / pow(10.0, Double(exp10))
            return String(format: "%.\(sig - 1)f×10", mant) + superscript(exp10)
        }
        return trimmed(v)
    }

    static func trimmed(_ v: Double, _ digits: Int = 4) -> String {
        guard v.isFinite else { return "—" }
        if v == 0 { return "0" }
        let s = String(format: "%.\(digits)f", v)
        var t = s
        while t.hasSuffix("0") { t.removeLast() }
        if t.hasSuffix(".") { t.removeLast() }
        return t == "-0" ? "0" : t
    }

    static func superscript(_ n: Int) -> String {
        let map = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"]
        let digits = abs(n).description.map { map[Int(String($0))!] }.joined()
        return (n < 0 ? "⁻" : "") + digits
    }
}

struct ToolHeader: View {
    let title: String
    let hint: String

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(title)
                .font(LabFont.ui(17, weight: .semibold))
            Text(hint)
                .font(.caption)
                .foregroundStyle(.secondary)
        }
    }
}

struct FormulaStepRow: View {
    let index: Int
    let note: String?
    let equation: String?

    var body: some View {
        HStack(alignment: .top, spacing: LabSpacing.s) {
            Text("\(index)")
                .font(LabFont.mono(11, weight: .bold))
                .frame(width: 22, height: 22)
                .background(Circle().fill(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.14)))
                .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
            VStack(alignment: .leading, spacing: 6) {
                if let note, !note.isEmpty {
                    Text(note)
                        .font(.callout)
                }
                if let equation, !equation.isEmpty {
                    LaTeXView(tex: equation, displayMode: true, fontSize: 15)
                }
            }
        }
        .padding(.vertical, 4)
    }
}
