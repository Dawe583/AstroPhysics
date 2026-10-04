import SwiftUI

struct UniverseTimelineView: View {
    @State private var logSel: Double = 17.64
    @State private var playing = false

    private let lo = -43.0
    private let hi = 18.0
    private let epochs = UTData.epochs

    private var accent: Color { LabPalette.accent(ThemeStore.shared.effectiveDark) }
    private var hotCol: Color { LabPalette.hot(ThemeStore.shared.effectiveDark) }

    private var currentIdx: Int {
        var best = 0
        var bestD = Double.infinity
        for (i, e) in epochs.enumerated() {
            let d = abs(e.logT - logSel)
            if d < bestD { bestD = d; best = i }
        }
        return best
    }

    var body: some View {
        utBody {
            SectionHeader(title: "Universe Timeline", eyebrow: "13.8 billion years on one slider")
            HeroTiles(tiles: [
                StatTile(label: "Timescale span", value: "10⁻⁴³ s → 13.8 Gyr", note: "60 orders of magnitude on one axis", tone: .accent),
                StatTile(label: "Temperature span", value: "10³² K → 2.7255 K", note: "Planck fireball to relic CMB today", tone: .hot)
            ])
            controlsCard
            rulerCard
            chartCard
            utFootnote
        }
        .navigationTitle("Universe Timeline")
        .task(id: playing) { await runAutoplay() }
        .onDisappear { playing = false }
    }

