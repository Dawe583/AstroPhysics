import SwiftUI

struct LabsView: View {
    @State private var query = ""
    @State private var path = NavigationPath()
    @State private var router = Router.shared

    private var filteredString: [LabModule] {
        ModuleRegistry.stringModules.filter { matches($0) }
    }
    private var filteredAstro: [LabModule] {
        ModuleRegistry.astroModules.filter { matches($0) }
    }
    private var filteredTools: [LabModule] {
        ModuleRegistry.toolModules.filter { matches($0) }
    }

    private func matches(_ m: LabModule) -> Bool {
        guard !query.isEmpty else { return true }
        let q = query.lowercased()
        return m.title.lowercased().contains(q) || m.subtitle.lowercased().contains(q)
    }

    var body: some View {
        NavigationStack(path: $path) {
            ZStack {
                DeepSpaceBackground()
                List {
                    Section("String Theory") {
                        ForEach(filteredString) { module in
                            NavigationLink(value: module) { ModuleRow(module: module) }
                                .listRowBackground(Color.clear)
                                .listRowInsets(EdgeInsets())
                                .listRowSeparator(.hidden)
                        }
                    }
                    Section("Astrophysics") {
                        ForEach(filteredAstro) { module in
                            NavigationLink(value: module) { ModuleRow(module: module) }
                                .listRowBackground(Color.clear)
                                .listRowInsets(EdgeInsets())
                                .listRowSeparator(.hidden)
                        }
                    }
                    Section("Instruments") {
                        ForEach(filteredTools) { module in
                            NavigationLink(value: module) { ModuleRow(module: module) }
                                .listRowBackground(Color.clear)
                                .listRowInsets(EdgeInsets())
                                .listRowSeparator(.hidden)
                        }
                    }
                }
                .scrollContentBackground(.hidden)
                .searchable(text: $query, prompt: "Search modules")
                .navigationDestination(for: LabModule.self) { module in
                    ModuleRouter(module: module)
                }
            }
            .navigationTitle("Labs")
            .toolbar {
                #if os(iOS)
                ToolbarItem(placement: .topBarTrailing) { paletteButton }
                #else
                ToolbarItem(placement: .primaryAction) { paletteButton }
                #endif
            }
        }
        .onChange(of: router.presentModule) { _, module in
            routePending(module)
        }
        .onAppear {
            routePending(router.presentModule)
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

    private func routePending(_ module: LabModule?) {
        guard let module else { return }
        path.append(module)
        Router.shared.presentModule = nil
    }
}

struct ModuleRouter: View {
    let module: LabModule

    var body: some View {
        content
            .onAppear {
                RecentsStore.shared.record(module.id)
            }
    }

    @ViewBuilder
    private var content: some View {
        switch module.destination {
        case .overview:
            StringOverviewView()
        case .formulas(let groupFilter):
            FormulasBrowserView(groupFilter: groupFilter)
        case .theoryMap:
            TheoryMapView()
        case .hyperdrive:
            HyperdriveView()
        case .workbench:
            StringWorkbenchView()
        case .astroModule(let id):
            AstroModuleRouter(moduleID: id)
        case .astroWorkbench:
            AstroWorkbenchView()
        case .simulationStudio:
            SimulationStudioView()
        case .glossary:
            GlossaryView()
        case .constantsDB:
            ConstantsDBView()
        case .unitConverter:
            UnitConverterView()
        case .verification:
            VerificationView()
        case .constellation:
            ConstellationMapView()
        case .scienceModule(let id):
            ScienceRouter(moduleID: id)
        }
    }
}
