import SwiftUI
import Observation

@Observable
final class PalettePresenter {
    static let shared = PalettePresenter()
    var isPresented = false
    private init() {}
}

extension Notification.Name {
    static let paletteOpenFormulaGroup = Notification.Name("openFormulaGroup")
    static let refreshDiscoveries = Notification.Name("refreshDiscoveries")
    static let clearAssistant = Notification.Name("clearAssistant")
}

enum PaletteAction: String, CaseIterable, Identifiable {
    case toggleTheme, refreshDiscoveries, clearAssistantHistory
    case openStudio, openVerification, openUnits

    var id: String { rawValue }

    var title: String {
        switch self {
        case .toggleTheme: "Toggle Appearance"
        case .refreshDiscoveries: "Refresh Discoveries"
        case .clearAssistantHistory: "Clear Assistant History"
        case .openStudio: "Open Simulation Studio"
        case .openVerification: "Open Verification"
        case .openUnits: "Open Unit Converter"
        }
    }

    var subtitle: String {
        switch self {
        case .toggleTheme: "Cycle System → Light → Dark"
        case .refreshDiscoveries: "Reload the live physics feed"
        case .clearAssistantHistory: "Wipe the conversation transcript"
        case .openStudio: "Twelve presets with live verification"
        case .openVerification: "All 264 checks, batteries 01–22"
        case .openUnits: "Dimensional conversions, SI-native"
        }
    }

    var symbol: String {
        switch self {
        case .toggleTheme: "circle.lefthalf.filled"
        case .refreshDiscoveries: "arrow.clockwise"
        case .clearAssistantHistory: "eraser"
        case .openStudio: "slider.horizontal.3"
        case .openVerification: "checkmark.seal"
        case .openUnits: "scalemass"
        }
    }

    @MainActor
    func perform() {
        switch self {
        case .toggleTheme:
            let modes = AppearanceMode.allCases
            if let index = modes.firstIndex(of: ThemeStore.shared.mode) {
                ThemeStore.shared.mode = modes[(index + 1) % modes.count]
            }
        case .refreshDiscoveries:
            NotificationCenter.default.post(name: .refreshDiscoveries, object: nil)
        case .clearAssistantHistory:
            NotificationCenter.default.post(name: .clearAssistant, object: nil)
        case .openStudio:
            Router.shared.open(moduleID: "studio")
        case .openVerification:
            Router.shared.open(moduleID: "verification")
        case .openUnits:
            Router.shared.open(moduleID: "units")
        }
    }
}

struct PaletteEntry: Identifiable {
    enum Kind: Int, CaseIterable {
        case action, module, formula, constant, glossary

        var tag: String {
            switch self {
            case .action: "ACTION"
            case .module: "MODULE"
            case .formula: "FORMULA"
            case .constant: "CONSTANT"
            case .glossary: "TERM"
            }
        }

        var fallbackSymbol: String {
            switch self {
            case .action: "bolt.horizontal.circle"
            case .module: "square.grid.2x2"
            case .formula: "function"
            case .constant: "number.square"
            case .glossary: "character.book.closed"
            }
        }

        func color(_ dark: Bool) -> Color {
            switch self {
            case .action: LabPalette.hot(dark)
            case .module: LabPalette.accent(dark)
            case .formula: dark ? Color(red: 0.62, green: 0.54, blue: 1.0) : Color(red: 0.40, green: 0.31, blue: 0.84)
            case .constant: LabPalette.ok(dark)
            case .glossary: LabPalette.warn(dark)
            }
        }
    }

    let id: String
    let kind: Kind
    let title: String
    let subtitle: String
    let keywords: [String]
    let symbol: String
    let moduleID: String?
    let formulaGroup: String?
    let action: PaletteAction?

    init(
        id: String,
        kind: Kind,
        title: String,
        subtitle: String,
        keywords: [String],
        symbol: String? = nil,
        moduleID: String? = nil,
        formulaGroup: String? = nil,
        action: PaletteAction? = nil
    ) {
        self.id = id
        self.kind = kind
        self.title = title
        self.subtitle = subtitle
        self.keywords = keywords
        self.symbol = symbol ?? kind.fallbackSymbol
        self.moduleID = moduleID
        self.formulaGroup = formulaGroup
        self.action = action
    }
}

