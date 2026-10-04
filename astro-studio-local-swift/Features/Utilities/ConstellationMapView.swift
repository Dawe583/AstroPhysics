import SwiftUI

struct ConstellationSim {
    struct Point {
        var x = 0.0, y = 0.0, vx = 0.0, vy = 0.0
    }
    private(set) var points: [Point]
    private(set) var edgeIndices: [(Int, Int)]

    init(nodeCount: Int, categories: [ConceptCat], edges: [(Int, Int)]) {
        edgeIndices = edges
        var rng: UInt64 = 20_260_823
        func rand() -> Double {
            rng = (rng &+ 0x6D2B79F5) & 0xFFFF_FFFF
            var t = rng
            t = ((t ^ (t >> 15)) &* (t | 1)) & 0xFFFF_FFFF
            t = ((t &+ (((t ^ (t >> 7)) &* (t | 61)) & 0xFFFF_FFFF)) ^ t) & 0xFFFF_FFFF
            return Double((t ^ (t >> 14)) & 0xFFFF_FFFF) / 4294967296.0
        }
        var seeded: [Point] = []
        seeded.reserveCapacity(nodeCount)
        for i in 0..<nodeCount {
            let ci = Double(ConceptCat.allCases.firstIndex(of: categories[i]) ?? 0)
            let ang = ci / 5 * 2 * .pi + (Double(i % 7) / 7 - 0.5) * 0.72 + rand() * 0.1
            let rad = 120 + rand() * 130
            seeded.append(Point(x: cos(ang) * rad, y: sin(ang) * rad * 0.78))
        }
        points = seeded
        settle(steps: 220)
    }

    mutating func step(temp: Double, pinned: Int? = nil) {
        let rest = 84.0, cap = 40.0, cutoff = 210.0, spring = 0.02, grav = 0.0032, damp = 0.85
        let n = points.count
        for i in 0..<n {
            for j in (i + 1)..<n {
                var dx = points[i].x - points[j].x, dy = points[i].y - points[j].y
                var d = (dx * dx + dy * dy).squareRoot()
                if d < 0.5 { dx = 0.3; dy = 0.3; d = 0.4243 }
                guard d < cutoff else { continue }
                let f = min(rest * rest / d, cap), ux = dx / d * f, uy = dy / d * f
                points[i].vx += ux; points[i].vy += uy
                points[j].vx -= ux; points[j].vy -= uy
            }
        }
        for e in edgeIndices {
            let dx = points[e.1].x - points[e.0].x, dy = points[e.1].y - points[e.0].y
            let d = max((dx * dx + dy * dy).squareRoot(), 1e-3)
            let f = (d - rest) * spring, ux = dx / d * f, uy = dy / d * f
            points[e.0].vx += ux; points[e.0].vy += uy
            points[e.1].vx -= ux; points[e.1].vy -= uy
        }
        for i in 0..<n {
            points[i].vx = (points[i].vx - points[i].x * grav) * damp
            points[i].vy = (points[i].vy - points[i].y * grav) * damp
            guard i != pinned else { continue }
            let speed = (points[i].vx * points[i].vx + points[i].vy * points[i].vy).squareRoot()
            if speed > 1e-9 {
                let lim = min(speed, temp)
                points[i].x += points[i].vx / speed * lim
                points[i].y += points[i].vy / speed * lim
            }
        }
    }

    mutating func settle(steps: Int) {
        for k in 0..<steps { step(temp: 16 * (1 - Double(k) / Double(steps)) + 1.2) }
    }

    mutating func dragNode(_ i: Int, toX x: Double, toY y: Double) {
        points[i].x = x; points[i].y = y
        points[i].vx = 0; points[i].vy = 0
        for _ in 0..<3 { step(temp: 4, pinned: i) }
    }
}

private struct MapTransform {
    let s: CGFloat, ox: CGFloat, oy: CGFloat
    func screen(_ p: ConstellationSim.Point) -> CGPoint { CGPoint(x: p.x * s + ox, y: p.y * s + oy) }
    func worldX(_ x: CGFloat) -> Double { Double((x - ox) / s) }
    func worldY(_ y: CGFloat) -> Double { Double((y - oy) / s) }
}

