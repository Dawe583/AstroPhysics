import SwiftUI

struct StringWorkbenchView: View {
    @State private var selection = 0

    private var tools: [(String, AnyView)] {
        [
            ("Critical D", AnyView(CriticalDimensionTool())),
            ("Kac det", AnyView(KacDeterminantTool())),
            ("p₂₄(N)", AnyView(LevelDegeneracyTool())),
            ("Veneziano", AnyView(VenezianoTool())),
            ("Warp E", AnyView(WarpEnergyTool())),
            ("Causality", AnyView(CausalityTool()))
        ]
    }

    var body: some View {
        #if os(iOS)
        TabView(selection: $selection) {
            ForEach(tools.indices, id: \.self) { i in
                ScrollView { tools[i].1.padding(.vertical, LabSpacing.s) }
                    .tag(i)
            }
        }
        .tabViewStyle(.page(indexDisplayMode: .always))
        .background(DeepSpaceBackground().allowsHitTesting(false))
        #else
        VStack(spacing: 0) {
            Picker("Tool", selection: $selection) {
                ForEach(tools.indices, id: \.self) { i in
                    Text(tools[i].0).tag(i)
                }
            }
            .pickerStyle(.segmented)
            .padding(.horizontal, LabSpacing.m)
            .padding(.top, LabSpacing.s)
            ScrollView {
                tools[selection].1
                    .padding(.vertical, LabSpacing.s)
            }
        }
        #endif
    }
}

private struct CriticalDimensionTool: View {
    @State private var d: Double = 26

    private var verma: Double { 26 - d }
    private var ghost: Double { d - 26 }
    private var lc: Double { 1 - (d - 2) / 24 }
    private var sup: Double { 1.5 * d - 15 }
    private var allZero: Bool { verma == 0 && ghost == 0 && lc == 0 }

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            ToolHeader(
                title: "Critical dimension",
                hint: "Three independent consistency conditions on D, computed live. They agree only at one point."
            )
            GlassCard(cornerRadius: 16) {
                ControlsPanel {
                    LabSlider(label: "Spacetime dimension D", value: $d, range: 10...32, step: 1, display: "\(Int(d))")
                }
                VStack(alignment: .leading, spacing: 2) {
                    ReadoutRow(name: "Verma module · 26 − c (c = D)", value: LabFmt.trimmed(verma), detail: verma == 0 ? "vanishes" : nil)
                    ReadoutRow(name: "Ghosts · c(matter) + c(ghost) = D − 26", value: LabFmt.trimmed(ghost), detail: ghost == 0 ? "vanishes" : nil)
                    ReadoutRow(name: "Light cone · 1 − (D−2)/24", value: LabFmt.trimmed(lc), detail: lc == 0 ? "vanishes" : nil)
                    ReadoutRow(name: "Superstring · 3D/2 − 15", value: LabFmt.trimmed(sup), detail: sup == 0 ? "separate condition, D = 10" : nil)
                }
                if allZero {
                    VerdictChip(verdict: .ok("D = \(Int(d)): all three conditions vanish — the bosonic critical dimension"))
                } else if Int(d) == 10 {
                    VerdictChip(verdict: .warn("D = 10 is the superstring's critical dimension; the three bosonic conditions do not vanish here"))
                } else {
                    VerdictChip(verdict: .hot("D = \(Int(d)): the conditions disagree — only D = 26 satisfies all three"))
                }
            }
            GlassCard(cornerRadius: 16) {
                LineChartView(series: conditionSeries(), xLabel: "D", yLabel: "value", refLines: [0], markers: [(d, "D = \(Int(d))")], yDomain: -24...24)
                legendRow
            }
        }
        .padding(.horizontal, LabSpacing.m)
    }

    private var legendRow: some View {
        VStack(alignment: .leading, spacing: 3) {
            legendDot(LabPalette.accent(ThemeStore.shared.effectiveDark), "Verma module 26−c")
            legendDot(LabPalette.hot(ThemeStore.shared.effectiveDark), "Ghosts D−26")
            legendDot(Color(red: 0.65, green: 0.6, blue: 1.0), "Light cone 1−(D−2)/24")
        }
    }

    private func legendDot(_ color: Color, _ text: String) -> some View {
        HStack(spacing: 5) {
            Circle().fill(color).frame(width: 6, height: 6)
            Text(text).font(LabFont.mono(9.5)).foregroundStyle(.secondary)
        }
    }

    private func sample(_ f: (Double) -> Double) -> [(x: Double, y: Double)] {
        stride(from: 10.0, through: 32.0, by: 0.25).map { ($0, f($0)) }
    }

    private func conditionSeries() -> [ChartSeries] {
        [
            ChartSeries(name: "26−c", color: LabPalette.accent(ThemeStore.shared.effectiveDark), points: sample { 26 - $0 }),
            ChartSeries(name: "D−26", color: LabPalette.hot(ThemeStore.shared.effectiveDark), points: sample { $0 - 26 }),
            ChartSeries(name: "LC", color: Color(red: 0.65, green: 0.6, blue: 1.0), points: sample { 1 - ($0 - 2) / 24 })
        ]
    }
}

