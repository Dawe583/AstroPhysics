import SwiftUI

struct DiscoveriesView: View {
    private enum DiscoveriesTab: Hashable {
        case feed
        case saved
    }

    @State private var news = NewsStore.shared
    @State private var prefs = SourcePreferences.shared
    @State private var tab: DiscoveriesTab = .feed
    @State private var selectedSources: Set<String>?
    @State private var onlyBreakthroughs = false
    @State private var showSourceManager = false

    private var accent: Color { LabPalette.accent(ThemeStore.shared.effectiveDark) }

    private var shown: [FeedItem] {
        news.state.items.filter(passesFeedFilters)
    }

    private var savedShown: [FeedItem] {
        news.bookmarks.filter { item in
            guard news.state.matches(item) else { return false }
            return !onlyBreakthroughs || NewsStore.isBreakthrough(item)
        }
    }

    private func passesFeedFilters(_ item: FeedItem) -> Bool {
        guard news.state.matches(item) else { return false }
        guard prefs.isEnabled(item.sourceID) else { return false }
        if onlyBreakthroughs && !NewsStore.isBreakthrough(item) { return false }
        if let sel = selectedSources, !sel.contains(item.sourceID) { return false }
        return true
    }

    private var enabledSourceCount: Int {
        FeedCatalog.all.filter { prefs.isEnabled($0.id) }.count
    }

    private var allEnabledSourcesFailed: Bool {
        !news.state.isLoading
            && news.state.items.isEmpty
            && enabledSourceCount > 0
            && news.state.failedSources.count >= enabledSourceCount
    }

