import AppKit
import Foundation
import WebKit

private enum ResourceError {
    static func make(_ failure: BundledResourceFailure, url: URL) -> NSError {
        let code: Int
        let message: String
        switch failure {
        case .invalidOrigin:
            code = 400
            message = "Invalid bundled URL"
        case .unsafePath:
            code = 403
            message = "Unsafe bundled path"
        case .notFound:
            code = 404
            message = "Bundled resource not found: \(url.path)"
        }
        return NSError(
            domain: "com.dawe.astrolab.resources",
            code: code,
            userInfo: [NSLocalizedDescriptionKey: message]
        )
    }
}

@MainActor
private final class BundledResourceHandler: NSObject, WKURLSchemeHandler {
    private let resolver: BundledResourceResolver

    init(webRoot: URL) {
        self.resolver = BundledResourceResolver(webRoot: webRoot)
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: any WKURLSchemeTask) {
        guard let requestURL = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(ResourceError.make(.invalidOrigin, url: URL(string: "astrolab://invalid/")!))
            return
        }

        switch resolver.resolve(requestURL) {
        case .file(let fileURL, let mimeType):
            send(fileURL: fileURL, mimeType: mimeType, requestURL: requestURL, to: urlSchemeTask)
        case .historyFallback(let indexURL):
            send(fileURL: indexURL, mimeType: "text/html", requestURL: requestURL, to: urlSchemeTask)
        case .failure(let failure):
            urlSchemeTask.didFailWithError(ResourceError.make(failure, url: requestURL))
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: any WKURLSchemeTask) {}

    private func send(fileURL: URL, mimeType: String, requestURL: URL, to task: any WKURLSchemeTask) {
        do {
            let data = try Data(contentsOf: fileURL, options: [.mappedIfSafe])
            let textualTypes = ["application/javascript", "application/json", "application/manifest+json", "image/svg+xml"]
            let encoding = mimeType.hasPrefix("text/") || textualTypes.contains(mimeType) ? "utf-8" : nil
            let response = URLResponse(
                url: requestURL,
                mimeType: mimeType,
                expectedContentLength: data.count,
                textEncodingName: encoding
            )
            task.didReceive(response)
            task.didReceive(data)
            task.didFinish()
        } catch {
            task.didFailWithError(error)
        }
    }
}