private struct KacDeterminantTool: View {
    @State private var h: Double = -1
    private let c: Double = 26

    private var roots: (h11: Double, h12: Double, h21: Double) { StringTheoryMath.kacRoots(c: c) }
    private var det: Double { StringTheoryMath.kacDeterminantLevel2(h: h, c: c) }
    private var singular: Bool { abs(det) < 1e-6 }

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            ToolHeader(
                title: "Kac determinant at level 2",
                hint: "The Gram matrix of the level-2 Verma module is singular exactly where the theory works. Roots marked."
            )
            GlassCard(cornerRadius: 16) {
                ControlsPanel {
                    LabSlider(label: "Highest weight h (c = 26 fixed)", value: $h, range: -1.5...2, step: 0.01, display: LabFmt.trimmed(h))
                }
                VStack(alignment: .leading, spacing: 2) {
                    ReadoutRow(name: "⟨L₋₂|L₋₂⟩ = 4h + c/2", value: LabFmt.trimmed(4 * h + c / 2))
                    ReadoutRow(name: "⟨L₋₁²|L₋₂⟩ = 6h", value: LabFmt.trimmed(6 * h))
                    ReadoutRow(name: "⟨L₋₁²|L₋₁²⟩ = 4h(2h+1)", value: LabFmt.trimmed(4 * h * (2 * h + 1)))
                    ReadoutRow(name: "det M₂", value: LabFmt.trimmed(det), detail: singular ? "singular" : nil)
                    ReadoutRow(name: "Bosonic physical point (c = 26, h = −1)", value: abs(h + 1) < 1e-9 ? "HERE" : "—")
                }
                if det < 0 {
                    VerdictChip(verdict: .hot("det M₂ < 0 — negative-norm region of the Verma module"))
                } else if singular {
                    VerdictChip(verdict: .ok("Singular at h ≈ root — a null state exists here"))
                } else {
                    VerdictChip(verdict: .warn("det M₂ > 0 — positive-norm region, no level-2 null state"))
                }
            }
            GlassCard(cornerRadius: 16) {
                LineChartView(
                    series: [ChartSeries(name: "det M₂", color: LabPalette.accent(ThemeStore.shared.effectiveDark), points: detPoints())],
                    xLabel: "h",
                    yLabel: "det M₂",
                    refLines: [0],
                    markers: rootMarkers()
                )
                Text("Roots h₁₁ = (1−c)/24 = −25/24 and h₁₂ = h₂₁ = (5−c)/24 = −7/8; det vanishes there.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(.horizontal, LabSpacing.m)
    }

    private func detPoints() -> [(x: Double, y: Double)] {
        stride(from: -1.5, through: 2.0, by: 0.01).map { ($0, StringTheoryMath.kacDeterminantLevel2(h: $0, c: c)) }
    }

    private func rootMarkers() -> [(Double, String)] {
        let r = roots
        return [(r.h11, "h₁₁"), (r.h12, "h₁₂=h₂₁")]
    }
}

private struct LevelDegeneracyTool: View {
    @State private var n: Double = 10

