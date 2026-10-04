import AppIntents
import Foundation

struct OpenModuleIntent: AppIntent {
    static var title: LocalizedStringResource = "Open Module"
    static var description: IntentDescription = "Open a specific physics module in String Lab"
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Module ID", description: "The module identifier to open")
    var moduleID: String?

    static var parameterSummary: some ParameterSummary {
        Summary("Open \(\.$moduleID)")
    }

    func perform() async throws -> some IntentResult {
        guard let id = moduleID, !id.isEmpty else {
            throw NSError(domain: "StringLab", code: 1, userInfo: [NSLocalizedDescriptionKey: "Module ID required"])
        }
        return .result(value: "Opened \(id)")
    }
}

struct LatestDiscoveriesIntent: AppIntent {
    static var title: LocalizedStringResource = "Latest Discoveries"
    static var description: IntentDescription = "Show latest scientific breakthroughs from String Lab's feed"
    static var openAppWhenRun: Bool = true

    func perform() async throws -> some IntentResult {
        return .result(value: "Showing latest discoveries")
    }
}

struct StringLabShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        [
            AppShortcut(
                intent: OpenModuleIntent(),
                phrases: [
                    "Open \(\.$moduleID) in String Lab",
                    "Show \(\.$moduleID) module"
                ],
                shortTitle: "Open Module",
                systemImageName: "atom"
            ),
            AppShortcut(
                intent: LatestDiscoveriesIntent(),
                phrases: [
                    "Show latest discoveries in String Lab",
                    "What's new in physics"
                ],
                shortTitle: "Latest Discoveries",
                systemImageName: "sparkle.magnifyingglass"
            )
        ]
    }
}