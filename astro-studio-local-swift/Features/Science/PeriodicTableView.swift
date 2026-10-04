import SwiftUI

struct PeriodicTableView: View {
    @State private var query = ""
    @State private var highlight: ElementCategory?
    @State private var detail: ChemicalElement?
    private let dark = ThemeStore.shared.effectiveDark

    private var filtered: [ChemicalElement] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return [] }
        return PeriodicData.all.filter {
            $0.name.lowercased().contains(q) || $0.symbol.lowercased().contains(q) || String($0.z) == q
        }
    }

    var body: some View {
        sciBody {
            SectionHeader(title: "Periodic Table", eyebrow: "118 elements · IUPAC standard weights")
            searchField
            legendRow
            if query.isEmpty {
                mainTable
                fBlockRows
            } else {
                resultsGrid
            }
            sciFootnote
        }
        .navigationTitle("Periodic Table")
        .sheet(item: $detail) { el in ElementDetailSheet(element: el) }
    }

    private func sciBody<Content: View>(@ViewBuilder content: () -> Content) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                content()
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
    }

    private var searchField: some View {
        HStack(spacing: 8) {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(.secondary)
            TextField("Search name, symbol, Z", text: $query)
                .textFieldStyle(.plain)
                .autocorrectionDisabled()
#if canImport(UIKit)
                .textInputAutocapitalization(.never)
#endif
            if !query.isEmpty {
                Button {
                    query = ""
                } label: {
                    Image(systemName: "xmark.circle.fill").foregroundStyle(.tertiary)
                }
                .buttonStyle(.plain)
            }
        }
        .font(.callout)
        .padding(.horizontal, 12)
        .padding(.vertical, 9)
        .background(Capsule().fill(.ultraThinMaterial))
        .overlay(Capsule().strokeBorder(Color.primary.opacity(0.10), lineWidth: 1))
    }

    private var legendRow: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(ElementCategory.allCases, id: \.self) { c in
                    let active = highlight == c
                    Button {
                        highlight = active ? nil : c
                    } label: {
                        HStack(spacing: 5) {
                            Circle().fill(Self.tint(c, dark)).frame(width: 7, height: 7)
                            Text(c.label).font(LabFont.mono(11)).foregroundStyle(.primary)
                        }
                        .padding(.horizontal, 9)
                        .padding(.vertical, 5)
                        .background(Capsule().fill(Self.tint(c, dark).opacity(active ? 0.30 : 0.12)))
                        .overlay(Capsule().strokeBorder(Self.tint(c, dark).opacity(active ? 0.65 : 0.25), lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var mainTable: some View {
        ScrollView(.horizontal, showsIndicators: true) {
            VStack(spacing: 2) {
                ForEach(1...7, id: \.self) { p in
                    HStack(spacing: 2) {
                        ForEach(1...18, id: \.self) { g in
                            cellView(for: PeriodicData.byPosition[p * 100 + g], placeholder: (p == 6 && g == 3) ? "57–71" : (p == 7 && g == 3) ? "89–103" : nil)
                        }
                    }
                }
            }
            .frame(minWidth: 680)
        }
    }

    private var fBlockRows: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            VStack(spacing: 2) {
                fRow(PeriodicData.lanthanides)
                fRow(PeriodicData.actinides)
            }
            .frame(minWidth: 680)
        }
    }

    private func fRow(_ els: [ChemicalElement]) -> some View {
        HStack(spacing: 2) {
            Color.clear.frame(width: tileMin * 2 + 4, height: tileMin)
            ForEach(els) { e in tile(e) }
        }
    }

    private var resultsGrid: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 64), spacing: 6)], spacing: 6) {
            ForEach(filtered) { e in tile(e) }
        }
    }

    @ViewBuilder
    private func cellView(for el: ChemicalElement?, placeholder: String?) -> some View {
        if let el {
            tile(el)
        } else if let placeholder {
            Text(placeholder)
                .font(LabFont.mono(8))
                .foregroundStyle(.tertiary)
                .frame(maxWidth: .infinity)
                .aspectRatio(1, contentMode: .fit)
                .background(RoundedRectangle(cornerRadius: 6).fill(Color.primary.opacity(0.04)))
        } else {
            Color.clear.aspectRatio(1, contentMode: .fit)
        }
    }

    private var tileMin: CGFloat { 34 }

    private func tile(_ e: ChemicalElement) -> some View {
        let tint = Self.tint(e.category, dark)
        let dimmed = highlight != nil && highlight != e.category
        return Button {
            detail = e
        } label: {
            VStack(spacing: 0) {
                Text("\(e.z)")
                    .font(LabFont.mono(7.5))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
                Text(e.symbol)
                    .font(.system(size: 15, weight: .bold, design: .rounded))
                    .foregroundStyle(dimmed ? tint.opacity(0.45) : .primary)
                    .lineLimit(1)
                    .minimumScaleFactor(0.5)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .aspectRatio(1, contentMode: .fit)
            .padding(.vertical, 3)
            .background(RoundedRectangle(cornerRadius: 6).fill(tint.opacity(dimmed ? 0.08 : 0.20)))
            .overlay(RoundedRectangle(cornerRadius: 6).strokeBorder(tint.opacity(dimmed ? 0.15 : 0.42), lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    private var sciFootnote: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(ThemeStore.shared.effectiveDark))
                Text("Standard atomic weights (IUPAC 2021); synthetic superheavies quoted to the nearest integer. Tap any tile for configuration, electronegativity, phase.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }

    static func tint(_ c: ElementCategory, _ dark: Bool) -> Color {
        switch c {
        case .alkali: Color(red: 1.00, green: 0.55, blue: 0.52)
        case .alkaline: Color(red: 1.00, green: 0.74, blue: 0.40)
        case .transition: Color(red: 0.47, green: 0.65, blue: 0.98)
        case .postTransition: Color(red: 0.36, green: 0.78, blue: 0.78)
        case .metalloid: Color(red: 0.46, green: 0.82, blue: 0.55)
        case .nonmetal: Color(red: 0.68, green: 0.86, blue: 0.36)
        case .halogen: Color(red: 0.82, green: 0.52, blue: 0.88)
        case .noble: Color(red: 0.64, green: 0.56, blue: 0.98)
        case .lanthanide: Color(red: 0.97, green: 0.56, blue: 0.66)
        case .actinide: Color(red: 0.82, green: 0.62, blue: 0.40)
        }
    }
}

private struct ElementDetailSheet: View {
    let element: ChemicalElement
    @Environment(\.dismiss) private var dismiss
    private let accent = LabPalette.accent(ThemeStore.shared.effectiveDark)

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                Capsule().fill(Color.primary.opacity(0.2)).frame(width: 36, height: 4).frame(maxWidth: .infinity)
                header
                chips
                GlassCard {
                    VStack(alignment: .leading, spacing: 0) {
                        ReadoutRow(name: "Standard mass", value: numf(element.mass, 3) + " u", detail: "IUPAC standard atomic weight")
                        ReadoutRow(name: "Atomic number Z", value: "\(element.z)")
                        ReadoutRow(name: element.groupLabel + " · Period", value: element.group == 0 ? "f-block · \(element.period)" : "Group \(element.group) · \(element.period)")
                        configBlock
                        ReadoutRow(name: "Electronegativity", value: element.electronegativity.map { numf($0, 2) } ?? "—", detail: "Pauling scale")
                        ReadoutRow(name: "Phase at STP", value: element.phase)
                    }
                }
                GlassCard(cornerRadius: 14) {
                    HStack(alignment: .top, spacing: 8) {
                        Image(systemName: "atom").foregroundStyle(accent)
                        Text(factLine).font(.caption).foregroundStyle(.secondary)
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
            Text(element.symbol)
                .font(LabFont.display(44))
                .foregroundStyle(accent)
            VStack(alignment: .leading, spacing: 2) {
                Text(element.name).font(LabFont.display(22))
                Text("Element \(element.z)").font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Button {
                dismiss()
            } label: {
                Image(systemName: "xmark.circle.fill").font(.title3).foregroundStyle(.tertiary)
            }
            .buttonStyle(.plain)
        }
    }

    private var chips: some View {
        HStack(spacing: 8) {
            let tint = PeriodicTableView.tint(element.category, ThemeStore.shared.effectiveDark)
            Label(element.category.label, systemImage: "circle.fill")
                .font(LabFont.mono(11, weight: .semibold))
                .labelStyle(SmallDotLabelStyle(tint: tint))
                .padding(.horizontal, 10).padding(.vertical, 6)
                .background(Capsule().fill(tint.opacity(0.16)))
                .overlay(Capsule().strokeBorder(tint.opacity(0.35), lineWidth: 1))
            chip(text: element.phase, icon: phaseIcon)
        }
    }

    private var phaseIcon: String {
        switch element.phase {
        case "Gas": "wind"
        case "Liquid": "drop"
        default: "cube"
        }
    }

    private func chip(text: String, icon: String) -> some View {
        Label(text, systemImage: icon)
            .font(LabFont.mono(11, weight: .semibold))
            .padding(.horizontal, 10).padding(.vertical, 6)
            .background(Capsule().fill(Color.primary.opacity(0.06)))
            .overlay(Capsule().strokeBorder(Color.primary.opacity(0.12), lineWidth: 1))
    }

    private var configBlock: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text("ELECTRON CONFIGURATION")
                .font(LabFont.mono(10.5, weight: .semibold))
                .tracking(0.8)
                .foregroundStyle(.secondary)
            Text(PeriodicData.superscriptedConfig(element.electronConfig))
                .font(LabFont.mono(14))
                .textSelection(.enabled)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 5)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Color.primary.opacity(0.06)).frame(height: 1)
        }
    }

    private var factLine: String {
        switch element.category {
        case .noble where element.z == 2:
            "Helium is the only element discovered on the Sun before being found on Earth."
        case .alkali:
            "\(element.name) reacts vigorously with water; reactivity grows down the group."
        case .lanthanide:
            "A lanthanide: one of fifteen 4f-shell metals behind modern magnets and phosphors."
        case .actinide:
            "An actinide: all isotopes are radioactive; beyond uranium none occur naturally in bulk."
        case .transition:
            "\(element.name) is a d-block metal; partially filled 3d/4d/5d shells give it rich chemistry."
        default:
            "Z = \(element.z): \(element.name) sits in period \(element.period), \(element.category.label.lowercased()) column of the periodic law."
        }
    }
}

struct SmallDotLabelStyle: LabelStyle {
    let tint: Color

    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 6) {
            Circle().fill(tint).frame(width: 7, height: 7)
            configuration.title
        }
    }
}