    private var count: Int { StringTheoryMath.p24(Int(n)) }
    private var ratio: Double? {
        guard n >= 1 else { return nil }
        return log(Double(count)) / (4 * .pi * sqrt(n))
    }

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            ToolHeader(
                title: "Level degeneracy p₂₄(N)",
                hint: "States at mass level N, computed exactly from the generating function ∏(1−qⁿ)⁻²⁴."
            )
            GlassCard(cornerRadius: 16) {
                ControlsPanel {
                    LabSlider(label: "Level N", value: $n, range: 1...60, step: 1, display: "\(Int(n))")
                }
                VStack(alignment: .leading, spacing: 2) {
                    ReadoutRow(name: "p₂₄(N), states at level N", value: count.formatted())
                    ReadoutRow(name: "α′M² = N − 1", value: LabFmt.trimmed(n - 1))
                    ReadoutRow(name: "ln p₂₄(N) / (4π√N) → 1", value: ratio.map { LabFmt.num($0) } ?? "—")
                }
                VerdictChip(verdict: ratio != nil && abs(ratio! - 1) < 0.35
                    ? .ok("Approaching the Hagedorn growth exponent e^(4π√N)")
                    : .warn("Hagedorn asymptotics ρ(N) ~ N^(−27/4)·e^(4π√N) set a maximum string temperature T_H"))
            }
            GlassCard(cornerRadius: 16) {
                LineChartView(
                    series: [ChartSeries(name: "p₂₄(k)", color: LabPalette.accent(ThemeStore.shared.effectiveDark), points: barPoints())],
                    logY: true,
                    xLabel: "k",
                    yLabel: "p₂₄(k)",
                    markers: [(n, "N = \(Int(n))")],
                    height: 210
                )
            }
        }
        .padding(.horizontal, LabSpacing.m)
    }

    private func barPoints() -> [(x: Double, y: Double)] {
        (0...max(Int(n), 1)).map { (x: Double($0), y: Double(StringTheoryMath.p24($0))) }
    }
}

private struct VenezianoTool: View {
    @State private var s: Double = 0.5
    @State private var t: Double = -1.3

    private var amplitude: Double? {
        try? StringTheoryMath.veneziano(s: s, t: t)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            ToolHeader(
                title: "Veneziano amplitude",
                hint: "A(s,t) with simple poles at every non-negative integer α(s); drag t and watch the resonances ride along."
            )
            GlassCard(cornerRadius: 16) {
                ControlsPanel {
                    LabSlider(label: "s", value: $s, range: -3...3, step: 0.01, display: LabFmt.trimmed(s))
                    LabSlider(label: "t", value: $t, range: -3...3, step: 0.01, display: LabFmt.trimmed(t))
                }
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: LabSpacing.s) {
                    StatTile(label: "A(s,t)", value: amplitude.map { LabFmt.sci($0, 4) } ?? "pole", note: "Γ(−α(s))Γ(−α(t))/Γ(−α(s)−α(t))", tone: amplitude != nil ? .accent : .hot)
                    StatTile(label: "Residues R₀…R₃", value: residuesText(), note: "deg Rₙ = n ⇒ max spin n")
                }
            }
            GlassCard(cornerRadius: 16) {
                LineChartView(
                    series: amplitudeSeries(),
                    xLabel: "s′",
                    yLabel: "A(s′,t)",
                    refLines: [0],
                    markers: poleMarkers(),
                    height: 220
                )
                Text("Poles at α(s′) = 1 + s′ ∈ {0, 1, 2} for s′ ∈ {−1, 0, 1, 2}; curve clipped at |A| ≤ 8.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(.horizontal, LabSpacing.m)
    }

    private func residuesText() -> String {
        (0...3).map { n in
            let r = residue(n)
            return LabFmt.sci(r, 2)
        }.joined(separator: " ")
    }

    private func residue(_ n: Int) -> Double {
        guard n > 0 else { return -1 }
        var prod = 1.0, fact = 1.0
        for j in 1...n {
            prod *= (t + Double(j))
            fact *= Double(j)
        }
        return -prod / fact
    }

    private func poleMarkers() -> [(Double, String)] {
        (0...4).map { n in (Double(n - 1), "n=\(n)") }
    }

    private func amplitudeSeries() -> [ChartSeries] {
        var segments: [[(x: Double, y: Double)]] = [[]]
        for x in stride(from: -3.0, through: 3.0, by: 0.02) {
            guard let v = try? StringTheoryMath.veneziano(s: x, t: t), abs(v) <= 8 else {
                if !(segments.last?.isEmpty ?? true) { segments.append([]) }
                continue
            }
            segments[segments.count - 1].append((x, v))
        }
        return segments.filter { $0.count > 1 }.enumerated().map { i, pts in
            ChartSeries(name: "seg\(i)", color: LabPalette.accent(ThemeStore.shared.effectiveDark), points: pts, width: 1.8)
        }
    }
}

private struct WarpEnergyTool: View {
    @State private var rExp: Double = 2
    @State private var vOverC: Double = 1
    @State private var dExp: Double = 1

