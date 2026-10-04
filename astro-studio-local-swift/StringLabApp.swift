import SwiftUI

@main
struct StringLabApp: App {
    init() {
        LabFont.register()
    }

    var body: some Scene {
        WindowGroup {
            RootView()
        }
        #if os(macOS)
        .commands {
            CommandMenu("Navigate") {
                Button("Command Palette") {
                    PalettePresenter.shared.present = true
                }
                .keyboardShortcut("k", modifiers: .command)

                Divider()

                ForEach(Array(ModuleRegistry.stringModules.prefix(5).enumerated()), id: \.element.id) { i, module in
                    Button(module.title) {
                        Router.shared.presentModule = module
                    }
                    .keyboardShortcut(KeyEquivalent(Character(String(i + 1))), modifiers: .command)
                }

                Divider()

                Button("Black Holes") { Router.shared.presentModule = ModuleRegistry.module(id: "bh") }
                Button("Simulation Studio") { Router.shared.presentModule = ModuleRegistry.module(id: "studio") }
                Button("Constants") { Router.shared.presentModule = ModuleRegistry.module(id: "constants") }

                Divider()

                Button("Refresh Discoveries") {
                    NotificationCenter.default.post(name: Notification.Name("refreshDiscoveries"), object: nil)
                }
                .keyboardShortcut("r", modifiers: .command)
            }
        }
        #endif
    }
}
