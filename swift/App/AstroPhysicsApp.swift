// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI
import SwiftData

// AstroPhysics — korenova App (SwiftUI 5 + SwiftData).
// Parita s webem: webapp/src/App.tsx (12 rout) + store/useDashboard.ts (ModelContainer).
// Build/test pozdeji na Macu — viz swift/README_BEZ_XCODU.md.
@main
struct AstroPhysicsApp: App {
    var sharedContainer: ModelContainer = {
        let schema = Schema([Study.self, Project.self, TaskItem.self, ObsLog.self])
        let config = ModelConfiguration(schema: schema, isStoredInMemoryOnly: false)
        do {
            return try ModelContainer(for: schema, configurations: [config])
        } catch {
            fatalError("SwiftData container selhal: \(error)")
        }
    }()

    var body: some Scene {
        WindowGroup {
            DockTabBar()
        }
        .modelContainer(sharedContainer)
    }
}
