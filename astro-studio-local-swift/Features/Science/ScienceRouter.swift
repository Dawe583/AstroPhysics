import SwiftUI

struct ScienceRouter: View {
    let moduleID: String

    var body: some View {
        switch moduleID {
        case "periodic": PeriodicTableView()
        case "standard-model": StandardModelView()
        case "universe-timeline": UniverseTimelineView()
        case "spectral": SpectralToolsView()
        case "photometry": PhotometryView()
        case "time-systems": TimeSystemsView()
        case "solar-system": SolarSystemView()
        case "special-functions": SpecialFunctionsView()
        case "references": ReferencesView()
        default:
            ZStack {
                DeepSpaceBackground()
                EmptyStateView(icon: "flask", title: "Unknown module", message: moduleID)
            }
        }
    }
}
