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
private final class NavigationDelegate: NSObject, WKNavigationDelegate, WKUIDelegate {
    var didFinishNavigation: ((WKWebView) -> Void)?
    var didFailNavigation: ((Error) -> Void)?

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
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
    private let routes = ["/", "/studies"]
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
        let script = """
        (() => {
          const root = document.getElementById('root');
          return Boolean(root && root.children.length > 0 && document.body.innerText.trim().length > 0 && window.location.pathname === '\(expectedRoute)');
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
private final class AppDelegate: NSObject, NSApplicationDelegate {
    private let smokeTest: Bool
    private var window: NSWindow?
    private var navigationDelegate: NavigationDelegate?
    private var resourceHandler: BundledResourceHandler?
    private var smokeRunner: SmokeTestRunner?

    init(smokeTest: Bool) {
        self.smokeTest = smokeTest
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
        let delegate = NavigationDelegate()
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(handler, forURLScheme: bundledScheme)
        let webView = WKWebView(frame: .zero, configuration: configuration)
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
        if smokeTest {
            fputs("Smoke test failed: \(message)\n", stderr)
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
private let appDelegate = AppDelegate(smokeTest: CommandLine.arguments.contains("--smoke-test"))
application.delegate = appDelegate
application.run()