@MainActor
private final class NavigationDelegate: NSObject, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    private let services: BrowserServiceCoordinator
    private var activeDownloads: [ObjectIdentifier: WKDownload] = [:]
    private var downloadDestinations: [ObjectIdentifier: URL] = [:]
    private var cancelledDownloads: Set<ObjectIdentifier> = []
    var didFinishNavigation: ((WKWebView) -> Void)?
    var didFailNavigation: ((Error) -> Void)?
    var didFinishDownload: ((URL) -> Void)?
    var didFailDownload: ((Error) -> Void)?
    var didCancelDownloadDestination: ((String) -> Void)?

    init(services: BrowserServiceCoordinator) {
        self.services = services
        super.init()
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }

        let sourceOrigin = navigationAction.sourceFrame.securityOrigin
        if TrustedDownloadPolicy.allows(
            url: url,
            sourceScheme: sourceOrigin.protocol,
            sourceHost: sourceOrigin.host,
            requestedByDownloadAttribute: navigationAction.shouldPerformDownload
        ) {
            decisionHandler(.download)
            return
        }

        switch NavigationPolicy.classify(url) {
        case .bundled:
            decisionHandler(.allow)
        case .external:
            NSWorkspace.shared.open(url)
            decisionHandler(.cancel)
        case .disallowed:
            decisionHandler(.cancel)
        }
    }

    func webView(
        _ webView: WKWebView,
        createWebViewWith configuration: WKWebViewConfiguration,
        for navigationAction: WKNavigationAction,
        windowFeatures: WKWindowFeatures
    ) -> WKWebView? {
        guard navigationAction.targetFrame == nil, let url = navigationAction.request.url else { return nil }
        switch NavigationPolicy.classify(url) {
        case .bundled:
            webView.load(navigationAction.request)
        case .external:
            NSWorkspace.shared.open(url)
        case .disallowed:
            break
        }
        return nil
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptAlertPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping @MainActor @Sendable () -> Void
    ) {
        services.alert(message, completion: completionHandler)
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptConfirmPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping @MainActor @Sendable (Bool) -> Void
    ) {
        services.confirm(message, completion: completionHandler)
    }

    func webView(
        _ webView: WKWebView,
        runOpenPanelWith parameters: WKOpenPanelParameters,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping @MainActor @Sendable ([URL]?) -> Void
    ) {
        services.selectFiles(
            multiple: parameters.allowsMultipleSelection,
            directories: parameters.allowsDirectories,
            completion: completionHandler
        )
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        retain(download)
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        retain(download)
    }

    func download(
        _ download: WKDownload,
        decideDestinationUsing response: URLResponse,
        suggestedFilename: String,
        completionHandler: @escaping @MainActor @Sendable (URL?) -> Void
    ) {
        let identifier = ObjectIdentifier(download)
        services.downloadDestination(suggestedFilename: suggestedFilename) { [weak self] destination in
            if let destination {
                self?.downloadDestinations[identifier] = destination
            } else {
                self?.cancelledDownloads.insert(identifier)
                self?.didCancelDownloadDestination?(suggestedFilename)
            }
            completionHandler(destination)
        }
    }

    func downloadDidFinish(_ download: WKDownload) {
        let identifier = ObjectIdentifier(download)
        let destination = downloadDestinations.removeValue(forKey: identifier)
        activeDownloads.removeValue(forKey: identifier)
        if let destination { didFinishDownload?(destination) }
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        let identifier = ObjectIdentifier(download)
        downloadDestinations.removeValue(forKey: identifier)
        activeDownloads.removeValue(forKey: identifier)
        if cancelledDownloads.remove(identifier) == nil {
            didFailDownload?(error)
        }
    }

    private func retain(_ download: WKDownload) {
        activeDownloads[ObjectIdentifier(download)] = download
        download.delegate = self
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        didFinishNavigation?(webView)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        didFailNavigation?(error)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        didFailNavigation?(error)
    }
}

@MainActor
private final class SmokeTestRunner {
    private let webView: WKWebView
    private let navigationDelegate: NavigationDelegate
    private let routes = ["/", "/studies", "/lab"]
    private var routeIndex = 0
    private var routeDeadline = Date()
    private var globalTimeout: Timer?

    init(webView: WKWebView, navigationDelegate: NavigationDelegate) {
        self.webView = webView
        self.navigationDelegate = navigationDelegate
    }

    func start() {
        navigationDelegate.didFinishNavigation = { [weak self] webView in
            self?.waitForReactContent(in: webView)
        }
        navigationDelegate.didFailNavigation = { error in
            Self.finish(code: 1, message: "Smoke test navigation failed: \(error.localizedDescription)")
        }
        globalTimeout = Timer.scheduledTimer(withTimeInterval: 30, repeats: false) { _ in
            Self.finish(code: 1, message: "Smoke test timed out after 30 seconds")
        }
        loadCurrentRoute()
    }

    private func loadCurrentRoute() {
        let route = routes[routeIndex]
        routeDeadline = Date().addingTimeInterval(12)
        guard let url = URL(string: "\(bundledScheme)://\(bundledHost)\(route)") else {
            Self.finish(code: 1, message: "Smoke test could not create URL for \(route)")
        }
        webView.load(URLRequest(url: url))
    }

