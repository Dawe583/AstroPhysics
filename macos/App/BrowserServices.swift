import AppKit
import Foundation

@MainActor
protocol BrowserPanelServing: AnyObject {
    func showAlert(message: String, completion: @escaping @MainActor @Sendable () -> Void)
    func showConfirmation(message: String, completion: @escaping @MainActor @Sendable (Bool) -> Void)
    func chooseFiles(
        allowsMultipleSelection: Bool,
        allowsDirectories: Bool,
        completion: @escaping @MainActor @Sendable ([URL]?) -> Void
    )
    func chooseDownloadDestination(
        suggestedFilename: String,
        completion: @escaping @MainActor @Sendable (URL?) -> Void
    )
}

@MainActor
final class BrowserServiceCoordinator {
    private let panels: any BrowserPanelServing

    init(panels: any BrowserPanelServing) {
        self.panels = panels
    }

    func alert(_ message: String, completion: @escaping @MainActor @Sendable () -> Void) {
        panels.showAlert(message: message, completion: completion)
    }

    func confirm(_ message: String, completion: @escaping @MainActor @Sendable (Bool) -> Void) {
        panels.showConfirmation(message: message, completion: completion)
    }

    func selectFiles(
        multiple: Bool,
        directories: Bool,
        completion: @escaping @MainActor @Sendable ([URL]?) -> Void
    ) {
        panels.chooseFiles(
            allowsMultipleSelection: multiple,
            allowsDirectories: directories,
            completion: completion
        )
    }

    func downloadDestination(
        suggestedFilename: String,
        completion: @escaping @MainActor @Sendable (URL?) -> Void
    ) {
        panels.chooseDownloadDestination(
            suggestedFilename: suggestedFilename,
            completion: completion
        )
    }
}

@MainActor
final class AppKitBrowserPanelService: BrowserPanelServing {
    func showAlert(message: String, completion: @escaping @MainActor @Sendable () -> Void) {
        let alert = NSAlert()
        alert.messageText = "AstroLab"
        alert.informativeText = message
        alert.addButton(withTitle: "OK")
        present(alert) { _ in completion() }
    }

    func showConfirmation(message: String, completion: @escaping @MainActor @Sendable (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = "AstroLab"
        alert.informativeText = message
        alert.addButton(withTitle: "Potvrdit")
        alert.addButton(withTitle: "Zrušit")
        alert.alertStyle = .warning
        present(alert) { response in completion(response == .alertFirstButtonReturn) }
    }

    func chooseFiles(
        allowsMultipleSelection: Bool,
        allowsDirectories: Bool,
        completion: @escaping @MainActor @Sendable ([URL]?) -> Void
    ) {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = allowsMultipleSelection
        panel.canChooseDirectories = allowsDirectories
        panel.canChooseFiles = !allowsDirectories
        panel.canCreateDirectories = false
        present(panel) { response in
            completion(response == .OK ? panel.urls : nil)
        }
    }

    func chooseDownloadDestination(
        suggestedFilename: String,
        completion: @escaping @MainActor @Sendable (URL?) -> Void
    ) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = URL(fileURLWithPath: suggestedFilename).lastPathComponent
        panel.canCreateDirectories = true
        present(panel) { response in
            guard response == .OK, let url = panel.url else {
                completion(nil)
                return
            }
            // WKDownload requires a destination that does not already exist. NSSavePanel has
            // already confirmed replacement with the user before this point.
            if FileManager.default.fileExists(atPath: url.path) {
                do {
                    try FileManager.default.removeItem(at: url)
                } catch {
                    completion(nil)
                    return
                }
            }
            completion(url)
        }
    }

    private func present(_ alert: NSAlert, completion: @escaping @MainActor @Sendable (NSApplication.ModalResponse) -> Void) {
        if let window = NSApp.keyWindow ?? NSApp.mainWindow {
            alert.beginSheetModal(for: window, completionHandler: completion)
        } else {
            completion(alert.runModal())
        }
    }

    private func present(_ panel: NSSavePanel, completion: @escaping @MainActor @Sendable (NSApplication.ModalResponse) -> Void) {
        if let window = NSApp.keyWindow ?? NSApp.mainWindow {
            panel.beginSheetModal(for: window, completionHandler: completion)
        } else {
            completion(panel.runModal())
        }
    }
}