private enum PaletteIndex {
    private static let constantData: [(String, String, String)] = [
        ("c", "Speed of light in vacuum", "c"),
        ("h", "Planck constant", "h"),
        ("hbar", "Reduced Planck constant", "ħ"),
        ("G", "Gravitational constant", "G"),
        ("e", "Elementary charge", "e"),
        ("kB", "Boltzmann constant", "k_B"),
        ("NA", "Avogadro constant", "N_A"),
        ("sb", "Stefan–Boltzmann constant", "σ_SB"),
        ("Rgas", "Molar gas constant", "R"),
        ("eps0", "Vacuum permittivity", "ε₀"),
        ("mu0", "Vacuum permeability", "μ₀"),
        ("Z0", "Vacuum characteristic impedance", "Z₀"),
        ("alpha", "Fine-structure constant", "α"),
        ("alphainv", "Inverse fine-structure constant", "α⁻¹"),
        ("me", "Electron mass", "m_e"),
        ("mp", "Proton mass", "m_p"),
        ("a0", "Bohr radius", "a₀"),
        ("Rinf", "Rydberg constant", "R∞"),
        ("lp", "Planck length", "ℓ_P"),
        ("tp", "Planck time", "t_P"),
        ("mpl", "Planck mass", "m_P"),
        ("Tpl", "Planck temperature", "T_P"),
        ("Msun", "Solar mass", "M☉"),
        ("AU", "Astronomical unit", "AU"),
        ("pc", "Parsec", "pc"),
        ("ly", "Light year", "ly"),
        ("gn", "Standard gravity", "g_n"),
        ("H0", "Hubble constant", "H₀")
    ]

    static let constants: [PaletteEntry] = constantData.map { datum in
        PaletteEntry(
            id: "palette.constant.\(datum.0)",
            kind: .constant,
            title: datum.1,
            subtitle: "CODATA 2022 · \(datum.2)",
            keywords: ["constant", "codata", "physics", datum.2],
            moduleID: "constants"
        )
    }

    static let actions: [PaletteEntry] = PaletteAction.allCases.map { action in
        PaletteEntry(
            id: "palette.action.\(action.rawValue)",
            kind: .action,
            title: action.title,
            subtitle: action.subtitle,
            keywords: ["run", "do", "command"],
            symbol: action.symbol,
            action: action
        )
    }

    static let modules: [PaletteEntry] = ModuleRegistry.all.map { module in
        PaletteEntry(
            id: "palette.module.\(module.id)",
            kind: .module,
            title: module.title,
            subtitle: module.subtitle,
            keywords: ["module", "lab", module.category.rawValue],
            symbol: module.symbol,
            moduleID: module.id
        )
    }

    static let formulas: [PaletteEntry] = FormulaCatalog.allItems.map { item in
        var keywords = ["formula", "equation", item.group, item.status.label]
        if let meta = item.meta { keywords.append(meta) }
        return PaletteEntry(
            id: "palette.formula.\(item.id)",
            kind: .formula,
            title: item.title,
            subtitle: "\(item.group) · \(item.status.label)",
            keywords: keywords.filter { !$0.isEmpty },
            symbol: "function",
            moduleID: "st-formulas",
            formulaGroup: item.group
        )
    }

    static let glossary: [PaletteEntry] = GlossaryData.terms.map { term in
        PaletteEntry(
            id: "palette.glossary.\(term.id)",
            kind: .glossary,
            title: term.termEN,
            subtitle: clipped(term.definitionEN, 72),
            keywords: ["term", "glossary", "definition", term.termCS],
            moduleID: "glossary"
        )
    }

    static let all: [PaletteEntry] = actions + modules + formulas + constants + glossary

    static let moduleEntryByModuleID: [String: PaletteEntry] = {
        Dictionary(modules.map { ($0.moduleID ?? "", $0) }, uniquingKeysWith: { first, _ in first })
    }()

    private static func clipped(_ text: String, _ limit: Int) -> String {
        guard text.count > limit else { return text }
        let cut = text.prefix(limit).trimmedEnd
        return cut + "…"
    }
}

