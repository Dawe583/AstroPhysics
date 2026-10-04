import SwiftUI

private typealias ParamSlider = AstroCharts.ParamSlider
private typealias Panel = AstroCharts.ControlsPanel

struct SolarBody: Identifiable, Hashable {
        let name: String
        let massKg: Double
        let radiusKm: Double
        let semiMajorAU: Double
        let dayHours: Double
        let yearDays: Double
        let retrograde: Bool

        var id: String { name }
    var surfaceG: Double { Phys.G * massKg / pow(radiusKm * 1000, 2) }
    var escapeKmS: Double { sqrt(2 * Phys.G * massKg / (radiusKm * 1000)) / 1000 }
}

struct SolarSystemView: View {
    enum Metric: String, CaseIterable, Identifiable {
        case gravity = "Surface g"
        case escape = "Escape speed"
        var id: String { rawValue }
    }

    @State private var selected: SolarBody?
    @State private var metric: Metric = .gravity
    @State private var weightKg: Double = 70
    @State private var weightIdx = 3

    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }

    private let bodies: [SolarBody] = [
        SolarBody(name: "Sun", massKg: 1.9885e30, radiusKm: 695_700, semiMajorAU: 0, dayHours: 609.12, yearDays: 0, retrograde: false),
        SolarBody(name: "Mercury", massKg: 3.3011e23, radiusKm: 2439.7, semiMajorAU: 0.387, dayHours: 1407.6, yearDays: 87.97, retrograde: false),
        SolarBody(name: "Venus", massKg: 4.8675e24, radiusKm: 6051.8, semiMajorAU: 0.723, dayHours: 5832.5, yearDays: 224.7, retrograde: true),
        SolarBody(name: "Earth", massKg: 5.9722e24, radiusKm: 6371.0, semiMajorAU: 1.000, dayHours: 23.93, yearDays: 365.25, retrograde: false),
        SolarBody(name: "Moon", massKg: 7.342e22, radiusKm: 1737.4, semiMajorAU: 0.00257, dayHours: 708.7, yearDays: 27.32, retrograde: false),
        SolarBody(name: "Mars", massKg: 6.4171e23, radiusKm: 3389.5, semiMajorAU: 1.524, dayHours: 24.62, yearDays: 687.0, retrograde: false),
        SolarBody(name: "Jupiter", massKg: 1.8982e27, radiusKm: 69_911, semiMajorAU: 5.203, dayHours: 9.93, yearDays: 4332.6, retrograde: false),
        SolarBody(name: "Saturn", massKg: 5.6834e26, radiusKm: 58_232, semiMajorAU: 9.537, dayHours: 10.66, yearDays: 10_759, retrograde: false),
        SolarBody(name: "Uranus", massKg: 8.6810e25, radiusKm: 25_362, semiMajorAU: 19.19, dayHours: 17.24, yearDays: 30_689, retrograde: true),
        SolarBody(name: "Neptune", massKg: 1.02413e26, radiusKm: 24_622, semiMajorAU: 30.07, dayHours: 16.11, yearDays: 60_182, retrograde: false)
    ]

    private func tone(_ i: Int) -> Color {
        switch i % 4 {
        case 0: LabPalette.accent(dark)
        case 1: LabPalette.ok(dark)
        case 2: LabPalette.warn(dark)
        default: LabPalette.hot(dark)
        }
    }

    private var metricValues: [(world: SolarBody, value: Double)] {
        bodies.map {
            ($0, metric == .gravity ? $0.surfaceG : $0.escapeKmS)
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Solar System Bench", eyebrow: "10 worlds · Newtonian surface stats")
                worldChips
                comparisonCard
                weightCard
                footnoteCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Solar System")
        .sheet(item: $selected) { b in BodyDetailSheet(world: b) }
    }

    private var worldChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(Array(bodies.enumerated()), id: \.element.id) { i, b in
                    Button {
                        selected = b
                    } label: {
                        HStack(spacing: 6) {
                            Circle().fill(tone(i)).frame(width: 8, height: 8)
                            Text(b.name).font(LabFont.mono(12)).foregroundStyle(.primary)
                        }
                        .padding(.horizontal, 11).padding(.vertical, 7)
                        .background(Capsule().fill(tone(i).opacity(0.13)))
                        .overlay(Capsule().strokeBorder(tone(i).opacity(0.32), lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var logBounds: (lo: Double, hi: Double) {
        let vals = metricValues.map { $0.value }
        let logs = vals.map { log10($0) }
        return (logs.min()! - 0.05, logs.max()! + 0.05)
    }

    private var comparisonCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                HStack {
                    cardHeader(icon: "chart.bar.fill", title: "Gravity League", subtitle: "log scale · computed from M and R")
                    Spacer()
                    Picker("Metric", selection: $metric) {
                        ForEach(Metric.allCases) { m in
                            Text(m.rawValue).font(LabFont.mono(11)).tag(m)
                        }
                    }
                    .pickerStyle(.segmented)
                    .frame(width: 210)
                }
                VStack(alignment: .leading, spacing: 7) {
                    ForEach(Array(metricValues.enumerated()), id: \.element.world.id) { i, row in
                        barRow(index: i, world: row.world, value: row.value)
                    }
                }
                Text(metric == .gravity ? "g in m/s²" : "v_esc in km/s")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private func barRow(index: Int, world: SolarBody, value: Double) -> some View {
        let b = logBounds
        let frac = CGFloat(min(max((log10(value) - b.lo) / (b.hi - b.lo), 0.04), 1))
        return HStack(spacing: 8) {
            Text(world.name)
                .font(LabFont.mono(11))
                .frame(width: 58, alignment: .leading)
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Color.primary.opacity(0.07))
                    Capsule().fill(tone(index)).frame(width: max(frac * geo.size.width, 6))
                }
            }
            .frame(height: 14)
            Text(numf(value, value < 10 ? 2 : 1))
                .font(LabFont.mono(11, weight: .semibold))
                .monospacedDigit()
                .frame(width: 52, alignment: .trailing)
        }
    }

    private var weightBody: SolarBody { bodies[weightIdx] }

    private var weightCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                HStack {
                    cardHeader(icon: "figure.stand", title: "Weight on Another World", subtitle: "W = m·g · feel = m·g/9.807")
                    Spacer()
                    Picker("World", selection: $weightIdx) {
                        ForEach(Array(bodies.enumerated()), id: \.element.id) { i, b in
                            Text(b.name).font(LabFont.mono(11)).tag(i)
                        }
                    }
                    .pickerStyle(.menu)
                }
                Panel {
                    ParamSlider(label: "Your mass", value: $weightKg, range: 1...200, step: 1, format: { numf($0, 0) + " kg" })
                }
                VStack(alignment: .leading, spacing: 0) {
                    ReadoutRow(name: "Surface gravity \(weightBody.name)", value: numf(weightBody.surfaceG, 2) + " m/s²", detail: "×" + numf(weightBody.surfaceG / 9.80665, 2) + " Earth")
                    ReadoutRow(name: "Your weight there", value: sci(weightKg * weightBody.surfaceG) + " N", detail: "feels like " + numf(weightKg * weightBody.surfaceG / 9.80665, 1) + " kg")
                    ReadoutRow(name: "Jump height vs Earth", value: "×" + numf(9.80665 / weightBody.surfaceG, 2), detail: "same legs, lower g")
                }
            }
        }
    }

    private var footnoteCard: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(dark))
                Text("Masses and radii from NASA planetary fact sheets; g and v_esc derived via Newtonian formulas. Rotation periods are sidereal; Venus and Uranus spin retrograde.")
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