    private func waitForReactContent(in webView: WKWebView) {
        let expectedRoute = routes[routeIndex]
        let marker: String
        switch expectedRoute {
        case "/": marker = "[data-route='/'] h1"
        case "/studies": marker = "[data-route='/studies'] .studies-page h2"
        case "/lab": marker = "[data-route='/lab'] .math-formula--display"
        default: marker = "[data-route='\(expectedRoute)']"
        }
        let formulaCheck = expectedRoute == "/lab" ? """
          const formulas = Array.from(document.querySelectorAll('.math-formula--display[role="region"][tabindex="0"][aria-label]'));
          const formula = formulas.find((item) => item.scrollWidth > item.clientWidth);
          if (!formula || !formula.querySelector('.katex-mathml')) return false;
          formula.scrollLeft = 0;
          formula.focus();
          formula.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
          if (formula.scrollLeft <= 0) return false;
        """ : ""
        let script = """
        (() => {
          if (window.location.pathname !== '\(expectedRoute)') return false;
          if (!document.querySelector("\(marker)")) return false;
          if (document.querySelector('[role="alert"], [aria-label="Načítání stránky"]')) return false;
          \(formulaCheck)
          return true;
        })()
        """
        webView.evaluateJavaScript(script) { [weak self] result, error in
            guard let self else { return }
            if error == nil, (result as? Bool) == true {
                print("Smoke route passed: \(expectedRoute)")
                routeIndex += 1
                if routeIndex == routes.count {
                    globalTimeout?.invalidate()
                    Self.finish(code: 0, message: "AstroLab WKWebView smoke test passed")
                }
                loadCurrentRoute()
                return
            }

            guard Date() < routeDeadline else {
                Self.finish(code: 1, message: "React content did not appear for \(expectedRoute)")
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self, weak webView] in
                guard let self, let webView else { return }
                self.waitForReactContent(in: webView)
            }
        }
    }

    nonisolated private static func finish(code: Int32, message: String) -> Never {
        let stream = code == 0 ? stdout : stderr
        fputs(message + "\n", stream)
        fflush(stream)
        exit(code)
    }
}

@MainActor
private final class NativeServicesTestPanels: BrowserPanelServing {
    let outputDirectory: URL

    init(outputDirectory: URL) {
        self.outputDirectory = outputDirectory
    }

    func showAlert(message: String, completion: @escaping @MainActor @Sendable () -> Void) {
        completion()
    }

    func showConfirmation(message: String, completion: @escaping @MainActor @Sendable (Bool) -> Void) {
        completion(true)
    }

    func chooseFiles(
        allowsMultipleSelection: Bool,
        allowsDirectories: Bool,
        completion: @escaping @MainActor @Sendable ([URL]?) -> Void
    ) {
        completion(nil)
    }

    func chooseDownloadDestination(
        suggestedFilename: String,
        completion: @escaping @MainActor @Sendable (URL?) -> Void
    ) {
        if suggestedFilename == "cancel.txt" {
            completion(nil)
            return
        }
        let destination = outputDirectory.appendingPathComponent(URL(fileURLWithPath: suggestedFilename).lastPathComponent)
        try? FileManager.default.removeItem(at: destination)
        completion(destination)
    }
}

@MainActor
private final class NativeBrowserServicesTestRunner {
    private let webView: WKWebView
    private let navigationDelegate: NavigationDelegate
    private let outputDirectory: URL
    private let expected: [String: Data] = [
        "native-backup.json": Data("{\"version\":1,\"name\":\"AstroLab\"}\n".utf8),
        "native-notes.md": Data("# AstroLab\n\n$E=mc^2$\n".utf8),
    ]
    private var verified: Set<String> = []
    private var cancellationObserved = false
    private var started = false
    private var timeout: Timer?

    init(webView: WKWebView, navigationDelegate: NavigationDelegate, outputDirectory: URL) {
        self.webView = webView
        self.navigationDelegate = navigationDelegate
        self.outputDirectory = outputDirectory
    }