private extension Substring {
    var trimmedEnd: String {
        String(self).trimmingCharacters(in: .whitespacesAndNewlines)
    }
}

struct PaletteHost: ViewModifier {
    @State private var presenter = PalettePresenter.shared

    func body(content: Content) -> some View {
        content
            .background {
                Button {
                    presenter.isPresented = true
                } label: {
                    Color.clear.frame(width: 1, height: 1)
                }
                .keyboardShortcut("k", modifiers: .command)
                .opacity(0)
                .accessibilityHidden(true)
            }
            .palettePresentation(isPresented: $presenter.isPresented)
    }
}

private extension View {
    @ViewBuilder
    func palettePresentation(isPresented: Binding<Bool>) -> some View {
        #if os(macOS)
        sheet(isPresented: isPresented) { CommandPalette() }
        #else
        fullScreenCover(isPresented: isPresented) { CommandPalette() }
        #endif
    }
}

private struct EscapeCloser: ViewModifier {
    let onEscape: () -> Void

    func body(content: Content) -> some View {
        #if os(macOS)
        content.onExitCommand(perform: onEscape)
        #else
        content
        #endif
    }
}

private struct ArrowMover: ViewModifier {
    let onMove: (Int) -> Void

    func body(content: Content) -> some View {
        #if os(macOS)
        content.onMoveCommand { direction in
            switch direction {
            case .up: onMove(-1)
            case .down: onMove(1)
            default: break
            }
        }
        #else
        content
        #endif
    }
}

private struct PaletteRowStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.985 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.8), value: configuration.isPressed)
    }
}

private struct ScoredEntry: Identifiable {
    let entry: PaletteEntry
    let score: Int
    var id: String { entry.id }
}

private struct ResultSection: Identifiable {
    let kind: PaletteEntry.Kind
    let items: [ScoredEntry]
    var id: Int { kind.rawValue }
}

struct CommandPalette: View {
    @Environment(\.dismiss) private var dismiss
    @State private var query = ""
    @State private var selectedIndex = 0
    @State private var hoveredID: String?
    @FocusState private var searchFocused: Bool

    private var dark: Bool { ThemeStore.shared.effectiveDark }

    var body: some View {
        #if os(macOS)
        panel.frame(width: 620, height: 540)
        #else
        panel
        #endif
    }

    private var panel: some View {
        ZStack {
            DeepSpaceBackground()
            VStack(spacing: LabSpacing.m) {
                searchBar
                contentArea
                footer
            }
            .padding(LabSpacing.m)
        }
        .modifier(ArrowMover(onMove: moveSelection))
        .modifier(EscapeCloser(onEscape: close))
        .onAppear {
            Task { @MainActor in
                try? await Task.sleep(nanoseconds: 120_000_000)
                searchFocused = true
            }
        }
    }

    private var searchBar: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(LabPalette.accent(dark))
            TextField(
                "Search everything — modules, formulas, constants, glossary, actions…",
                text: $query
            )
            .font(LabFont.ui(17))
            .focused($searchFocused)
            .submitLabel(.go)
            .autocorrectionDisabled()
            .onSubmit { activateSelected() }
            .onChange(of: query) { _, _ in selectedIndex = 0 }
            if !query.isEmpty {
                Button {
                    query = ""
                    selectedIndex = 0
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.system(size: 15))
                        .foregroundStyle(.tertiary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Clear search")
            }
            #if os(iOS)
            Button("Cancel") { close() }
                .font(.callout.weight(.medium))
                .buttonStyle(.plain)
            #endif
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .glassSurface(in: RoundedRectangle(cornerRadius: 18))
    }