    var body: some View {
        NavigationStack {
            ZStack {
                DeepSpaceBackground()
                Group {
                    switch tab {
                    case .feed: feedView
                    case .saved: savedView
                    }
                }
            }
            .navigationTitle("Discoveries")
            #if os(iOS)
            .toolbarBackground(.hidden, for: .navigationBar)
            #endif
            .navigationDestination(for: FeedItem.self) { item in
                ArticleReader(item: item, store: news)
            }
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        tab = tab == .feed ? .saved : .feed
                    } label: {
                        Image(systemName: tab == .feed ? "book.star" : "newspaper")
                    }
                    .buttonStyle(.borderless)
                    .accessibilityLabel(tab == .feed ? "Show saved articles" : "Show feed")
                }
                ToolbarItem(placement: .primaryAction) {
                    Menu {
                        Button {
                            showSourceManager = true
                        } label: {
                            Label("Manage sources", systemImage: "slider.horizontal.3")
                        }
                        Button {
                            prefs.enableAll()
                        } label: {
                            Label("Enable all sources", systemImage: "checkmark.circle")
                        }
                    } label: {
                        Image(systemName: "ellipsis.circle")
                    }
                }
            }
            .sheet(isPresented: $showSourceManager) {
                SourceManagerSheet()
            }
            .onReceive(NotificationCenter.default.publisher(for: Notification.Name("refreshDiscoveries"))) { _ in
                guard !news.state.isLoading else { return }
                Task { await news.refresh() }
            }
            .task {
                if news.state.lastUpdated == nil && enabledSourceCount > 0 {
                    await news.refresh()
                }
            }
        }
    }

    private var feedView: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: LabSpacing.m) {
                sectionPicker
                chipsBar
                statusHeader
                if allEnabledSourcesFailed {
                    ErrorStateView(
                        title: "All sources unreachable",
                        detail: "None of your \(enabledSourceCount) enabled sources could be reached.",
                        retry: { Task { await news.refresh() } }
                    )
                    .glassSurface(in: RoundedRectangle(cornerRadius: 18))
                } else if shown.isEmpty && news.state.isLoading {
                    ForEach(0..<4, id: \.self) { _ in
                        LoadingCard(lines: 3)
                    }
                } else if shown.isEmpty {
                    EmptyStateView(
                        icon: "sparkle.magnifyingglass",
                        title: news.state.query.isEmpty ? "No cached items yet" : "No matches",
                        message: news.state.query.isEmpty
                            ? "Pull down to scan arXiv, Phys.org, NASA, Quanta and more."
                            : "Try a different search.",
                        actionTitle: "Refresh now",
                        action: { Task { await news.refresh() } }
                    )
                } else {
                    ForEach(shown) { item in
                        NewsRow(item: item, openInReader: true, store: news)
                    }
                    if news.state.isLoading {
                        HStack(spacing: 8) {
                            ProgressView().controlSize(.small)
                            Text("Fetching more discoveries…")
                                .font(LabFont.mono(11.5))
                                .foregroundStyle(.secondary)
                        }
                    }
                }
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.bottom, LabSpacing.xl)
        }
        .refreshable { await news.refresh() }
        .searchable(text: $news.state.query, prompt: "Search breakthroughs…")
    }

    private var savedView: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: LabSpacing.m) {
                sectionPicker
                if savedShown.isEmpty {
                    EmptyStateView(
                        icon: "star.slash",
                        title: "No saved articles",
                        message: "Tap the star on any story to keep it here. Saved items stay readable offline."
                    )
                } else {
                    HStack(spacing: 8) {
                        Image(systemName: "book.star")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(accent)
                        Text("\(savedShown.count) saved · available offline")
                            .font(LabFont.mono(11.5))
                            .foregroundStyle(.secondary)
                        Spacer()
                    }
                    .padding(.top, 2)
                    ForEach(savedShown) { item in
                        NewsRow(item: item, openInReader: true, store: news)
                    }
                }
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.bottom, LabSpacing.xl)
        }
        .searchable(text: $news.state.query, prompt: "Search saved articles…")
    }

    private var sectionPicker: some View {
        Picker("Section", selection: $tab) {
            Text("Feed").tag(DiscoveriesTab.feed)
            Text("Saved").tag(DiscoveriesTab.saved)
        }
        .pickerStyle(.segmented)
        .labelsHidden()
        .frame(maxWidth: 220)
        .frame(maxWidth: .infinity, alignment: .center)
        .padding(.top, 2)
    }

    private var chipsBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: LabSpacing.xs) {
                filterChip(label: "All", icon: "tray.full", active: selectedSources == nil) {
                    selectedSources = nil
                }
                ForEach(SourceChip.catalog.filter { chip in
                    chip.ids.contains { prefs.isEnabled($0) }
                }) { chip in
                    filterChip(label: chip.label, icon: nil, active: chipIsActive(chip)) {
                        toggleSourceChip(chip)
                    }
                }
                dividerDot
                ForEach(FeedSource.Category.allCases, id: \.self) { cat in
                    filterChip(label: cat.rawValue, icon: cat.icon, active: news.state.category == cat) {
                        news.state.category = news.state.category == cat ? nil : cat
                    }
                }
                dividerDot
                filterChip(label: "Breakthroughs", icon: "flame.fill", active: onlyBreakthroughs) {
                    onlyBreakthroughs.toggle()
                }
            }
            .padding(.vertical, 2)
        }
    }

    private var dividerDot: some View {
        Circle()
            .fill(Color.primary.opacity(0.25))
            .frame(width: 4, height: 4)
            .padding(.horizontal, 5)
    }

    private func chipIsActive(_ chip: SourceChip) -> Bool {
        guard let sel = selectedSources else { return false }
        return chip.ids.allSatisfy { sel.contains($0) }
    }

    private func toggleSourceChip(_ chip: SourceChip) {
        var sel = selectedSources ?? []
        if chip.ids.allSatisfy({ sel.contains($0) }) {
            for id in chip.ids { sel.remove(id) }
        } else {
            for id in chip.ids { sel.insert(id) }
        }
        selectedSources = sel.isEmpty ? nil : sel
    }

    private func filterChip(label: String, icon: String?, active: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 5) {
                if let icon {
                    Image(systemName: icon)
                        .font(.system(size: 10, weight: .semibold))
                }
                Text(label)
                    .font(LabFont.mono(11.5, weight: .semibold))
                    .tracking(0.3)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 7)
            .background(Capsule().fill(active ? accent.opacity(0.20) : Color.primary.opacity(0.05)))
            .overlay(Capsule().strokeBorder(active ? accent.opacity(0.55) : Color.primary.opacity(0.12), lineWidth: 1))
            .foregroundStyle(active ? accent : Color.primary.opacity(0.65))
        }
        .buttonStyle(.borderless)
    }

    private var statusHeader: some View {
        VStack(alignment: .leading, spacing: LabSpacing.xs) {
            if let updated = news.state.lastUpdated {
                HStack(spacing: 8) {
                    Circle().fill(LabPalette.ok(ThemeStore.shared.effectiveDark)).frame(width: 7, height: 7)
                    Text("\(shown.count) items · sources refreshed \(updated.formatted(.relative(presentation: .named)))")
                        .font(LabFont.mono(11.5))
                        .foregroundStyle(.secondary)
                    Spacer()
                    if news.state.isLoading { ProgressView().controlSize(.small) }
                }
            }
            if let failed = failedLine {
                Label(failed, systemImage: "wifi.exclamationmark")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private var failedLine: String? {
        guard !news.state.failedSources.isEmpty else { return nil }
        return "Unreachable: \(news.state.failedSources.prefix(3).joined(separator: ", "))"
    }
}

struct SourceChip: Identifiable {
    let label: String
    let ids: [String]
    var id: String { label }

    static let catalog: [SourceChip] = [
        SourceChip(label: "arXiv", ids: ["arxiv-hepth", "arxiv-astro"]),
        SourceChip(label: "Quanta", ids: ["quanta"]),
        SourceChip(label: "Phys", ids: ["phys-physics", "phys-space"]),
        SourceChip(label: "NASA", ids: ["nasa"]),
        SourceChip(label: "Nature", ids: ["nature"]),
        SourceChip(label: "Science", ids: ["science"]),
        SourceChip(label: "SD-BH", ids: ["sd-bh"]),
        SourceChip(label: "SD-Cosmo", ids: ["sd-cosmo"]),
        SourceChip(label: "SD-Q", ids: ["sd-quantum"]),
        SourceChip(label: "NewSci", ids: ["newscientist"]),
        SourceChip(label: "Space", ids: ["spacecom"])
    ]
}

struct SourceManagerSheet: View {
    @State private var prefs = SourcePreferences.shared
    @Environment(\.dismiss) private var dismiss

    private var accent: Color { LabPalette.accent(ThemeStore.shared.effectiveDark) }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    ForEach(FeedCatalog.all) { src in
                        sourceRow(src)
                    }
                } footer: {
                    Text("Disabled sources are skipped on refresh. Bookmarks stay available either way.")
                }
            }
            .navigationTitle("Sources")
            #if os(iOS)
            .navigationBarTitleDisplayMode(.inline)
            #endif
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
            .safeAreaInset(edge: .bottom) {
                Button {
                    prefs.enableAll()
                } label: {
                    Label("Enable all \(FeedCatalog.all.count) sources", systemImage: "checkmark.circle")
                }
                .buttonStyle(.glassLabProminent)
                .padding(.bottom, LabSpacing.m)
            }
        }
        .presentationDetents([.medium, .large])
    }

    private func sourceRow(_ src: FeedSource) -> some View {
        HStack(spacing: 12) {
            Image(systemName: src.category.icon)
                .font(.system(size: 14, weight: .semibold))
                .foregroundStyle(prefs.isEnabled(src.id) ? accent : Color.secondary)
                .frame(width: 24)
            VStack(alignment: .leading, spacing: 2) {
                Text(src.name)
                    .font(.callout.weight(.semibold))
                    .foregroundStyle(.primary)
                Text(src.url.host() ?? src.id)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Toggle("", isOn: toggleBinding(for: src.id))
                .labelsHidden()
        }
    }

    private func toggleBinding(for id: String) -> Binding<Bool> {
        Binding(
            get: { prefs.isEnabled(id) },
            set: { _ in prefs.toggle(id) }
        )
    }
}

