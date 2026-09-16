import Foundation

enum WrapperSelfTestError: Error, CustomStringConvertible {
    case assertion(String)

    var description: String {
        switch self {
        case .assertion(let message): return message
        }
    }
}

@MainActor
private final class TestValue<Value> {
    var value: Value
    init(_ value: Value) { self.value = value }
}

@MainActor
private final class ScriptedPanelService: BrowserPanelServing {
    var confirmationResults: [Bool] = []
    var fileResults: [[URL]?] = []
    var downloadResults: [URL?] = []
    var fileRequests: [(multiple: Bool, directories: Bool)] = []
    var alerts: [String] = []

    func showAlert(message: String, completion: @escaping @MainActor @Sendable () -> Void) {
        alerts.append(message)
        completion()
    }

    func showConfirmation(message: String, completion: @escaping @MainActor @Sendable (Bool) -> Void) {
        completion(confirmationResults.removeFirst())
    }

    func chooseFiles(
        allowsMultipleSelection: Bool,
        allowsDirectories: Bool,
        completion: @escaping @MainActor @Sendable ([URL]?) -> Void
    ) {
        fileRequests.append((allowsMultipleSelection, allowsDirectories))
        completion(fileResults.removeFirst())
    }

    func chooseDownloadDestination(
        suggestedFilename: String,
        completion: @escaping @MainActor @Sendable (URL?) -> Void
    ) {
        completion(downloadResults.removeFirst())
    }
}

