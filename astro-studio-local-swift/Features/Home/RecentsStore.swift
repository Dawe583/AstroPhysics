import SwiftUI
import Observation

@Observable
final class RecentsStore {
    static let shared = RecentsStore()
    private static let key = "recentModules"
    private static let limit = 8

    private(set) var ids: [String] {
        didSet { UserDefaults.standard.set(ids, forKey: Self.key) }
    }

    private init() {
        ids = UserDefaults.standard.stringArray(forKey: Self.key) ?? []
    }

    func record(_ id: String) {
        var next = ids.filter { $0 != id }
        next.insert(id, at: 0)
        if next.count > Self.limit {
            next = Array(next.prefix(Self.limit))
        }
        if next != ids {
            ids = next
        }
    }
}
