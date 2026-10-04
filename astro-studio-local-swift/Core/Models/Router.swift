import SwiftUI
import Observation

@Observable
final class Router {
    static let shared = Router()

    var presentModule: LabModule?
    var presentSection: SidebarSection?

    func open(moduleID: String) {
        guard let m = ModuleRegistry.module(id: moduleID) else { return }
        presentModule = m
    }

    func open(url: URL) {
        guard url.scheme == "stringlab" else { return }
        let parts = url.pathComponents.filter { $0 != "/" }
        guard let first = parts.first else { return }
        if first == "section", parts.count > 1,
           let section = SidebarSection(rawValue: parts[1]) {
            presentSection = section
            return
        }
        open(moduleID: first)
    }

    func consume() -> LabModule? {
        defer { presentModule = nil }
        return presentModule
    }
}
