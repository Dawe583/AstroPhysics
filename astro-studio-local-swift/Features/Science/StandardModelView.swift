import SwiftUI

struct StandardModelView: View {
    @State private var selected: SMParticle?
    private let dark = ThemeStore.shared.effectiveDark

    private var accent: Color { LabPalette.accent(dark) }
    private var hot: Color { LabPalette.hot(dark) }
    private var ok: Color { LabPalette.ok(dark) }
    private var violet: Color { Color(red: 0.65, green: 0.6, blue: 1.0) }

    private var columns: [SMColumn] {
        [
            SMColumn(title: "Quarks", sub: "6 flavors · color charge", kind: .quark, items: SMData.particles.filter { $0.kind == .quark }),
            SMColumn(title: "Leptons", sub: "3 charged + 3 ν", kind: .lepton, items: SMData.particles.filter { $0.kind == .lepton }),
            SMColumn(title: "Gauge bosons", sub: "force carriers", kind: .gauge, items: SMData.particles.filter { $0.kind == .gauge }),
            SMColumn(title: "Scalar", sub: "the odd one out", kind: .scalar, items: SMData.particles.filter { $0.kind == .scalar })
        ]
    }

    var body: some View {
        smBody {
            SectionHeader(title: "Standard Model", eyebrow: "17 particles · 19 free parameters")
            ProseCard(
                text: "Verdict first: seventeen particles, three generations, and not one confirmed experiment missed in fifty years — the Standard Model is the most battle-tested theory in physics. Quarks and leptons trade forces through gauge bosons, while one scalar field finishes the bookkeeping by handing everything its mass. Gravity alone stays outside the frame."
            )
            columnGrid
            detailCard
            statGrid
            smFootnote
        }
        .navigationTitle("Standard Model")
    }

