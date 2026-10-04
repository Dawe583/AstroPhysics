import SwiftUI

struct TheoryMapView: View {
    @State private var ladderValue: Double = 4.1
    @State private var selectedNode: StarNode?

    private let marks: [(v: Double, label: String, sub: String, hot: Bool)] = [
        (v: -12, label: "10⁻³ eV", sub: "neutrino masses", hot: false),
        (v: 0, label: "1 GeV", sub: "proton", hot: false),
        (v: 2, label: "10² GeV", sub: "electroweak scale", hot: false),
        (v: 4.1, label: "10⁴ GeV", sub: "LHC, reached maximum", hot: true),
        (v: 16, label: "10¹⁶ GeV", sub: "grand unification", hot: false),
        (v: 18, label: "10¹⁸ GeV", sub: "string scale", hot: false),
        (v: 19.09, label: "1.2·10¹⁹ GeV", sub: "Planck energy", hot: true)
    ]

    private let timeline: [(String, String)] = [
        ("1968", "Veneziano — amplitude out of nowhere"),
        ("1970", "Nambu, Nielsen, Susskind — read it as a string"),
        ("1971", "Ramond; Neveu, Schwarz — fermions"),
        ("1972", "Lovelace; GGRT — D = 26, no-ghost theorem"),
        ("1976", "Gliozzi, Scherk, Olive — GSO projection"),
        ("1984", "Green, Schwarz — anomaly cancellation"),
        ("1985", "Gross et al. — heterotic string"),
        ("1995", "Witten — M-theory; Polchinski — D-branes"),
        ("1996", "Strominger, Vafa — black hole entropy"),
        ("1997", "Maldacena — AdS/CFT")
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.l) {
                energyLadder
                mTheoryStar
                timelineRow
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.top, LabSpacing.s)
            .padding(.bottom, LabSpacing.xl)
        }
        .navigationTitle("Theory Map")
    }

    private var energyLadder: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "Why it can't be measured", eyebrow: "energy ladder")
                Canvas { ctx, size in
                    drawLadder(size: size, context: ctx)
                }
                .frame(height: 130)
                VStack(spacing: 2) {
                    HStack {
                        Text("10⁻¹²")
                            .font(LabFont.mono(11))
                            .foregroundStyle(.secondary)
                        Spacer()
                        Text("log₁₀ E  ·  \(currentEra)")
                            .font(LabFont.mono(12, weight: .semibold))
                            .foregroundStyle(ladderValue > 4.1 ? LabPalette.hot(ThemeStore.shared.effectiveDark) : LabPalette.accent(ThemeStore.shared.effectiveDark))
                        Spacer()
                        Text("10¹⁹·⁶")
                            .font(LabFont.mono(11))
                            .foregroundStyle(.secondary)
                    }
                    Slider(value: $ladderValue, in: -12...19.6)
                }
                Text("15 orders of magnitude above the LHC's reach. A collider the size of the Milky Way would still fall short of the Planck energy.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var currentEra: String {
        let reached = marks.last { $0.v <= ladderValue }
        return reached.map { "reached \($0.sub)" } ?? "below neutrino masses"
    }

    private func drawLadder(size: CGSize, context ctx: GraphicsContext) {
        let lo = -12.0, hi = 19.6
        let x0: CGFloat = 8, x1 = size.width - 8
        let midY = size.height * 0.5
        func px(_ v: Double) -> CGFloat { x0 + CGFloat((v - lo) / (hi - lo)) * (x1 - x0) }

        var path = Path()
        path.move(to: CGPoint(x: x0, y: midY))
        path.addLine(to: CGPoint(x: x1, y: midY))
        ctx.stroke(path, with: .color(.primary.opacity(0.55)), lineWidth: 1.2)

        let gapRect = CGRect(x: px(4.1), y: midY - 22, width: px(19.09) - px(4.1), height: 44)
        ctx.fill(Path(gapRect), with: .color(LabPalette.hot(ThemeStore.shared.effectiveDark).opacity(0.08)))

        for mark in marks where mark.v <= ladderValue + 0.01 {
            let x = px(mark.v)
            var tick = Path()
            tick.move(to: CGPoint(x: x, y: midY - 7))
            tick.addLine(to: CGPoint(x: x, y: midY + 7))
            let color = mark.hot ? LabPalette.hot(ThemeStore.shared.effectiveDark) : Color.primary.opacity(0.75)
            ctx.stroke(tick, with: .color(color), lineWidth: mark.hot ? 2 : 1.2)
            let up = Int(abs(mark.v.rounded())) % 2 == 0
            let labelY: CGFloat = up ? midY - 30 : midY + 16
            ctx.draw(
                Text(mark.label).font(LabFont.mono(9.5, weight: .semibold)).foregroundColor(color),
                at: CGPoint(x: x, y: labelY)
            )
            ctx.draw(
                Text(mark.sub).font(.system(size: 8.5)).foregroundColor(.secondary),
                at: CGPoint(x: x, y: up ? labelY + 11 : labelY + 12)
            )
        }
        let cursorX = px(ladderValue)
        var cursor = Path()
        cursor.move(to: CGPoint(x: cursorX, y: midY - 14))
        cursor.addLine(to: CGPoint(x: cursorX, y: midY + 14))
        ctx.stroke(cursor, with: .color(LabPalette.accent(ThemeStore.shared.effectiveDark)), lineWidth: 2)
    }

    private var mTheoryStar: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "One theory in disguise", eyebrow: "M-theory star")
                Text("Five superstring theories are limiting cases of one structure. Tap any node.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                GeometryReader { geo in
                    let center = CGPoint(x: geo.size.width / 2, y: geo.size.height / 2)
                    let radius = min(geo.size.width, geo.size.height) / 2 - 34
                    ZStack {
                        Canvas { ctx, _ in
                            drawStar(center: center, radius: radius, context: ctx)
                        }
                        ForEach(StarNode.allCases) { node in
                            Button {
                                selectedNode = node
                            } label: {
                                Circle()
                                    .fill(Color.clear)
                                    .contentShape(Circle())
                                    .frame(width: 74, height: 74)
                            }
                            .buttonStyle(.plain)
                            .position(node.position(center: center, radius: radius))
                        }
                        VStack(spacing: 0) {
                            Text("M-theory")
                                .font(LabFont.display(17))
                            Text("11 dimensions · conjectural")
                                .font(LabFont.mono(9.5))
                                .foregroundStyle(.secondary)
                        }
                        .position(center)
                    }
                }
                .frame(height: 260)
            }
        }
        .popover(item: $selectedNode) { node in
            NodePopover(node: node)
                .presentationCompactAdaptationCompat()
        }
    }

    private func drawStar(center: CGPoint, radius: CGFloat, context ctx: GraphicsContext) {
        let nodes = StarNode.allCases
        let positions = nodes.map { $0.position(center: center, radius: radius) }
        for i in nodes.indices {
            for j in (i + 1)..<nodes.count {
                var edge = Path()
                edge.move(to: positions[i])
                edge.addLine(to: positions[j])
                ctx.stroke(edge, with: .color(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.35)), lineWidth: 1)
            }
            var spoke = Path()
            spoke.move(to: center)
            spoke.addLine(to: positions[i])
            ctx.stroke(spoke, with: .color(.primary.opacity(0.18)), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
        }
        for (i, p) in positions.enumerated() {
            let rect = CGRect(x: p.x - 31, y: p.y - 21, width: 62, height: 42)
            let shape = RoundedRectangle(cornerRadius: 9)
            let box = shape.path(in: rect)
            ctx.fill(box, with: .color(Color.primary.opacity(0.06)))
            ctx.stroke(box, with: .color(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.6)), lineWidth: 1)
            let name = Text(nodes[i].shortName)
                .font(LabFont.mono(10, weight: .bold))
                .foregroundColor(LabPalette.accent(ThemeStore.shared.effectiveDark))
            let sub = Text(nodes[i].subName)
                .font(.system(size: 7.5))
                .foregroundColor(.secondary)
            ctx.draw(name, at: CGPoint(x: p.x, y: p.y - 7))
            ctx.draw(sub, at: CGPoint(x: p.x, y: p.y + 6))
        }
    }

    private var timelineRow: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "Who actually built this", eyebrow: "timeline 1968–1997")
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: LabSpacing.s) {
                        ForEach(timeline.indices, id: \.self) { i in
                            VStack(alignment: .leading, spacing: 3) {
                                Text(timeline[i].0)
                                    .font(LabFont.mono(13, weight: .bold))
                                    .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                                Text(timeline[i].1)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                    .fixedSize(horizontal: false, vertical: true)
                                    .frame(width: 150, alignment: .topLeading)
                            }
                            .padding(10)
                            .background(RoundedRectangle(cornerRadius: 12).fill(Color.primary.opacity(0.05)))
                        }
                    }
                }
            }
        }
    }
}