    @ViewBuilder
    private var contentArea: some View {
        if scored.isEmpty {
            emptyState
        } else {
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: LabSpacing.s) {
                        ForEach(grouped) { section in
                            sectionHeader(section)
                            ForEach(section.items) { item in
                                row(item, isSelected: item.id == selectedID)
                                    .id(item.entry.id)
                            }
                        }
                    }
                    .padding(.top, 2)
                    .padding(.bottom, LabSpacing.s)
                }
                .onChange(of: selectedID) { _, new in
                    proxy.scrollTo(new, anchor: .center)
                }
            }
        }
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "sparkle.magnifyingglass")
                .font(.system(size: 30, weight: .light))
                .foregroundStyle(.tertiary)
            Text(query.trimmingCharacters(in: .whitespaces).isEmpty
                ? "Start typing to search the lab"
                : "No matches for “\(query)”")
                .font(.callout)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 52)
    }

    private func sectionHeader(_ section: ResultSection) -> some View {
        HStack(spacing: 8) {
            Circle()
                .fill(section.kind.color(dark))
                .frame(width: 7, height: 7)
            Text(section.kind.tag)
                .font(LabFont.mono(10, weight: .bold))
                .tracking(1.6)
                .foregroundStyle(.secondary)
            Text("\(section.items.count)")
                .font(LabFont.mono(10, weight: .semibold))
                .foregroundStyle(.tertiary)
            Spacer()
        }
        .padding(.leading, 4)
    }

    private func row(_ item: ScoredEntry, isSelected: Bool) -> some View {
        Button {
            choose(item.entry)
        } label: {
            rowLabel(item, isSelected: isSelected)
        }
        .buttonStyle(PaletteRowStyle())
        .onHover { hovering in
            hoveredID = hovering ? item.entry.id : (hoveredID == item.entry.id ? nil : hoveredID)
        }
    }

    private func rowLabel(_ item: ScoredEntry, isSelected: Bool) -> some View {
        let entry = item.entry
        return HStack(spacing: 12) {
            Circle()
                .fill(entry.kind.color(dark))
                .frame(width: 8, height: 8)
            Image(systemName: entry.symbol)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(entry.kind.color(dark))
                .frame(width: 26)
            VStack(alignment: .leading, spacing: 2) {
                Text(entry.title)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(.primary)
                    .lineLimit(1)
                Text(entry.subtitle)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            Spacer(minLength: 8)
            if FavoritesStore.shared.isFavorite(entry.id) {
                Image(systemName: "star.fill")
                    .font(.system(size: 11))
                    .foregroundStyle(LabPalette.warn(dark))
            }
            Text(entry.kind.tag)
                .font(LabFont.mono(9, weight: .bold))
                .tracking(1.2)
                .foregroundStyle(.tertiary)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 9)
        .background(
            RoundedRectangle(cornerRadius: 14)
                .fill(rowFill(isSelected: isSelected, hovered: hoveredID == entry.id))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 14)
                .strokeBorder(isSelected ? LabPalette.accent(dark).opacity(0.45) : .clear, lineWidth: 1)
        )
        .contentShape(RoundedRectangle(cornerRadius: 14))
    }

    private func rowFill(isSelected: Bool, hovered: Bool) -> Color {
        if isSelected { return LabPalette.accent(dark).opacity(0.16) }
        if hovered { return Color.primary.opacity(0.05) }
        return Color.primary.opacity(0.02)
    }

    private var footer: some View {
        HStack(spacing: 14) {
            #if os(macOS)
            hint("↑↓", "Navigate")
            hint("↵", "Open")
            hint("Esc", "Close")
            #else
            Text("Modules · Formulas · Constants · Terms · Actions")
                .font(LabFont.mono(10, weight: .semibold))
            #endif
            Spacer()
            Text("\(PaletteIndex.all.count) indexed")
                .font(LabFont.mono(10, weight: .semibold))
                .foregroundStyle(.quaternary)
        }
        .tracking(0.5)
        .foregroundStyle(.tertiary)
    }

    private func hint(_ key: String, _ label: String) -> some View {
        HStack(spacing: 5) {
            Text(key)
                .padding(.horizontal, 5)
                .padding(.vertical, 2)
                .background(RoundedRectangle(cornerRadius: 4).fill(Color.primary.opacity(0.07)))
            Text(label)
        }
        .font(LabFont.mono(10, weight: .semibold))
    }

    private var scored: [ScoredEntry] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return defaultSuggestions }
        let ranked = PaletteIndex.all.compactMap { entry -> ScoredEntry? in
            score(entry, query: trimmed).map { ScoredEntry(entry: entry, score: $0) }
        }
        .sorted { left, right in
            if left.score != right.score { return left.score > right.score }
            if left.entry.kind != right.entry.kind { return left.entry.kind.rawValue < right.entry.kind.rawValue }
            return left.entry.title < right.entry.title
        }
        return Array(ranked.prefix(12))
    }

    private var defaultSuggestions: [ScoredEntry] {
        var pool: [PaletteEntry] = []
        pool.append(contentsOf: PaletteIndex.actions)
        for id in RecentsStore.shared.ids {
            if let entry = PaletteIndex.moduleEntryByModuleID[id] { pool.append(entry) }
        }
        for id in FavoritesStore.shared.ids.sorted() {
            if let entry = PaletteIndex.moduleEntryByModuleID[id] { pool.append(entry) }
        }
        pool.append(contentsOf: PaletteIndex.modules)
        var seen = Set<String>()
        var output: [ScoredEntry] = []
        for entry in pool where !seen.contains(entry.id) {
            seen.insert(entry.id)
            output.append(ScoredEntry(entry: entry, score: 1000 - output.count))
            if output.count == 12 { break }
        }
        return output
    }

    private var selectedID: String? {
        scored.indices.contains(selectedIndex) ? scored[selectedIndex].id : nil
    }

    private var grouped: [ResultSection] {
        var order: [PaletteEntry.Kind] = []
        var buckets: [PaletteEntry.Kind: [ScoredEntry]] = [:]
        for item in scored {
            if buckets[item.entry.kind] == nil { order.append(item.entry.kind) }
            buckets[item.entry.kind, default: []].append(item)
        }
        return order.map { ResultSection(kind: $0, items: buckets[$0] ?? []) }
    }

    private func score(_ entry: PaletteEntry, query: String) -> Int? {
        var candidates: [Int] = []
        if let titleScore = fuzzyScore(query: query, target: entry.title) {
            candidates.append(titleScore * 3)
        }
        for keyword in entry.keywords {
            if let keywordScore = fuzzyScore(query: query, target: keyword) {
                candidates.append(keywordScore)
            }
        }
        guard var best = candidates.max() else { return nil }
        if FavoritesStore.shared.isFavorite(entry.id) { best += 30 }
        if RecentsStore.shared.ids.contains(entry.id) { best += 20 }
        return best
    }

    private func fuzzyScore(query: String, target: String) -> Int? {
        let q = Array(query.lowercased())
        let t = Array(target.lowercased())
        guard !q.isEmpty, !t.isEmpty else { return nil }
        if let range = t.firstRange(of: q) {
            let index = t.distance(from: t.startIndex, to: range.lowerBound)
            let base = max(60, 160 - index * 6)
            return base + (index == 0 ? 40 : 0)
        }
        var qi = 0
        var total = 0
        var lastIndex = -2
        for (ti, character) in t.enumerated() {
            guard qi < q.count else { break }
            if character == q[qi] {
                total += ti == lastIndex + 1 ? 16 : 10
                let previousIsWord = ti > 0 && (t[ti - 1].isLetter || t[ti - 1].isNumber)
                if ti == 0 || !previousIsWord { total += 12 }
                lastIndex = ti
                qi += 1
            }
        }
        guard qi == q.count else { return nil }
        return max(8, total - (t.count - q.count) / 8)
    }

    private func moveSelection(_ delta: Int) {
        guard !scored.isEmpty else { return }
        selectedIndex = min(max(selectedIndex + delta, 0), scored.count - 1)
    }

    private func activateSelected() {
        guard scored.indices.contains(selectedIndex) else { return }
        choose(scored[selectedIndex].entry)
    }

    @MainActor
    private func choose(_ entry: PaletteEntry) {
        switch entry.kind {
        case .action:
            entry.action?.perform()
        default:
            if let group = entry.formulaGroup {
                NotificationCenter.default.post(name: .paletteOpenFormulaGroup, object: group)
            }
            if let moduleID = entry.moduleID {
                Router.shared.open(moduleID: moduleID)
            }
        }
        close()
    }

    private func close() {
        searchFocused = false
        dismiss()
    }
}
