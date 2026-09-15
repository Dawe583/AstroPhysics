// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI
// DockTabBar — stejny koncept jako web dock (Shell.tsx: FloatingNavDesktop/Mobile).
// iOS TabView limit: 5 primarnich tabu + More sheet se zbytkem (12 celkem jako web routy).
enum DockTab: String, CaseIterable, Hashable {
    case overview = "Prehled"
    case studies = "Studium"
    case projects = "Projekty"
    case research = "Vyzkum"
    case tasks = "Ukoly"
}

enum MoreRoute: String, CaseIterable, Hashable {
    case resources = "Zdroje"
    case roadmap = "Roadmapa"
    case lab = "Laborator"
    case viz = "Viz lab"
    case ladder = "Zebricek"
    case learn = "Uceni"
    case settings = "Nastaveni"
}

struct DockTabBar: View {
    @State private var tab: DockTab = .overview
    @State private var more: MoreRoute? = nil
    @State private var showMoreSheet = false

    var body: some View {
        TabView(selection: $tab) {
            OverviewView().tabItem { Label("Prehled", systemImage: "chart.bar") }.tag(DockTab.overview)
            StudiesView().tabItem { Label("Studium", systemImage: "book") }.tag(DockTab.studies)
            ProjectsView().tabItem { Label("Projekty", systemImage: "folder") }.tag(DockTab.projects)
            ResearchView().tabItem { Label("Vyzkum", systemImage: "pencil.and.list.clipboard") }.tag(DockTab.research)
            TasksView().tabItem { Label("Ukoly", systemImage: "checkmark.circle") }.tag(DockTab.tasks)
            MorePlaceholderView { showMoreSheet = true }
                .tabItem { Label("Vice", systemImage: "ellipsis.circle") }
        }
        .tint(.accentTeal)
        .sheet(isPresented: $showMoreSheet) {
            MoreSheet(selected: $more, isPresented: $showMoreSheet)
        }
        .sheet(item: $more) { route in
            NavigationStack {
                switch route {
                case .resources: ResourcesView()
                case .roadmap: RoadmapView()
                case .lab: LabView()
                case .viz: VizLabView()
                case .ladder: LadderView()
                case .learn: LearnView()
                case .settings: SettingsView()
                }
            }
        }
    }
}

private struct MorePlaceholderView: View {
    var open: () -> Void
    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: "ellipsis.circle").font(.largeTitle).foregroundStyle(.accentTeal)
            Text("Dalsi sekce najdete v menu Vice.")
            Button("Otevrit Vice", action: open).buttonStyle(.borderedProminent).tint(.accentTeal)
        }.padding()
    }
}

private struct MoreSheet: View {
    @Binding var selected: MoreRoute?
    @Binding var isPresented: Bool
    var body: some View {
        NavigationStack {
            List(MoreRoute.allCases, id: \.self) { r in
                Button(r.rawValue) { selected = r; isPresented = false }
            }
            .navigationTitle("Vice")
        }
        .presentationDetents([.medium, .large])
    }
}