    func start() {
        navigationDelegate.didFinishNavigation = { [weak self] _ in self?.waitForApplication() }
        navigationDelegate.didFailNavigation = { error in
            Self.finish(code: 1, message: "Native services navigation failed: \(error.localizedDescription)")
        }
        navigationDelegate.didFinishDownload = { [weak self] url in self?.verifyDownload(at: url) }
        navigationDelegate.didFailDownload = { error in
            Self.finish(code: 1, message: "Native services download failed: \(error.localizedDescription)")
        }
        navigationDelegate.didCancelDownloadDestination = { [weak self] filename in
            if filename == "cancel.txt" {
                self?.cancellationObserved = true
                self?.finishIfComplete()
            }
        }
        timeout = Timer.scheduledTimer(withTimeInterval: 30, repeats: false) { _ in
            Self.finish(code: 1, message: "Native services test timed out after 30 seconds")
        }
        let url = URL(string: "\(bundledScheme)://\(bundledHost)/")!
        webView.load(URLRequest(url: url))
    }

    private func waitForApplication() {
        guard !started else { return }
        let readyScript = "Boolean(document.querySelector(\"[data-route='/'] h1\") && !document.querySelector(\"[role='alert'], [aria-label='Načítání stránky']\"))"
        webView.evaluateJavaScript(readyScript) { [weak self] result, error in
            guard let self else { return }
            if error == nil, (result as? Bool) == true {
                started = true
                triggerExports()
                return
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in self?.waitForApplication() }
        }
    }

    private func triggerExports() {
        let script = """
        (() => {
          const save = (name, base64) => {
            const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
            const url = URL.createObjectURL(new Blob([bytes]));
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = name;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
          };
          save('native-backup.json', 'eyJ2ZXJzaW9uIjoxLCJuYW1lIjoiQXN0cm9MYWIifQo=');
          setTimeout(() => save('native-notes.md', 'IyBBc3Ryb0xhYgoKJEU9bWNeMiQK'), 150);
          setTimeout(() => save('cancel.txt', 'Y2FuY2VsCg=='), 300);
          return true;
        })()
        """
        webView.evaluateJavaScript(script) { _, error in
            if let error {
                Self.finish(code: 1, message: "Could not trigger packaged exports: \(error.localizedDescription)")
            }
        }
    }

    private func verifyDownload(at url: URL) {
        guard let expectedData = expected[url.lastPathComponent] else {
            Self.finish(code: 1, message: "Unexpected native export: \(url.lastPathComponent)")
        }
        do {
            let actual = try Data(contentsOf: url)
            guard actual == expectedData else {
                Self.finish(code: 1, message: "Native export bytes differed: \(url.lastPathComponent)")
            }
            verified.insert(url.lastPathComponent)
            finishIfComplete()
        } catch {
            Self.finish(code: 1, message: "Could not read native export: \(error.localizedDescription)")
        }
    }

    private func finishIfComplete() {
        guard verified == Set(expected.keys), cancellationObserved else { return }
        timeout?.invalidate()
        try? FileManager.default.removeItem(at: outputDirectory)
        Self.finish(code: 0, message: "AstroLab packaged WKWebView exports passed (exact JSON/Markdown bytes; cancel preserved)")
    }

    nonisolated private static func finish(code: Int32, message: String) -> Never {
        let stream = code == 0 ? stdout : stderr
        fputs(message + "\n", stream)
        fflush(stream)
        exit(code)
    }
}

@MainActor
private final class AppDelegate: NSObject, NSApplicationDelegate {
    private let smokeTest: Bool
    private let nativeServicesTest: Bool
    private var window: NSWindow?
    private var navigationDelegate: NavigationDelegate?
    private var resourceHandler: BundledResourceHandler?
    private var smokeRunner: SmokeTestRunner?
    private var nativeServicesRunner: NativeBrowserServicesTestRunner?