struct ConstellationMapView: View {
    @Environment(\.colorScheme) private var scheme
    @State private var sim: ConstellationSim
    @State private var hidden: Set<ConceptCat> = []
    @State private var selectedID: String?
    @State private var zoom: CGFloat = 1
    @State private var pan: CGSize = .zero
    @State private var panBase: CGSize = .zero
    @State private var grabbedIndex: Int?
    @State private var lastMagnification: CGFloat = 1
    @State private var lastDragEnd = Date.distantPast
    private let nodes = ConceptData.nodes
    init() {
        _sim = State(initialValue: ConstellationSim(
            nodeCount: ConceptData.nodes.count, categories: ConceptData.nodes.map(\.category), edges: ConceptData.pairs))
    }
    private func isVisible(_ n: ConceptNode) -> Bool { !hidden.contains(n.category) }
    private func degrees() -> [Int] {
        var d = [Int](repeating: 0, count: nodes.count)
        for e in ConceptData.pairs { d[e.0] += 1; d[e.1] += 1 }
        return d
    }
    private func transform(in size: CGSize) -> MapTransform {
        let xs = sim.points.map(\.x), ys = sim.points.map(\.y)
        let x0 = xs.min() ?? 0, x1 = xs.max() ?? 1, y0 = ys.min() ?? 0, y1 = ys.max() ?? 1
        let base = max(min((size.width - 120) / max(x1 - x0, 1), (size.height - 130) / max(y1 - y0, 1), 1.5), 0.3)
        let s = base * zoom
        return MapTransform(s: s, ox: size.width / 2 - (x0 + x1) / 2 * s + pan.width,
                            oy: size.height / 2 - (y0 + y1) / 2 * s + pan.height)
    }
    private func hitTest(_ pt: CGPoint, tf: MapTransform) -> Int? {
        var best: Int?, bestD: CGFloat = 18
        for (i, n) in nodes.enumerated() where isVisible(n) {
            let sp = tf.screen(sim.points[i])
            let d = hypot(pt.x - sp.x, pt.y - sp.y)
            if d < bestD { bestD = d; best = i }
        }
        return best
    }
    var body: some View {
        ZStack {
            DeepSpaceBackground()
            ScrollView {
                VStack(alignment: .leading, spacing: LabSpacing.m) {
                    SectionHeader(title: "Theory Constellation", eyebrow: "\(nodes.count) concepts · \(ConceptData.edges.count) links")
                    chips
                    mapBlock
                    legend
                }
                .padding(.horizontal, LabSpacing.m)
                .padding(.vertical, LabSpacing.l)
            }
        }
        .navigationTitle("Constellation")
    }
    private var chips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: LabSpacing.xs) {
                ForEach(ConceptCat.allCases) { cat in
                    Button {
                        Haptics.tap()
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.8)) {
                            if hidden.contains(cat) { hidden.remove(cat) }
                            else if hidden.count < ConceptCat.allCases.count - 1 { hidden.insert(cat) }
                        }
                    } label: {
                        HStack(spacing: 5) {
                            Circle().fill(cat.color(scheme == .dark)).frame(width: 7, height: 7)
                            Text(cat.label.uppercased()).font(LabFont.mono(9.5, weight: .semibold)).tracking(0.6)
                        }
                        .padding(.horizontal, 10).padding(.vertical, 6)
                        .background(Capsule().fill(Color.primary.opacity(hidden.contains(cat) ? 0.02 : 0.06)))
                        .overlay(Capsule().strokeBorder(Color.primary.opacity(hidden.contains(cat) ? 0.08 : 0.18), lineWidth: 1))
                        .opacity(hidden.contains(cat) ? 0.45 : 1)
                    }
                    .buttonStyle(.borderless)
                }
            }
        }
    }
    private var mapBlock: some View {
        GeometryReader { geo in
            canvasWithGestures(size: geo.size)
        }
        .frame(height: 480)
        .overlay(alignment: .topTrailing) { resetButton.padding(10) }
        .overlay(alignment: .bottomLeading) { popover.padding(12) }
        .clipped()
        .glassSurface(in: RoundedRectangle(cornerRadius: 20))
    }
    private func canvasWithGestures(size: CGSize) -> some View {
        Canvas { ctx, _ in draw(into: &ctx, size: size) }
            .frame(width: size.width, height: size.height)
            .contentShape(Rectangle())
            .gesture(
                DragGesture(minimumDistance: 4)
                    .onChanged { v in
                        let tf = transform(in: size)
                        if grabbedIndex == nil {
                            grabbedIndex = hitTest(v.startLocation, tf: tf)
                            panBase = pan
                        }
                        if let i = grabbedIndex {
                            sim.dragNode(i, toX: tf.worldX(v.location.x), toY: tf.worldY(v.location.y))
                        } else {
                            pan = CGSize(width: panBase.width + v.translation.width,
                                         height: panBase.height + v.translation.height)
                        }
                    }
                    .onEnded { _ in
                        grabbedIndex = nil
                        lastDragEnd = Date()
                    }
            )
            .simultaneousGesture(SpatialTapGesture().onEnded { v in tapSelect(at: v.location, size: size) })
            .simultaneousGesture(
                MagnificationGesture()
                    .onChanged { value in
                        let delta = value / max(lastMagnification, 0.0001)
                        lastMagnification = value
                        zoom = min(max(zoom * delta, 0.6), 2.4)
                    }
                    .onEnded { _ in lastMagnification = 1 }
            )
    }
    private func tapSelect(at pt: CGPoint, size: CGSize) {
        guard Date().timeIntervalSince(lastDragEnd) > 0.25 else { return }
        if let i = hitTest(pt, tf: transform(in: size)) {
            selectedID = nodes[i].id
            Haptics.tap()
        } else {
            selectedID = nil
        }
    }
    private var resetButton: some View {
        Button {
            withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                zoom = 1; pan = .zero; selectedID = nil
            }
        } label: {
            Image(systemName: "arrow.counterclockwise")
                .font(.system(size: 12, weight: .bold))
                .frame(width: 30, height: 30)
                .background(Circle().fill(.ultraThinMaterial))
                .foregroundStyle(.secondary)
        }
        .buttonStyle(.borderless)
    }
    private var popover: some View {
        Group {
            if let sel = nodes.first(where: { $0.id == selectedID }) {
                GlassCard(cornerRadius: 14) {
                    VStack(alignment: .leading, spacing: 5) {
                        HStack(spacing: 7) {
                            Circle().fill(sel.category.color(scheme == .dark)).frame(width: 8, height: 8)
                            Text(sel.label).font(.callout.weight(.semibold)).lineLimit(2)
                            Spacer()
                            Button { selectedID = nil } label: {
                                Image(systemName: "xmark").font(.system(size: 10, weight: .bold)).foregroundStyle(.tertiary)
                            }
                            .buttonStyle(.borderless)
                        }
                        Text("\(sel.category.label) · \(sel.era)")
                            .font(LabFont.mono(9.5, weight: .semibold)).tracking(0.6).foregroundStyle(.secondary)
                        Text(sel.desc).font(.caption).foregroundStyle(.secondary)
                        Text("LINKS · " + neighbors(of: sel.id).map(\.label).joined(separator: " · "))
                            .font(LabFont.mono(9)).foregroundStyle(.tertiary)
                    }
                }
                .frame(width: 272)
                .transition(.scale(scale: 0.96, anchor: .bottomLeading).combined(with: .opacity))
            }
        }
        .animation(.spring(response: 0.3, dampingFraction: 0.85), value: selectedID)
    }
    private func neighbors(of id: String) -> [ConceptNode] {
        ConceptData.edges.compactMap { e in
            let other = e.a == id ? e.b : (e.b == id ? e.a : nil)
            return other.flatMap { o in nodes.first { $0.id == o } }
        }
    }
    private var legend: some View {
        HStack(spacing: LabSpacing.s) {
            ForEach(ConceptCat.allCases) { cat in
                HStack(spacing: 4) {
                    Circle().fill(cat.color(scheme == .dark)).frame(width: 6, height: 6)
                    Text(cat.label).font(LabFont.mono(9)).foregroundStyle(.secondary)
                }
            }
            Spacer()
            Text("drag node · tap card · pinch zoom").font(LabFont.mono(9)).tracking(0.5).foregroundStyle(.tertiary)
        }
    }
    private func draw(into ctx: inout GraphicsContext, size: CGSize) {
        let dark = scheme == .dark
        let tf = transform(in: size)
        let deg = degrees()
        for (ia, ib) in ConceptData.pairs {
            guard isVisible(nodes[ia]), isVisible(nodes[ib]) else { continue }
            var path = Path()
            path.move(to: tf.screen(sim.points[ia]))
            path.addLine(to: tf.screen(sim.points[ib]))
            let lit = selectedID == nodes[ia].id || selectedID == nodes[ib].id
            ctx.stroke(path, with: .color(nodes[ia].category.color(dark).opacity(lit ? 0.9 : 0.26)),
                       lineWidth: lit ? 1.6 : 0.9)
        }
        for (i, n) in nodes.enumerated() where isVisible(n) {
            let p = tf.screen(sim.points[i])
            let r = 4.2 + CGFloat(min(deg[i], 8)) * 0.62
            let col = n.category.color(dark)
            let glow = GraphicsContext.Shading.radialGradient(
                Gradient(colors: [col.opacity(0.4), .clear]), center: p, startRadius: 0, endRadius: r * 3.2)
            ctx.fill(Path(ellipseIn: CGRect(x: p.x - r * 3.2, y: p.y - r * 3.2, width: r * 6.4, height: r * 6.4)), with: glow)
            ctx.fill(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: r * 2, height: r * 2)), with: .color(col))
            ctx.stroke(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: r * 2, height: r * 2)),
                       with: .color(Color.white.opacity(0.55)), lineWidth: 1)
            if selectedID == n.id {
                ctx.stroke(Path(ellipseIn: CGRect(x: p.x - r - 4, y: p.y - r - 4, width: (r + 4) * 2, height: (r + 4) * 2)),
                           with: .color(col.opacity(0.9)), lineWidth: 1.4)
            }
        }
        for (i, n) in nodes.enumerated() where isVisible(n) {
            let p = tf.screen(sim.points[i])
            let r = 4.2 + CGFloat(min(deg[i], 8)) * 0.62
            ctx.draw(Text(n.label).font(LabFont.mono(9))
                .foregroundColor(selectedID == n.id ? n.category.color(dark) : Color.primary.opacity(0.72)),
                at: CGPoint(x: p.x, y: p.y + r + 10))
        }
    }
}