    private func utBody<Content: View>(@ViewBuilder content: () -> Content) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                content()
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
    }

    private var epochCard: some View {
        let e = epochs[currentIdx]
        return VStack(alignment: .leading, spacing: LabSpacing.s) {
            HStack(alignment: .firstTextBaseline) {
                Text("EPOCH \(currentIdx + 1)/\(epochs.count)")
                    .font(LabFont.mono(10, weight: .semibold))
                    .tracking(1)
                    .foregroundStyle(.tertiary)
                Spacer()
                Text(sci(pow(10, e.logTK)) + " K")
                    .font(LabFont.mono(14, weight: .semibold))
                    .foregroundStyle(hotCol)
            }
            Text(e.name).font(LabFont.display(22))
            Text(UTData.timeText(e.logT))
                .font(LabFont.mono(15, weight: .semibold))
                .foregroundStyle(accent)
            Text(e.blurb)
                .font(LabFont.prose(13))
                .lineSpacing(2)
                .foregroundStyle(.secondary)
        }
    }

    private var controlsCard: some View {
        GlassCard {
            VStack(spacing: LabSpacing.s + 2) {
                HStack(alignment: .top, spacing: LabSpacing.m) {
                    VStack(spacing: 4) {
                        Text("now")
                            .font(LabFont.mono(9))
                            .foregroundStyle(.tertiary)
                        LogVSlider(value: $logSel, range: lo...hi)
                            .frame(height: 210)
                        Text("t = 0")
                            .font(LabFont.mono(9))
                            .foregroundStyle(.tertiary)
                    }
                    .frame(width: 44)
                    epochCard
                }
                HStack(spacing: LabSpacing.s) {
                    stepButton(icon: "chevron.left", disabled: playing || currentIdx == 0) {
                        logSel = epochs[max(currentIdx - 1, 0)].logT
                    }
                    Button {
                        playing.toggle()
                    } label: {
                        Label(playing ? "Stop" : "Auto-play", systemImage: playing ? "stop.fill" : "play.fill")
                            .font(LabFont.mono(12, weight: .semibold))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 7)
                            .background(Capsule().fill(accent.opacity(playing ? 0.22 : 0.13)))
                            .overlay(Capsule().strokeBorder(accent.opacity(0.4), lineWidth: 1))
                            .foregroundStyle(accent)
                    }
                    .buttonStyle(.plain)
                    stepButton(icon: "chevron.right", disabled: playing || currentIdx == epochs.count - 1) {
                        logSel = epochs[min(currentIdx + 1, epochs.count - 1)].logT
                    }
                    Spacer()
                    Text(UTData.timeText(logSel))
                        .font(LabFont.mono(11))
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private func stepButton(icon: String, disabled: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 13, weight: .bold))
                .frame(width: 30, height: 30)
                .background(Circle().fill(Color.primary.opacity(disabled ? 0.03 : 0.07)))
                .foregroundStyle(disabled ? Color.secondary.opacity(0.4) : Color.primary)
        }
        .buttonStyle(.plain)
        .disabled(disabled)
    }

    private var rulerCard: some View {
        GlassCard(cornerRadius: 16) {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                EpochRuler(epochs: epochs, selection: $logSel, range: lo...hi)
                Text("Ticks mark the 12 anchor epochs — tap the strip to jump.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private var chartCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                AstroCharts.LineChartView(
                    series: [AstroCharts.ChartSeries(
                        name: "T (K)",
                        color: hotCol,
                        points: epochs.map { (pow(10, $0.logT), pow(10, $0.logTK)) }
                    )],
                    logX: true,
                    logY: true,
                    xLabel: "t (s)",
                    yLabel: "T (K)",
                    markers: [(pow(10, logSel), epochs[currentIdx].name)],
                    height: 175
                )
                Text("Cooling curve: straight segments join the anchors on log–log axes; the dashed rule tracks your position.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private func runAutoplay() async {
        guard playing else { return }
        var i = min(currentIdx + 1, epochs.count - 1)
        while i < epochs.count {
            if Task.isCancelled { return }
            withAnimation(.easeInOut(duration: 0.35)) { logSel = epochs[i].logT }
            do {
                try await Task.sleep(nanoseconds: 2_200_000_000)
            } catch {
                return
            }
            i += 1
        }
        playing = false
    }

    private var utFootnote: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(ThemeStore.shared.effectiveDark))
                Text("Temperatures are radiation-scale anchors quoted from standard cosmology; the degenerate-era entry is a forward note pinned at 10¹⁸ s.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

struct CosmicEpoch: Identifiable {
    let name: String
    let logT: Double
    let logTK: Double
    let blurb: String

    var id: String { name }
}

private enum UTData {
    static let epochs: [CosmicEpoch] = [
        CosmicEpoch(name: "Planck era", logT: -43, logTK: 32,
                    blurb: "Quantum gravity rules near 10¹⁹ GeV; all four forces merged and spacetime itself is fuzzy."),
        CosmicEpoch(name: "Grand unification", logT: -36, logTK: 29,
                    blurb: "Strong and electroweak still one force at GUT energies; magnetic monopoles lurk in the vacuum."),
        CosmicEpoch(name: "Inflation ends", logT: -32, logTK: 27,
                    blurb: "Space stretched by ≥10²⁶ in a whisper of time; reheating showers the vacuum with particles."),
        CosmicEpoch(name: "Electroweak breaking", logT: -12, logTK: 15,
                    blurb: "The Higgs field switches on at ~100 GeV: W and Z gain mass and the weak force shortens its reach."),
        CosmicEpoch(name: "Quark confinement", logT: -6, logTK: 13,
                    blurb: "QCD binds quarks into protons and neutrons; nearly all antimatter annihilates away."),
        CosmicEpoch(name: "Nucleosynthesis", logT: 2.255, logTK: 9,
                    blurb: "Three minutes in: deuterium and helium fuse; about a quarter of all matter ends up helium."),
        CosmicEpoch(name: "Recombination · CMB", logT: 13.08, logTK: 3.479,
                    blurb: "At 380 kyr atoms neutralize and light streams free — the cosmic microwave background we still measure."),
        CosmicEpoch(name: "Dark ages", logT: 15.0, logTK: 2.2,
                    blurb: "No stars yet; neutral hydrogen absorbs everything and the universe goes dim."),
        CosmicEpoch(name: "First stars", logT: 15.5, logTK: 1.88,
                    blurb: "Population III stars ignite at ~100 Myr and begin re-ionizing the gas around them."),
        CosmicEpoch(name: "Galaxies assemble", logT: 16.5, logTK: 1.28,
                    blurb: "By ~1 Gyr hierarchical mergers build the first large galaxies while quasars blaze."),
        CosmicEpoch(name: "Today", logT: 17.64, logTK: 0.4355,
                    blurb: "13.8 Gyr on: the CMB has cooled to 2.7255 K and dark energy drives accelerating expansion."),
        CosmicEpoch(name: "Degenerate era", logT: 18.0, logTK: 0.2,
                    blurb: "Ahead: star formation fades by ~10¹⁴ yr, leaving white dwarfs, neutron stars and black holes — then evaporation.")
    ]

    static func timeText(_ logT: Double) -> String {
        let t = pow(10, logT)
        let yr = Phys.Astro.year
        switch t {
        case ..<1e-15: return sci(t) + " s"
        case ..<1e-12: return sci(t * 1e15) + " fs"
        case ..<1e-9: return sci(t * 1e12) + " ps"
        case ..<1e-6: return sci(t * 1e9) + " ns"
        case ..<1e-3: return sci(t * 1e6) + " µs"
        case ..<1: return sci(t * 1e3) + " ms"
        case ..<120: return numf(t, 2) + " s"
        case ..<7200: return numf(t / 60, 2) + " min"
        case ..<172800: return numf(t / 3600, 2) + " h"
        case ..<(2 * yr): return numf(t / 86400, 1) + " d"
        case ..<(1e3 * yr): return numf(t / yr, 2) + " yr"
        case ..<(1e6 * yr): return numf(t / (1e3 * yr), 2) + " kyr"
        case ..<(1e9 * yr): return numf(t / (1e6 * yr), 2) + " Myr"
        default: return numf(t / (1e9 * yr), 2) + " Gyr"
        }
    }
}

private struct HeroTiles: View {
    let tiles: [StatTile]

    var body: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: LabSpacing.s) {
            ForEach(tiles.indices, id: \.self) { i in tiles[i] }
        }
    }
}