    private var radius: Double { pow(10, rExp) }
    private var delta: Double { pow(10, dExp) }
    private var energyMeters: Double { StringTheoryMath.warpEnergy(R: radius, vOverC: vOverC, deltaThickness: delta) }
    private var massKg: Double { energyMeters * Phys.c * Phys.c / Phys.G }
    private var fordRomanDelta: Double { StringTheoryMath.fordRomanMaxDelta(R: radius) }
    private var qiOK: Bool { delta <= fordRomanDelta }

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            ToolHeader(
                title: "Warp-drive energy calculator",
                hint: "E = −v²R²/(36Δ) converted to kilograms via m = c²E/G, checked against the Ford–Roman quantum inequality."
            )
            GlassCard(cornerRadius: 16) {
                ControlsPanel {
                    LabSlider(label: "log₁₀ R (radius)", value: $rExp, range: 0...3, step: 0.05, display: LabFmt.sci(radius) + " m")
                    LabSlider(label: "v / c", value: $vOverC, range: 0.1...2, step: 0.01, display: LabFmt.trimmed(vOverC) + " c")
                    LabSlider(label: "log₁₀ Δ (wall thickness)", value: $dExp, range: -35...0, step: 0.25, display: LabFmt.sci(delta) + " m")
                }
                VStack(alignment: .leading, spacing: 2) {
                    ReadoutRow(name: "Geometrized energy E", value: LabFmt.sci(energyMeters) + " m")
                    ReadoutRow(name: "Required negative mass", value: LabFmt.sci(massKg) + " kg", detail: "= |E|·c²/G")
                    ReadoutRow(name: "In solar masses", value: LabFmt.sci(abs(massKg) / Phys.Astro.massSun) + " M☉")
                    ReadoutRow(name: "Ford–Roman cap Δmax = R·3.9×10⁻³⁹ m", value: LabFmt.sci(fordRomanDelta) + " m")
                }
                if qiOK {
                    VerdictChip(verdict: .warn("Quantum inequality satisfied — but the price is \(LabFmt.sci(abs(massKg) / 1.5e53, 2))× the observable universe"))
                } else {
                    VerdictChip(verdict: .hot("Quantum inequality violated by \(LabFmt.trimmed(log10(delta / fordRomanDelta))) orders of magnitude"))
                }
            }
            GlassCard(cornerRadius: 16) {
                LineChartView(
                    series: massCurve(),
                    logY: true,
                    xLabel: "log₁₀ Δ",
                    yLabel: "|m| [kg]",
                    refLines: [log10(Phys.Astro.massSun), log10(1.5e53)],
                    markers: [(dExp, "Δ = 10^\(LabFmt.trimmed(dExp))")],
                    height: 200
                )
                Text("Slope −1: halve the wall thickness, double the required mass. Reference rules mark M☉ and the observable universe's mass.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(.horizontal, LabSpacing.m)
    }

    private func massCurve() -> [ChartSeries] {
        let pts = stride(from: -35.0, through: 0.0, by: 0.25).map { ex -> (x: Double, y: Double) in
            let e = abs(StringTheoryMath.warpEnergy(R: radius, vOverC: vOverC, deltaThickness: pow(10, ex)))
            return (ex, e * Phys.c * Phys.c / Phys.G)
        }
        return [ChartSeries(name: "|m|(Δ)", color: LabPalette.accent(ThemeStore.shared.effectiveDark), points: pts)]
    }
}

private struct CausalityTool: View {
    @State private var distanceLy: Double = 10
    @State private var speed: Double = 2
    @State private var beta: Double = 0.9