enum WrapperSelfTests {
    @MainActor
    static func run() throws {
        let manager = FileManager.default
        let fixtureRoot = manager.temporaryDirectory.appendingPathComponent("astrolab-policy-tests-\(UUID().uuidString)")
        let webRoot = fixtureRoot.appendingPathComponent("Web")
        let outside = fixtureRoot.appendingPathComponent("outside.txt")
        try manager.createDirectory(at: webRoot.appendingPathComponent("assets"), withIntermediateDirectories: true)
        try Data("index".utf8).write(to: webRoot.appendingPathComponent("index.html"))
        try Data("js".utf8).write(to: webRoot.appendingPathComponent("assets/app.js"))
        try Data("outside".utf8).write(to: outside)
        try manager.createSymbolicLink(at: webRoot.appendingPathComponent("escape"), withDestinationURL: outside)
        defer { try? manager.removeItem(at: fixtureRoot) }

        let canonicalIndex = webRoot.appendingPathComponent("index.html").standardizedFileURL.resolvingSymlinksInPath()
        let resolver = BundledResourceResolver(webRoot: webRoot)

        try expect(resolver.resolve(url("astrolab://app/")) == .file(canonicalIndex, mimeType: "text/html"), "root must resolve index.html")
        try expect(resolver.resolve(url("astrolab://app/studies")) == .historyFallback(canonicalIndex), "extensionless route must use history fallback")
        try expect(resolver.resolve(url("astrolab://app/missing.js")) == .failure(.notFound), "missing extensionful asset must fail")
        try expect(resolver.resolve(url("astrolab://app/assets")) == .failure(.notFound), "exact /assets must never fall back")
        try expect(resolver.resolve(url("astrolab://app/assets/missing")) == .failure(.notFound), "/assets child must never fall back")
        try expect(resolver.resolve(url("astrolab://app/%2e%2e/outside.txt")) == .failure(.unsafePath), "percent-decoded traversal must fail")
        try expect(resolver.resolve(url("astrolab://app/safe%2F..%2Foutside.txt")) == .failure(.unsafePath), "encoded slash must fail")
        try expect(resolver.resolve(url("astrolab://app/safe%5Coutside.txt")) == .failure(.unsafePath), "encoded backslash must fail")
        try expect(resolver.resolve(url("astrolab://app/safe%00outside.txt")) == .failure(.unsafePath), "encoded NUL must fail")
        try expect(resolver.resolve(url("astrolab://app/escape")) == .failure(.unsafePath), "symlink escape must fail")
        try expect(resolver.resolve(url("https://app/studies")) == .failure(.invalidOrigin), "wrong scheme must fail")
        try expect(resolver.resolve(url("astrolab://other/studies")) == .failure(.invalidOrigin), "wrong host must fail")

        try expect(BundledResourceResolver.mimeType(forExtension: "html") == "text/html", "HTML MIME mapping")
        try expect(BundledResourceResolver.mimeType(forExtension: "js") == "application/javascript", "JavaScript MIME mapping")
        try expect(BundledResourceResolver.mimeType(forExtension: "webmanifest") == "application/manifest+json", "manifest MIME mapping")
        try expect(BundledResourceResolver.mimeType(forExtension: "png") == "image/png", "PNG MIME mapping")
        try expect(BundledResourceResolver.mimeType(forExtension: "woff2") == "font/woff2", "WOFF2 MIME mapping")
        try expect(BundledResourceResolver.mimeType(forExtension: "unknown") == "application/octet-stream", "unknown MIME mapping")

        try expect(NavigationPolicy.classify(url("astrolab://app/studies")) == .bundled, "bundled navigation classification")
        try expect(NavigationPolicy.classify(url("https://example.com")) == .external, "HTTPS navigation classification")
        try expect(NavigationPolicy.classify(url("http://example.com")) == .external, "HTTP navigation classification")
        try expect(NavigationPolicy.classify(url("file:///tmp/index.html")) == .disallowed, "file navigation classification")
        try expect(NavigationPolicy.classify(url("astrolab://other/")) == .disallowed, "other custom host classification")
        try expect(
            TrustedDownloadPolicy.allows(
                url: url("blob:astrolab://app/export"),
                sourceScheme: "astrolab",
                sourceHost: "app",
                requestedByDownloadAttribute: true
            ),
            "bundled blob download must be trusted"
        )
        try expect(
            !TrustedDownloadPolicy.allows(
                url: url("javascript:alert(1)"),
                sourceScheme: "astrolab",
                sourceHost: "app",
                requestedByDownloadAttribute: true
            ),
            "arbitrary schemes must not become downloads"
        )
        try expect(
            !TrustedDownloadPolicy.allows(
                url: url("blob:https://evil.example/export"),
                sourceScheme: "https",
                sourceHost: "evil.example",
                requestedByDownloadAttribute: true
            ),
            "external origins must not create trusted downloads"
        )

        let selected = [fixtureRoot.appendingPathComponent("one.md"), fixtureRoot.appendingPathComponent("two.md")]
        let directory = fixtureRoot.appendingPathComponent("folder")
        let destination = fixtureRoot.appendingPathComponent("export.json")
        let panels = ScriptedPanelService()
        panels.confirmationResults = [false, true]
        panels.fileResults = [selected, nil, [directory]]
        panels.downloadResults = [destination, nil]
        let services = BrowserServiceCoordinator(panels: panels)

        let alertCompleted = TestValue(false)
        services.alert("Import complete") { alertCompleted.value = true }
        try expect(alertCompleted.value && panels.alerts == ["Import complete"], "alert must complete after presentation")

        let firstConfirmation = TestValue<Bool?>(nil)
        let secondConfirmation = TestValue<Bool?>(nil)
        services.confirm("Delete?") { firstConfirmation.value = $0 }
        services.confirm("Delete?") { secondConfirmation.value = $0 }
        try expect(firstConfirmation.value == false, "confirmation cancel must remain false")
        try expect(secondConfirmation.value == true, "confirmation accept must remain true")

        let files = TestValue<[URL]?>(nil)
        let cancelledFiles = TestValue<[URL]?>(selected)
        let chosenDirectory = TestValue<[URL]?>(nil)
        services.selectFiles(multiple: true, directories: false) { files.value = $0 }
        services.selectFiles(multiple: false, directories: false) { cancelledFiles.value = $0 }
        services.selectFiles(multiple: false, directories: true) { chosenDirectory.value = $0 }
        try expect(files.value == selected, "multiple file selection must preserve all URLs")
        try expect(cancelledFiles.value == nil, "file selection cancellation must return nil")
        try expect(chosenDirectory.value == [directory], "directory selection must preserve its URL")
        try expect(panels.fileRequests.map(\.multiple) == [true, false, false], "multiple-selection parameters must be forwarded")
        try expect(panels.fileRequests.map(\.directories) == [false, false, true], "directory parameters must be forwarded")

        let chosenDestination = TestValue<URL?>(nil)
        let cancelledDestination = TestValue<URL?>(destination)
        services.downloadDestination(suggestedFilename: "export.json") { chosenDestination.value = $0 }
        services.downloadDestination(suggestedFilename: "cancel.md") { cancelledDestination.value = $0 }
        try expect(chosenDestination.value == destination, "download destination must be returned")
        try expect(cancelledDestination.value == nil, "download cancellation must return nil")

        print("AstroLab wrapper self-tests passed (path, MIME, navigation, dialogs, files, downloads)")
    }

    private static func url(_ raw: String) -> URL {
        guard let value = URL(string: raw) else {
            preconditionFailure("Invalid self-test URL literal: \(raw)")
        }
        return value
    }

    private static func expect(_ condition: @autoclosure () -> Bool, _ message: String) throws {
        if !condition() { throw WrapperSelfTestError.assertion(message) }
    }
}
