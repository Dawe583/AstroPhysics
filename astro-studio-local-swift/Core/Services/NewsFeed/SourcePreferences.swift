import Foundation
import Observation

@Observable
final class SourcePreferences {
    static let shared = SourcePreferences()
    private static let key = "source_prefs"

    private(set) var enabled: Set<String> {
        didSet { UserDefaults.standard.set(Array(enabled), forKey: Self.key) }
    }

    private init() {
        if let stored = UserDefaults.standard.stringArray(forKey: Self.key) {
            enabled = Set(stored)
        } else {
            enabled = Set(FeedCatalog.all.map(\.id))
        }
    }

    func isEnabled(_ id: String) -> Bool { enabled.contains(id) }

    func toggle(_ id: String) {
        if enabled.contains(id) {
            enabled.remove(id)
        } else {
            enabled.insert(id)
        }
    }

    func enableAll() {
        enabled = Set(FeedCatalog.all.map(\.id))
    }
}
