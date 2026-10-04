import SwiftUI

struct HomeView: View {
    @State private var news = NewsStore()
    @State private var showOnboarding = !UserDefaults.standard.bool(forKey: "onboardingDone")

    var body: some View {
        NavigationStack {
            ZStack {
                DeepSpaceBackground()
                ScrollView {
                    VStack(alignment: .leading, spacing: LabSpacing.l) {
                        header
                        recentsSection
                        verificationStats
                        keyNumbers
                        discoveriesPreview
                        quickLinks
                    }
                    .padding(.horizontal, LabSpacing.m)
                    .padding(.bottom, LabSpacing.xl)
                }
            }
            .navigationTitle("String Lab")
            #if os(iOS)
            .toolbarBackground(.hidden, for: .navigationBar)
            #endif
            .toolbar {
                #if os(iOS)
                ToolbarItem(placement: .topBarTrailing) { paletteButton }
                #else
                ToolbarItem(placement: .primaryAction) { paletteButton }
                #endif
            }
            .navigationDestination(for: LabModule.self) { module in
                ModuleRouter(module: module)
            }
            .sheet(isPresented: $showOnboarding) {
                OnboardingSheet()
                    .onDisappear { UserDefaults.standard.set(true, forKey: "onboardingDone") }
            }
        }
    }

    private var paletteButton: some View {
        Button {
            PalettePresenter.shared.isPresented = true
        } label: {
            Image(systemName: "magnifyingglass")
        }
        .accessibilityLabel("Search everything")
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("PROJECT_STRING")
                .font(LabFont.mono(11, weight: .bold))
                .tracking(2)
                .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
            Text("Machine-verified physics,\nanywhere you go.")
                .font(LabFont.display(30))
                .lineSpacing(2)
            Text("264 executable checks across string theory and astrophysics — derivations recomputed from first principles, not quoted.")
                .font(LabFont.prose(14))
                .foregroundStyle(.secondary)
                .padding(.top, 4)
        }
        .padding(.top, LabSpacing.s)
    }

    private var recentsSection: some View {
        let modules = RecentsStore.shared.ids.compactMap { ModuleRegistry.module(id: $0) }
        return Group {
            if !modules.isEmpty {
                VStack(alignment: .leading, spacing: 10) {
                    SectionHeader(title: "Recent", eyebrow: "Pick up where you left")
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: LabSpacing.s) {
                            ForEach(modules) { module in
                                NavigationLink(value: module) {
                                    RecentChip(module: module)
                                }
                                .buttonStyle(.borderless)
}
        .padding(LabSpacing.s)
        .glassSurface(in: RoundedRectangle(cornerRadius: 14))
    }
}

struct OnboardingSheet: View {
    var body: some View {
        ZStack {
            DeepSpaceBackground()
            VStack(spacing: 20) {
                Image(systemName: "atom")
                    .font(.system(size: 50))
                    .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                Text("Welcome to String Lab")
                    .font(LabFont.display(28))
                Text("264 machine-verified derivations across string theory and astrophysics. Live Discoveries feed, 12 science modules, 12 SceneKit scenes, and an AI assistant with live computation.")
                    .font(LabFont.prose(15))
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 20)
                Text("Three tabs on iPhone, sidebar on iPad/Mac. ⌘K opens the command palette anywhere.")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Button("Get Started") { }
                    .buttonStyle(.glassLabProminent)
                    .padding(.top, 8)
            }
            .padding(30)
        }
        .interactiveDismissDisabled()
    }
}
                        .padding(.vertical, 2)
                    }
                }
            }
        }
    }

    private var verificationStats: some View {
        GlassContainer {
            HStack(spacing: 12) {
                StatTile(label: "Checks", value: "264", note: "all passing", tone: .ok)
                StatTile(label: "Modules", value: "22", note: "string + astro")
            }
            HStack(spacing: 12) {
                StatTile(label: "Precision", value: "exact / 30 digits", note: "sympy · mpmath", tone: .accent)
                StatTile(label: "Falsifiers", value: "negative tests", note: "must fail — do fail", tone: .warn)
            }
        }
    }

    private var keyNumbers: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Anchor numbers", eyebrow: "Memorize these")
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                anchorCard("Bosonic string", "D = 26")
                anchorCard("Superstring", "D = 10")
                anchorCard("Anomaly-free groups", "dim = 496")
                anchorCard("ΛCDM age", "13.80 Gyr")
                anchorCard("NS compactness", "r_s/R ≈ 0.34")
                anchorCard("GW150914 strain", "~10⁻²¹")
            }
        }
    }

    private func anchorCard(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label.uppercased())
                .font(LabFont.mono(10, weight: .semibold))
                .tracking(0.8)
                .foregroundStyle(.secondary)
            Text(value)
                .font(LabFont.mono(16, weight: .bold))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LabSpacing.s)
        .background(RoundedRectangle(cornerRadius: 12).fill(.ultraThinMaterial))
    }

    private var discoveriesPreview: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                SectionHeader(title: "Latest discoveries", eyebrow: "Live feed")
                Spacer()
                NavigationLink {
                    DiscoveriesView()
                } label: {
                    Text("All")
                        .font(LabFont.mono(12, weight: .semibold))
                }
                .buttonStyle(.borderless)
            }
            if news.state.items.isEmpty {
                HStack(spacing: 8) {
                    if news.state.isLoading {
                        ProgressView()
                    }
                    Text(news.state.isLoading ? "Fetching the world…" : "Pull to refresh or tap All")
                        .foregroundStyle(.tertiary)
                        .font(.callout)
                }
                .frame(maxWidth: .infinity, alignment: .center)
                .padding(.vertical, 18)
                .glassSurface(in: RoundedRectangle(cornerRadius: 14))
            } else {
                ForEach(Array(news.state.items.prefix(3))) { item in
                    NewsRow(item: item, compact: true)
                }
            }
        }
        .task { await news.refreshIfStale() }
    }

    private var quickLinks: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionHeader(title: "Instruments", eyebrow: "Jump in")
            ForEach([ModuleRegistry.module(id: "st-workbench"), ModuleRegistry.module(id: "astro-wb"), ModuleRegistry.module(id: "studio")].compactMap(\.self)) { module in
                NavigationLink(value: module) {
                    ModuleRow(module: module)
                }
                .buttonStyle(.borderless)
            }
        }
    }
}

extension NewsStore {
    @MainActor
    func refreshIfStale() async {
        guard state.items.isEmpty else { return }
        await refresh()
    }
}

struct RecentChip: View {
    let module: LabModule

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: module.symbol)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
            Text(module.title)
                .font(.callout.weight(.semibold))
                .foregroundStyle(.primary)
                .lineLimit(1)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 9)
        .glassSurface(in: Capsule())
    }
}

struct ModuleRow: View {
    let module: LabModule

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: module.symbol)
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                .frame(width: 38, height: 38)
                .background(RoundedRectangle(cornerRadius: 10).fill(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.12)))
            VStack(alignment: .leading, spacing: 2) {
                Text(module.title)
                    .font(.headline)
                Text(module.subtitle)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            Spacer()
            Image(systemName: "chevron.right")
                .font(.caption.weight(.semibold))
                .foregroundStyle(.tertiary)
        }
        .padding(LabSpacing.s)
        .glassSurface(in: RoundedRectangle(cornerRadius: 14))
    }
}