struct NewsRow: View {
    let item: FeedItem
    var compact = false
    var openInReader = false
    var store: NewsStore = NewsStore.shared

    var body: some View {
        Group {
            if openInReader {
                NavigationLink(value: item) { rowContent }
            } else {
                Link(destination: item.link) { rowContent }
            }
        }
        .buttonStyle(.borderless)
        .overlay(alignment: .topTrailing) { bookmarkBadge }
    }

    private var rowContent: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 6) {
                Label(item.sourceName, systemImage: item.category.icon)
                    .font(LabFont.mono(10.5, weight: .semibold))
                    .tracking(0.4)
                    .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                if NewsStore.isBreakthrough(item) {
                    Text("BREAKTHROUGH?")
                        .font(LabFont.mono(9, weight: .bold))
                        .tracking(1)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(RoundedRectangle(cornerRadius: 4).fill(LabPalette.hot(ThemeStore.shared.effectiveDark).opacity(0.18)))
                        .foregroundStyle(LabPalette.hot(ThemeStore.shared.effectiveDark))
                }
                Spacer()
                Text(item.published, format: .relative(presentation: .named))
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
            Text(item.title)
                .font(compact ? .subheadline.weight(.semibold) : .headline)
                .multilineTextAlignment(.leading)
                .lineLimit(compact ? 2 : 3)
            if !compact {
                if !item.summary.isEmpty {
                    Text(item.summary)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .lineLimit(3)
                        .multilineTextAlignment(.leading)
                }
            }
        }
        .padding(compact ? LabSpacing.s : LabSpacing.m)
        .glassSurface(in: RoundedRectangle(cornerRadius: compact ? 14 : 18))
    }

    private var bookmarkBadge: some View {
        Button {
            store.toggleBookmark(item)
        } label: {
            Image(systemName: store.isBookmarked(item) ? "star.fill" : "star")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(store.isBookmarked(item) ? LabPalette.warn(ThemeStore.shared.effectiveDark) : Color.secondary)
                .padding(6)
                .background(Circle().fill(.ultraThinMaterial))
        }
        .buttonStyle(.borderless)
        .padding(compact ? 6 : 9)
        .accessibilityLabel(store.isBookmarked(item) ? "Remove bookmark" : "Add bookmark")
    }
}