    private func smBody<Content: View>(@ViewBuilder content: () -> Content) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                content()
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
    }

    private var columnGrid: some View {
        Group {
            if isCompact {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    ForEach(columns.indices, id: \.self) { i in columnCard(columns[i]) }
                }
            } else {
                HStack(alignment: .top, spacing: LabSpacing.s) {
                    ForEach(columns.indices, id: \.self) { i in
                        columnCard(columns[i]).frame(maxWidth: .infinity)
                    }
                }
            }
        }
    }

    private var isCompact: Bool {
        horizontalSizeClass == .compact && !isMacLike
    }

    @Environment(\.horizontalSizeClass) private var horizontalSizeClass

    private var isMacLike: Bool {
        #if targetEnvironment(macCatalyst)
        return true
        #else
        return ProcessInfo.processInfo.isiOSAppOnMac
        #endif
    }

    private func columnCard(_ col: SMColumn) -> some View {
        let tint = kindColor(col.kind)
        return GlassCard(cornerRadius: 16) {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                VStack(alignment: .leading, spacing: 1) {
                    Text(col.title.uppercased())
                        .font(LabFont.mono(11, weight: .semibold))
                        .tracking(1)
                        .foregroundStyle(tint)
                    Text(col.sub).font(.caption2).foregroundStyle(.tertiary)
                }
                ForEach(col.items) { p in particleTile(p) }
            }
        }
    }

    private func particleTile(_ p: SMParticle) -> some View {
        let tint = kindColor(p.kind)
        let active = selected?.id == p.id
        return Button {
            withAnimation(.easeOut(duration: 0.18)) { selected = p }
        } label: {
            HStack(spacing: 10) {
                Text(p.symbol)
                    .font(LabFont.display(20))
                    .foregroundStyle(active ? tint : .primary)
                    .frame(width: 36, alignment: .leading)
                VStack(alignment: .leading, spacing: 1) {
                    Text(p.name)
                        .font(.callout.weight(.semibold))
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                    Text(p.massText)
                        .font(LabFont.mono(11))
                        .foregroundStyle(.secondary)
                }
                Spacer(minLength: 4)
                Circle()
                    .fill(active ? tint : Color.clear)
                    .frame(width: 6, height: 6)
            }
            .padding(9)
            .background(RoundedRectangle(cornerRadius: 11).fill(active ? tint.opacity(0.14) : Color.primary.opacity(0.05)))
            .overlay(RoundedRectangle(cornerRadius: 11).strokeBorder(active ? tint.opacity(0.55) : Color.primary.opacity(0.08), lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    @ViewBuilder
    private var detailCard: some View {
        if let p = selected {
            let tint = kindColor(p.kind)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    HStack(spacing: 12) {
                        Text(p.symbol)
                            .font(LabFont.display(30))
                            .foregroundStyle(tint)
                            .frame(width: 56, height: 56)
                            .background(RoundedRectangle(cornerRadius: 14).fill(tint.opacity(0.16)))
                            .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(tint.opacity(0.4), lineWidth: 1))
                        VStack(alignment: .leading, spacing: 2) {
                            Text(p.name).font(LabFont.display(20))
                            Text(kindLabel(p.kind)).font(LabFont.mono(11)).foregroundStyle(.secondary)
                        }
                        Spacer()
                    }
                    HStack(spacing: 8) {
                        chip("Q \(p.charge)e")
                        chip("spin \(p.spin)")
                        if p.generation > 0 { chip("gen \(p.generation)") }
                    }
                    VStack(alignment: .leading, spacing: 0) {
                        ReadoutRow(name: "Mass (MeV/c²)", value: mevText(p))
                        ReadoutRow(name: "Mass (GeV/c²)", value: gevText(p))
                    }
                    Text(p.compare)
                        .font(LabFont.prose(13))
                        .lineSpacing(2)
                        .foregroundStyle(.secondary)
                }
            }
        } else {
            GlassCard(cornerRadius: 16) {
                HStack(spacing: 8) {
                    Image(systemName: "hand.tap").foregroundStyle(accent)
                    Text("Tap any particle to inspect mass in MeV/GeV, charge, spin, and its claim to fame.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private var statGrid: some View {
        Group {
            if isCompact {
                VStack(spacing: LabSpacing.s) {
                    StatTile(label: "Heaviest known", value: "top quark 172.7 GeV", note: "~175 protons; decays in 5×10⁻²⁵ s before binding", tone: .hot)
                    StatTile(label: "Exactly massless", value: "γ, g", note: "Gauge symmetry forbids rest mass; ν < 1 eV on top", tone: .accent)
                    StatTile(label: "Mass mechanism", value: "Higgs 125.25 GeV", note: "Its field lends W/Z — and every fermion — their rest mass", tone: .ok)
                }
            } else {
                HStack(alignment: .top, spacing: LabSpacing.s) {
                    StatTile(label: "Heaviest known", value: "top quark 172.7 GeV", note: "~175 protons; decays in 5×10⁻²⁵ s before binding", tone: .hot)
                    StatTile(label: "Exactly massless", value: "γ, g", note: "Gauge symmetry forbids rest mass; ν < 1 eV on top", tone: .accent)
                    StatTile(label: "Mass mechanism", value: "Higgs 125.25 GeV", note: "Its field lends W/Z — and every fermion — their rest mass", tone: .ok)
                }
            }
        }
    }

    private var smFootnote: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(dark))
                Text("Quark masses are scheme-dependent running masses (PDG MS-bar); neutrino masses shown as < 1 eV from oscillation bounds.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private func mevText(_ p: SMParticle) -> String {
        if let v = p.mev { return numf(v, 3) }
        if let g = p.gev { return numf(g * 1000, 3) }
        return "—"
    }

    private func gevText(_ p: SMParticle) -> String {
        if let v = p.gev { return numf(v, 3) }
        if let m = p.mev { return numf(m / 1000, 5) }
        return "—"
    }

    private func chip(_ text: String) -> some View {
        Text(text)
            .font(LabFont.mono(11, weight: .semibold))
            .padding(.horizontal, 9)
            .padding(.vertical, 5)
            .background(Capsule().fill(Color.primary.opacity(0.06)))
            .overlay(Capsule().strokeBorder(Color.primary.opacity(0.12), lineWidth: 1))
    }

    private func kindColor(_ k: SMPKind) -> Color {
        switch k {
        case .quark: hot
        case .lepton: ok
        case .gauge: accent
        case .scalar: violet
        }
    }

    private func kindLabel(_ k: SMPKind) -> String {
        switch k {
        case .quark: "Quark"
        case .lepton: "Lepton"
        case .gauge: "Gauge boson"
        case .scalar: "Scalar boson"
        }
    }
}

private struct ProseCard: View {
    let text: String

    var body: some View {
        GlassCard {
            Text(text).font(LabFont.prose(14)).lineSpacing(3)
        }
    }
}

enum SMPKind: Hashable {
    case quark, lepton, gauge, scalar
}

struct SMParticle: Identifiable, Hashable {
    let id: String
    let name: String
    let symbol: String
    let massText: String
    let mev: Double?
    let gev: Double?
    let charge: String
    let spin: String
    let generation: Int
    let kind: SMPKind
    let compare: String
}

private struct SMColumn {
    let title: String
    let sub: String
    let kind: SMPKind
    let items: [SMParticle]
}

private enum SMData {
    static let particles: [SMParticle] = [
        SMParticle(id: "u", name: "Up", symbol: "u", massText: "2.2 MeV", mev: 2.2, gev: nil, charge: "+2/3", spin: "1/2", generation: 1, kind: .quark,
                   compare: "A proton is uud — two of these plus one down quark."),
        SMParticle(id: "d", name: "Down", symbol: "d", massText: "4.7 MeV", mev: 4.7, gev: nil, charge: "−1/3", spin: "1/2", generation: 1, kind: .quark,
                   compare: "A neutron is udd — one up plus two of these."),
        SMParticle(id: "c", name: "Charm", symbol: "c", massText: "1.27 GeV", mev: nil, gev: 1.27, charge: "+2/3", spin: "1/2", generation: 2, kind: .quark,
                   compare: "The J/ψ meson (cc̄) weighs ~3.3 protons."),
        SMParticle(id: "s", name: "Strange", symbol: "s", massText: "95 MeV", mev: 95, gev: nil, charge: "−1/3", spin: "1/2", generation: 2, kind: .quark,
                   compare: "Carries strangeness through kaons and hyperons."),
        SMParticle(id: "t", name: "Top", symbol: "t", massText: "172.7 GeV", mev: nil, gev: 172.7, charge: "+2/3", spin: "1/2", generation: 3, kind: .quark,
                   compare: "~175× the proton; decays before any bound state forms."),
        SMParticle(id: "b", name: "Bottom", symbol: "b", massText: "4.18 GeV", mev: nil, gev: 4.18, charge: "−1/3", spin: "1/2", generation: 3, kind: .quark,
                   compare: "The Υ meson (bb̄) weighs ~4.8 protons."),
        SMParticle(id: "e", name: "Electron", symbol: "e⁻", massText: "0.511 MeV", mev: 0.511, gev: nil, charge: "−1", spin: "1/2", generation: 1, kind: .lepton,
                   compare: "The proton is 1836× heavier than this particle."),
        SMParticle(id: "mu", name: "Muon", symbol: "μ⁻", massText: "105.7 MeV", mev: 105.7, gev: nil, charge: "−1", spin: "1/2", generation: 2, kind: .lepton,
                   compare: "207 electrons heavy; the cosmic-ray 'heavy electron'."),
        SMParticle(id: "tau", name: "Tau", symbol: "τ⁻", massText: "1776.9 MeV", mev: 1776.9, gev: nil, charge: "−1", spin: "1/2", generation: 3, kind: .lepton,
                   compare: "3477 electrons heavy; gone again within 2.9×10⁻¹³ s."),
        SMParticle(id: "nue", name: "Electron neutrino", symbol: "νe", massText: "< 1 eV", mev: nil, gev: nil, charge: "0", spin: "1/2", generation: 1, kind: .lepton,
                   compare: "Trillions pass through your body each second."),
        SMParticle(id: "numu", name: "Muon neutrino", symbol: "νμ", massText: "< 1 eV", mev: nil, gev: nil, charge: "0", spin: "1/2", generation: 2, kind: .lepton,
                   compare: "Oscillates into other flavors mid-flight — proof they have mass."),
        SMParticle(id: "nutau", name: "Tau neutrino", symbol: "ντ", massText: "< 1 eV", mev: nil, gev: nil, charge: "0", spin: "1/2", generation: 3, kind: .lepton,
                   compare: "Directly detected only in 2000 (DONUT experiment)."),
        SMParticle(id: "gamma", name: "Photon", symbol: "γ", massText: "0 exactly", mev: nil, gev: nil, charge: "0", spin: "1", generation: 0, kind: .gauge,
                   compare: "Electromagnetism's carrier; U(1) symmetry pins its mass to zero."),
        SMParticle(id: "gluon", name: "Gluon", symbol: "g", massText: "0 exactly", mev: nil, gev: nil, charge: "0", spin: "1", generation: 0, kind: .gauge,
                   compare: "Binds quarks and self-interacts — 8 color-charge states."),
        SMParticle(id: "W", name: "W boson", symbol: "W±", massText: "80.4 GeV", mev: nil, gev: 80.4, charge: "±1", spin: "1", generation: 0, kind: .gauge,
                   compare: "~86 protons heavy; its bulk makes the weak force short-ranged."),
        SMParticle(id: "Z", name: "Z boson", symbol: "Z⁰", massText: "91.2 GeV", mev: nil, gev: 91.2, charge: "0", spin: "1", generation: 0, kind: .gauge,
                   compare: "~97 protons heavy; counted precisely at LEP to 2 MeV."),
        SMParticle(id: "H", name: "Higgs boson", symbol: "H⁰", massText: "125.25 GeV", mev: nil, gev: 125.25, charge: "0", spin: "0", generation: 0, kind: .scalar,
                   compare: "~133 protons; the Standard Model's only fundamental scalar.")
    ]
}