    init(smokeTest: Bool, nativeServicesTest: Bool) {
        self.smokeTest = smokeTest
        self.nativeServicesTest = nativeServicesTest
        super.init()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let resources = Bundle.main.resourceURL else {
            showStartupError("The application bundle has no Resources directory.")
            return
        }
        let webRoot = resources.appendingPathComponent("Web", isDirectory: true)
        let indexURL = webRoot.appendingPathComponent("index.html")
        guard FileManager.default.fileExists(atPath: indexURL.path) else {
            showStartupError("Bundled web resources are missing. Reinstall AstroLab from the DMG.")
            return
        }

        let handler = BundledResourceHandler(webRoot: webRoot)
        let nativeTestDirectory = FileManager.default.temporaryDirectory.appendingPathComponent("astrolab-native-services-\(UUID().uuidString)")
        let panels: any BrowserPanelServing
        if nativeServicesTest {
            do {
                try FileManager.default.createDirectory(at: nativeTestDirectory, withIntermediateDirectories: true)
            } catch {
                showStartupError("Could not create native services test directory: \(error.localizedDescription)")
                return
            }
            panels = NativeServicesTestPanels(outputDirectory: nativeTestDirectory)
        } else {
            panels = AppKitBrowserPanelService()
        }
        let services = BrowserServiceCoordinator(panels: panels)
        let delegate = NavigationDelegate(services: services)
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(handler, forURLScheme: bundledScheme)
        let webView = WKWebView(frame: NSRect(x: 0, y: 0, width: 320, height: 900), configuration: configuration)
        webView.navigationDelegate = delegate
        webView.uiDelegate = delegate
        resourceHandler = handler
        navigationDelegate = delegate

        if !smokeTest {
            delegate.didFailNavigation = { [weak self] error in
                self?.showStartupError("A bundled page failed to load: \(error.localizedDescription)")
            }
        }

        if smokeTest {
            let runner = SmokeTestRunner(webView: webView, navigationDelegate: delegate)
            smokeRunner = runner
            runner.start()
            return
        }

        if nativeServicesTest {
            let runner = NativeBrowserServicesTestRunner(
                webView: webView,
                navigationDelegate: delegate,
                outputDirectory: nativeTestDirectory
            )
            nativeServicesRunner = runner
            runner.start()
            return
        }

        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1280, height: 820),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "AstroLab"
        window.minSize = NSSize(width: 760, height: 560)
        window.center()
        window.contentView = webView
        window.makeKeyAndOrderFront(nil)
        self.window = window

        webView.load(URLRequest(url: URL(string: "\(bundledScheme)://\(bundledHost)/")!))
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        true
    }

    private func showStartupError(_ message: String) {
        if smokeTest || nativeServicesTest {
            fputs("Native test failed: \(message)\n", stderr)
            exit(1)
        }

        let label = NSTextField(wrappingLabelWithString: "AstroLab could not start\n\n\(message)")
        label.alignment = .center
        label.font = NSFont.systemFont(ofSize: 17, weight: .medium)
        let container = NSView(frame: NSRect(x: 0, y: 0, width: 640, height: 360))
        label.frame = container.bounds.insetBy(dx: 48, dy: 48)
        label.autoresizingMask = [.width, .height]
        container.addSubview(label)

        let window = NSWindow(
            contentRect: container.bounds,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "AstroLab — Startup Error"
        window.contentView = container
        window.center()
        window.makeKeyAndOrderFront(nil)
        self.window = window
        NSApp.activate(ignoringOtherApps: true)
    }
}

if CommandLine.arguments.contains("--self-test") {
    do {
        try WrapperSelfTests.run()
        exit(0)
    } catch {
        fputs("AstroLab wrapper self-test failed: \(error)\n", stderr)
        exit(1)
    }
}

let application = NSApplication.shared
application.setActivationPolicy(.regular)
private let appDelegate = AppDelegate(
    smokeTest: CommandLine.arguments.contains("--smoke-test"),
    nativeServicesTest: CommandLine.arguments.contains("--native-services-test")
)
application.delegate = appDelegate
application.run()