private struct BodyDetailSheet: View {
    let world: SolarBody
    @Environment(\.dismiss) private var dismiss
    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                Capsule().fill(Color.primary.opacity(0.2)).frame(width: 36, height: 4).frame(maxWidth: .infinity)
                header
                GlassCard {
                    VStack(alignment: .leading, spacing: 0) {
                        ReadoutRow(name: "Mass", value: sci(world.massKg) + " kg")
                        ReadoutRow(name: "Mean radius", value: numf(world.radiusKm, 1) + " km")
                        ReadoutRow(name: "Orbit a", value: orbitText, detail: "semi-major axis")
                        ReadoutRow(name: "Surface gravity", value: numf(world.surfaceG, 2) + " m/s²", detail: "×" + numf(world.surfaceG / 9.80665, 2) + " Earth")
                        ReadoutRow(name: "Escape speed", value: numf(world.escapeKmS, 1) + " km/s", detail: "√(2GM/R)")
                        ReadoutRow(name: "Sidereal day", value: numf(world.dayHours, 2) + " h" + (world.retrograde ? " ↺" : ""), detail: world.retrograde ? "retrograde rotation" : nil)
                        ReadoutRow(name: "Year", value: yearText, detail: "orbital period")
                    }
                }
                GlassCard(cornerRadius: 14) {
                    HStack(alignment: .top, spacing: 8) {
                        Image(systemName: "atom").foregroundStyle(accent)
                        Text("Escape ×√2 rule: doubling a world's radius at fixed mass only buys √2 more escape speed — why gas giants hold hydrogen.")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .padding(LabSpacing.m)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .presentationDetents([.medium, .large])
    }

    private var header: some View {
        HStack(alignment: .firstTextBaseline, spacing: 12) {
            Text(String(world.name.prefix(2)))
                .font(LabFont.display(30))
                .foregroundStyle(accent)
            Text(world.name).font(LabFont.display(26))
            Spacer()
            Button {
                dismiss()
            } label: {
                Image(systemName: "xmark.circle.fill").font(.title3).foregroundStyle(.tertiary)
            }
            .buttonStyle(.plain)
        }
    }

    private var orbitText: String {
        if world.semiMajorAU == 0 { return "—" }
        return world.semiMajorAU >= 0.01 ? numf(world.semiMajorAU, 3) + " AU" : sci(world.semiMajorAU * Phys.AU / 1000) + " km"
    }

    private var yearText: String {
        if world.yearDays == 0 { return "—" }
        return world.yearDays >= 800 ? numf(world.yearDays / 365.25, 2) + " yr" : numf(world.yearDays, 2) + " d"
    }
}
