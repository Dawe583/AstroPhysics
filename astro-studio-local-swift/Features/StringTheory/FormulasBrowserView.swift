import SwiftUI

struct FormulasBrowserView: View {
    let groupFilter: String?
    @State private var query = ""
    @State private var selectedGroup: String?
    @State private var selectedStatus: FormulaStatus?
    @State private var expandedID: String?

    private var visibleGroups: [FormulaGroup] {
        FormulaCatalog.groups.filter { group in
            if let f = groupFilter { return group.name == f }
            if let g = selectedGroup { return group.name == g }
            return true
        }
    }

    private func matches(_ item: FormulaItem) -> Bool {
        if let s = selectedStatus, item.status != s { return false }
        guard !query.isEmpty else { return true }
        let q = query.lowercased()
        return item.title.lowercased().contains(q)
            || (item.note?.lowercased().contains(q) ?? false)
            || item.equation.lowercased().contains(q)
            || item.id.lowercased() == q
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                filterChips
                ForEach(visibleGroups) { group in
                    let items = group.items.filter(matches)
                    if !items.isEmpty {
                        VStack(alignment: .leading, spacing: LabSpacing.s) {
                            SectionHeader(title: group.name, eyebrow: "\(items.count) cards")
                            ForEach(items) { item in
                                FormulaCard(
                                    item: item,
                                    isExpanded: expandedID == item.id,
                                    onToggle: { expandedID = expandedID == item.id ? nil : item.id }
                                )
                            }
                        }
                    }
                }
                if visibleGroups.allSatisfy({ $0.items.filter(matches).isEmpty }) {
                    Text("No cards match the current filters.")
                        .font(.callout)
                        .foregroundStyle(.secondary)
                        .padding(.top, LabSpacing.xl)
                }
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.top, LabSpacing.s)
            .padding(.bottom, LabSpacing.xl)
        }
        .searchable(text: $query, prompt: "Search formulas")
        .navigationTitle(groupFilter ?? "Formulas & Derivations")
        .navigationBarTitleDisplayModeCompat()
    }

    @ViewBuilder
    private var filterChips: some View {
        let groupNames: [String?] = [nil] + FormulaCatalog.groups.map(\.name)
        let statusOptions: [FormulaStatus?] = [nil] + FormulaStatus.allCases
        if groupFilter == nil {
            VStack(alignment: .leading, spacing: 8) {
                chipRow(items: groupNames,
                        selection: $selectedGroup,
                        label: { $0 ?? "All groups" })
                chipRow(items: statusOptions,
                        selection: $selectedStatus,
                        label: { status in status?.label.capitalized ?? "All statuses" })
            }
        } else {
            chipRow(items: statusOptions,
                    selection: $selectedStatus,
                    label: { status in status?.label.capitalized ?? "All statuses" })
        }
    }

    private func chipRow<T: Hashable>(
        items: [T?],
        selection: Binding<T?>,
        label: @escaping (T?) -> String
    ) -> some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(items, id: \.self) { option in
                    self.chip(option: option, selection: selection, label: label)
                }
            }
        }
    }

    private func chip<T: Hashable>(
        option: T?,
        selection: Binding<T?>,
        label: (T?) -> String
    ) -> some View {
        let isSelected = selection.wrappedValue == option
        let fill = isSelected ? LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.18) : Color.primary.opacity(0.05)
        let border = isSelected ? LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.5) : Color.primary.opacity(0.1)
        let text = label(option)
        return Button {
            withAnimation(.easeInOut(duration: 0.18)) { selection.wrappedValue = option }
        } label: {
            Text(text)
                .font(LabFont.mono(12, weight: .medium))
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(Capsule().fill(fill))
                .overlay(Capsule().strokeBorder(border, lineWidth: 1))
                .foregroundStyle(isSelected ? LabPalette.accent(ThemeStore.shared.effectiveDark) : Color.primary.opacity(0.7))
        }
        .buttonStyle(.plain)
    }
}

private struct FormulaCard: View {
    let item: FormulaItem
    let isExpanded: Bool
    let onToggle: () -> Void

    var body: some View {
        GlassCard(cornerRadius: 16) {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                Button(action: onToggle) {
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        StatusBadge(status: item.status)
                        Text(item.title)
                            .font(LabFont.ui(15, weight: .semibold))
                            .multilineTextAlignment(.leading)
                            .foregroundStyle(.primary)
                        Spacer(minLength: 4)
                        Image(systemName: isExpanded ? "chevron.up.circle" : "chevron.down.circle")
                            .foregroundStyle(.tertiary)
                    }
                }
                .buttonStyle(.plain)

                if isExpanded {
                    LaTeXView(tex: item.equation, displayMode: true, fontSize: 16)
                    if !item.steps.isEmpty {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("DERIVATION")
                                .font(LabFont.mono(10.5, weight: .semibold))
                                .tracking(0.8)
                                .foregroundStyle(.secondary)
                            ForEach(item.steps.indices, id: \.self) { i in
                                FormulaStepRow(index: i + 1, note: item.steps[i].note, equation: item.steps[i].equation)
                            }
                        }
                    }
                    if let note = item.note {
                        VStack(alignment: .leading, spacing: 3) {
                            Text("NOTE")
                                .font(LabFont.mono(10.5, weight: .semibold))
                                .tracking(0.8)
                                .foregroundStyle(.secondary)
                            Text(note)
                                .font(.callout)
                                .foregroundStyle(.secondary)
                        }
                    }
                    if let en = item.plainEN {
                        plainBlock(title: "PLAIN LANGUAGE", body: en, languageHint: "EN")
                    }
                    if let cs = item.plainCS {
                        plainBlock(title: "", body: cs, languageHint: "ČJ")
                    }
                    if let meta = item.meta {
                        Text(meta)
                            .font(LabFont.mono(11))
                            .foregroundStyle(.tertiary)
                    }
                }
            }
        }
    }

    private func plainBlock(title: String, body: String, languageHint: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(spacing: 6) {
                if !title.isEmpty {
                    Text(title)
                        .font(LabFont.mono(10.5, weight: .semibold))
                        .tracking(0.8)
                        .foregroundStyle(.secondary)
                }
                Text(languageHint)
                    .font(LabFont.mono(9.5, weight: .bold))
                    .padding(.horizontal, 5)
                    .padding(.vertical, 1)
                    .background(RoundedRectangle(cornerRadius: 4).fill(Color.primary.opacity(0.07)))
                    .foregroundStyle(.tertiary)
            }
            Text(body)
                .font(LabFont.prose(14))
                .foregroundStyle(.secondary)
        }
    }
}

extension View {
    @ViewBuilder
    func navigationBarTitleDisplayModeCompat() -> some View {
        #if os(iOS)
        navigationBarTitleDisplayMode(.inline)
        #else
        self
        #endif
    }
}