private enum StarNode: String, CaseIterable, Identifiable {
    case iia, iib, typeI, hetSO32, hetE8E8

    var id: String { rawValue }

    var angleDegrees: Double {
        switch self {
        case .iia: 54
        case .iib: -54
        case .typeI: -90
        case .hetSO32: -126
        case .hetE8E8: 126
        }
    }

    var shortName: String {
        switch self {
        case .iia: "Type IIA"
        case .iib: "Type IIB"
        case .typeI: "Type I"
        case .hetSO32: "HO"
        case .hetE8E8: "HE"
        }
    }

    var subName: String {
        switch self {
        case .iia: "closed, non-chiral"
        case .iib: "closed, chiral"
        case .typeI: "open+closed SO(32)"
        case .hetSO32: "heterotic SO(32)"
        case .hetE8E8: "heterotic E₈×E₈"
        }
    }

    var title: String {
        switch self {
        case .iia: "Type IIA"
        case .iib: "Type IIB"
        case .typeI: "Type I"
        case .hetSO32: "Heterotic SO(32)"
        case .hetE8E8: "Heterotic E₈×E₈"
        }
    }

    var detail: String {
        switch self {
        case .iia: "Closed, non-chiral strings. Compactifying M-theory on a circle S¹ and taking the low-energy limit yields Type IIA supergravity; strong coupling grows an eleventh dimension."
        case .iib: "Closed, chiral strings with self-dual RR fields. Related to Type IIA by T-duality; orientifolding Ω produces Type I."
        case .typeI: "The only theory with unoriented open plus closed strings, gauge group SO(32). S-dual to the heterotic SO(32) string."
        case .hetSO32: "Left-movers bosonic (D = 26), right-movers super (D = 10); the 16 surplus dimensions compactified on the D16⁺ lattice give gauge group SO(32), dim 496."
        case .hetE8E8: "Same construction on the E₈⊕E₈ lattice, also dim 496. Hořava–Witten: M-theory on S¹/Z₂ gives this string at low energies."
        }
    }

    func position(center: CGPoint, radius: CGFloat) -> CGPoint {
        let a = angleDegrees * .pi / 180
        return CGPoint(x: center.x + radius * cos(a), y: center.y - radius * sin(a))
    }
}

private struct NodePopover: View {
    let node: StarNode

    var body: some View {
        VStack(alignment: .leading, spacing: LabSpacing.s) {
            Text(node.title)
                .font(LabFont.display(20))
            Text(node.detail)
                .font(.callout)
                .foregroundStyle(.secondary)
                .frame(width: 260, alignment: .leading)
        }
        .padding(LabSpacing.m)
    }
}

extension View {
    @ViewBuilder
    func presentationCompactAdaptationCompat() -> some View {
        #if os(iOS)
        presentationCompactAdaptation(.popover)
        #else
        self
        #endif
    }
}