private struct LogVSlider: View {
    @Binding var value: Double
    let range: ClosedRange<Double>
    private let accentCol = LabPalette.accent(ThemeStore.shared.effectiveDark)
    private let hotCol = LabPalette.hot(ThemeStore.shared.effectiveDark)

    var body: some View {
        GeometryReader { geo in
            let h = max(geo.size.height, 1)
            let span = range.upperBound - range.lowerBound
            let frac = CGFloat(min(max((value - range.lowerBound) / span, 0), 1))
            ZStack(alignment: .top) {
                Capsule().fill(Color.primary.opacity(0.12)).frame(width: 6)
                LinearGradient(colors: [hotCol, accentCol], startPoint: .top, endPoint: .bottom)
                    .mask(Capsule().frame(width: 6))
                    .frame(width: 6, height: (1 - frac) * h, alignment: .top)
                Circle()
                    .fill(accentCol)
                    .frame(width: 18, height: 18)
                    .overlay(Circle().strokeBorder(Color.white.opacity(0.7), lineWidth: 1.5))
                    .shadow(radius: 3)
                    .offset(y: max(0, min(h - 18, (1 - frac) * h - 9)))
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .contentShape(Rectangle())
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { g in
                        let f = 1 - min(max(g.location.y / h, 0), 1)
                        value = range.lowerBound + Double(f) * span
                    }
            )
        }
    }
}

private struct EpochRuler: View {
    let epochs: [CosmicEpoch]
    @Binding var selection: Double
    let range: ClosedRange<Double>

    private let pad: CGFloat = 14
    private static let decadeMarks: [Double] = [-43, -30, -20, -10, 0, 10]

    var body: some View {
        GeometryReader { geo in
            let w = max(geo.size.width - 2 * pad, 1)
            let h = geo.size.height
            let span = range.upperBound - range.lowerBound
            let xpos: (Double) -> CGFloat = { pad + CGFloat(($0 - range.lowerBound) / span) * w }
            Canvas { ctx, size in
                let y = h * 0.38
                var track = Path()
                track.move(to: CGPoint(x: pad, y: y))
                track.addLine(to: CGPoint(x: size.width - pad, y: y))
                ctx.stroke(track, with: .color(.primary.opacity(0.18)), lineWidth: 2)

                for e in epochs {
                    let x = xpos(e.logT)
                    var tick = Path()
                    tick.move(to: CGPoint(x: x, y: y - 5))
                    tick.addLine(to: CGPoint(x: x, y: y + 5))
                    ctx.stroke(tick, with: .color(.primary.opacity(0.30)), lineWidth: 1)
                    ctx.fill(Path(ellipseIn: CGRect(x: x - 2.5, y: y - 2.5, width: 5, height: 5)), with: .color(.secondary))
                }

                for m in Self.decadeMarks {
                    let x = xpos(m)
                    ctx.draw(
                        Text("10" + astroSuperscript(Int(m))).font(LabFont.mono(8.5)).foregroundStyle(.tertiary),
                        at: CGPoint(x: x, y: y + 16)
                    )
                }

                let cx = xpos(selection)
                var playhead = Path()
                playhead.move(to: CGPoint(x: cx, y: y - 12))
                playhead.addLine(to: CGPoint(x: cx, y: y + 12))
                let accentCol = LabPalette.accent(ThemeStore.shared.effectiveDark)
                ctx.stroke(playhead, with: .color(accentCol), lineWidth: 2.5)
                ctx.fill(Path(ellipseIn: CGRect(x: cx - 4, y: y - 4, width: 8, height: 8)), with: .color(accentCol))
            }
            .contentShape(Rectangle())
            .gesture(
                SpatialTapGesture().onEnded { v in
                    let f = min(max((v.location.x - pad) / w, 0), 1)
                    selection = range.lowerBound + Double(f) * span
                }
            )
        }
        .frame(height: 58)
    }
}