    private var arrivalYears: Double {
        StringTheoryMath.ftlArrivalPrimeTime(distanceMeters: distanceLy * Phys.ly, ftlSpeedOverC: speed, observerBeta: beta) / Phys.Astro.year
    }
    private var ctc: Bool {
        StringTheoryMath.formsCTC(distanceMeters: distanceLy * Phys.ly, ftlSpeedOverC: speed, observerBeta: beta)
    }
    private var gamma: Double { 1 / sqrt(1 - beta * beta) }

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            ToolHeader(
                title: "Superluminal hop + boost",
                hint: "Arrival time in the boosted observer's frame; any FTL hop plus a large enough β closes a causal loop."
            )
            GlassCard(cornerRadius: 16) {
                ControlsPanel {
                    LabSlider(label: "Distance", value: $distanceLy, range: 1...100, step: 1, display: LabFmt.trimmed(distanceLy) + " ly")
                    LabSlider(label: "Signal speed", value: $speed, range: 0.5...10, step: 0.05, display: LabFmt.trimmed(speed) + " c")
                    LabSlider(label: "Observer boost β", value: $beta, range: 0.1...0.99, step: 0.01, display: LabFmt.trimmed(beta))
                }
                VStack(alignment: .leading, spacing: 2) {
                    ReadoutRow(
                        name: "Arrival time (prime frame)",
                        value: (arrivalYears >= 0 ? "+" : "") + LabFmt.num(arrivalYears) + " yr",
                        detail: arrivalYears < 0 ? "before departure in this frame" : nil
                    )
                    ReadoutRow(name: "γ = 1/√(1−β²)", value: LabFmt.num(gamma))
                    ReadoutRow(name: "Ship-frame travel time", value: LabFmt.num(distanceLy / speed) + " yr")
                }
                if ctc {
                    VerdictChip(verdict: .hot("formsCTC(): closed timelike curve — arrival precedes departure"))
                } else {
                    VerdictChip(verdict: .ok("Causal order preserved at this boost"))
                }
            }
            GlassCard(cornerRadius: 16) {
                MinkowskiDiagram(beta: beta, speed: speed)
                    .frame(height: 230)
                Text("Dashed: light cone t = ±x; violet: boosted simultaneity t = βx; solid: the signal worldline.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(.horizontal, LabSpacing.m)
    }
}

private struct MinkowskiDiagram: View {
    let beta: Double
    let speed: Double

    var body: some View {
        Canvas { ctx, size in
            let halfExt: Double = max(3, speed * 1.15)
            let scale = min(size.width, size.height) / 2 / (halfExt * 1.05)
            let ox = size.width / 2, oy = size.height / 2
            func ptX(_ x: Double) -> CGFloat { ox + CGFloat(x) * scale }
            func ptY(_ t: Double) -> CGFloat { oy - CGFloat(t) * scale }

            var grid = Path()
            grid.move(to: CGPoint(x: 8, y: ptY(0)))
            grid.addLine(to: CGPoint(x: size.width - 8, y: ptY(0)))
            grid.move(to: CGPoint(x: ptX(0), y: 8))
            grid.addLine(to: CGPoint(x: ptX(0), y: size.height - 8))
            ctx.stroke(grid, with: .color(.primary.opacity(0.4)), lineWidth: 1)

            var cone = Path()
            cone.move(to: CGPoint(x: ptX(-halfExt), y: ptY(-halfExt)))
            cone.addLine(to: CGPoint(x: ptX(halfExt), y: ptY(halfExt)))
            cone.move(to: CGPoint(x: ptX(-halfExt), y: ptY(halfExt)))
            cone.addLine(to: CGPoint(x: ptX(halfExt), y: ptY(-halfExt)))
            ctx.stroke(cone, with: .color(.secondary.opacity(0.6)), style: StrokeStyle(lineWidth: 1, dash: [5, 4]))

            var boost = Path()
            boost.move(to: CGPoint(x: ptX(-halfExt), y: ptY(-halfExt * beta)))
            boost.addLine(to: CGPoint(x: ptX(halfExt), y: ptY(halfExt * beta)))
            ctx.stroke(boost, with: .color(Color(red: 0.65, green: 0.6, blue: 1.0)), lineWidth: 1.4)

            let bigT = min(halfExt * 0.85, 1.0)
            let bigX = speed * bigT
            var world = Path()
            world.move(to: CGPoint(x: ptX(0), y: ptY(0)))
            world.addLine(to: CGPoint(x: ptX(bigX), y: ptY(bigT)))
            ctx.stroke(world, with: .color(LabPalette.hot(ThemeStore.shared.effectiveDark)), lineWidth: 2.2)

            for (x, t, label, color) in [(0.0, 0.0, "A", Color.primary), (bigX, bigT, "B", LabPalette.hot(ThemeStore.shared.effectiveDark))] {
                let dot = Path(ellipseIn: CGRect(x: ptX(x) - 3.5, y: ptY(t) - 3.5, width: 7, height: 7))
                ctx.fill(dot, with: .color(color))
                ctx.draw(Text(label).font(LabFont.mono(10, weight: .bold)).foregroundColor(color),
                         at: CGPoint(x: ptX(x) + 12, y: ptY(t) - 10))
            }
        }
    }
}
