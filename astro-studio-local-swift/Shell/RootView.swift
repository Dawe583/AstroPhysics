import SwiftUI

struct RootView: View {
    private enum Platform { case phone, pad }
    private let platform: Platform = {
        #if os(macOS)
        return .pad
        #else
        return UIDevice.current.userInterfaceIdiom == .phone ? .phone : .pad
        #endif
    }()

    var body: some View {
        platformView
            .modifier(SchemeWatcher())
            .preferredColorScheme(ThemeStore.shared.resolvedColorScheme)
            .onOpenURL { Router.shared.open(url: $0) }
            .modifier(PaletteHost())
    }

    @ViewBuilder
    private var platformView: some View {
        if platform == .phone {
            PhoneRoot()
        } else {
            PadRoot()
        }
    }
}

private struct PhoneRoot: View {
    @State private var selection = 0
    @State private var router = Router.shared

    var body: some View {
        #if os(iOS)
        if #available(iOS 26.0, *) {
            tabContent.tabBarMinimizeBehavior(.onScrollDown)
        } else {
            tabContent
        }
        #else
        tabContent
        #endif
    }

    private var tabContent: some View {
        TabView(selection: $selection) {
            HomeView()
                .tabItem { Label("Home", systemImage: "house") }
                .tag(0)
            LabsView()
                .tabItem { Label("Labs", systemImage: "atom") }
                .tag(1)
            DiscoveriesView()
                .tabItem { Label("Discoveries", systemImage: "sparkle.magnifyingglass") }
                .tag(2)
            AssistantView()
                .tabItem { Label("Assistant", systemImage: "brain") }
                .tag(3)
            SettingsView()
                .tabItem { Label("Settings", systemImage: "gearshape") }
                .tag(4)
        }
        .onChange(of: router.presentModule) { _, module in
            guard module != nil else { return }
            if selection != 1 { selection = 1 }
        }
    }
}
private struct PadRoot: View {
    @State private var selection: SidebarSection? = .home
    @State private var router = Router.shared

    static let libraryModules: [LabModule] =
        ModuleRegistry.scienceModules + ModuleRegistry.toolModules.filter { $0.category == .utility }

    var body: some View {
        NavigationSplitView {
            List(selection: $selection) {
                Section("String Lab") {
                    ForEach(SidebarSection.allCases) { section in
                        Button {
                            selection = section
                        } label: {
                            Label(section.title, systemImage: section.icon)
                        }
                        .buttonStyle(.plain)
                    }
                }
                Section("Library") {
                    ForEach(Self.libraryModules) { module in
                        Button {
                            Router.shared.presentModule = module
                        } label: {
                            Label(module.title, systemImage: module.symbol)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .navigationTitle("String Lab")
        } detail: {
            switch selection ?? .home {
            case .home: HomeView()
            case .labs: LabsView()
            case .discoveries: DiscoveriesView()
            case .assistant: AssistantView()
            case .settings: SettingsView()
            }
        }
        .onChange(of: router.presentModule) { _, module in
            guard module != nil else { return }
            if selection != .labs { selection = .labs }
        }
    }
}

enum SidebarSection: String, CaseIterable, Identifiable, Hashable {
    case home, labs, discoveries, assistant, settings

    var id: String { rawValue }

    var title: String {
        switch self {
        case .home: "Home"
        case .labs: "Labs"
        case .discoveries: "Discoveries"
        case .assistant: "Assistant"
        case .settings: "Settings"
        }
    }

    var icon: String {
        switch self {
        case .home: "house"
        case .labs: "atom"
        case .discoveries: "sparkle.magnifyingglass"
        case .assistant: "brain"
        case .settings: "gearshape"
        }
    }
}
