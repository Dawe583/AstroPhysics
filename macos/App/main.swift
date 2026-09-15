import AppKit
import Foundation
import WebKit

private let bundledScheme = "astrolab"
private let bundledHost = "app"

private enum ResourceError {
    static func make(_ message: String, code: Int) -> NSError {
        NSError(
            domain: "com.dawe.astrolab.resources",
            code: code,
            userInfo: [NSLocalizedDescriptionKey: message]
        )
    }
}

private final class BundledResourceHandler: NSObject, WKURLSchemeHandler {
    private let webRoot: URL
    private let indexURL: URL

    init(webRoot: URL) {
        self.webRoot = webRoot.standardizedFileURL.resolvingSymlinksInPath()
        self.indexURL = self.webRoot.appendingPathComponent("index.html")
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: any WKURLSchemeTask) {
        guard let requestURL = urlSchemeTask.request.url,
              requestURL.scheme?.lowercased() == bundledScheme,
              requestURL.host?.lowercased() == bundledHost else {
            urlSchemeTask.didFailWithError(ResourceError.make("Invalid bundled URL", code: 400))
            return
        }

        guard let requestedURL = resourceURL(for: requestURL) else {
            urlSchemeTask.didFailWithError(ResourceError.make("Unsafe bundled path", code: 403))
            return
        }

        let fileURL: URL
        if isRegularFile(requestedURL) {
            fileURL = requestedURL
        } else if shouldUseBrowserRouterFallback(for: requestURL), isRegularFile(indexURL) {
            fileURL = indexURL
        } else {
            urlSchemeTask.didFailWithError(ResourceError.make("Bundled resource not found: \(requestURL.path)", code: 404))
            return
        }

        do {
            let data = try Data(contentsOf: fileURL, options: [.mappedIfSafe])
            let mimeType = Self.mimeType(for: fileURL.pathExtension)
            let encoding = mimeType.hasPrefix("text/") || mimeType == "application/javascript" || mimeType == "application/json" || mimeType == "image/svg+xml" ? "utf-8" : nil
            let response = URLResponse(
                url: requestURL,
                mimeType: mimeType,
                expectedContentLength: data.count,
                textEncodingName: encoding
            )
            urlSchemeTask.didReceive(response)
            urlSchemeTask.didReceive(data)
            urlSchemeTask.didFinish()
        } catch {
            urlSchemeTask.didFailWithError(error)
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: any WKURLSchemeTask) {}

    private func resourceURL(for url: URL) -> URL? {
        guard let encodedPath = URLComponents(url: url, resolvingAgainstBaseURL: false)?.percentEncodedPath,
              let decodedPath = encodedPath.removingPercentEncoding,
              !decodedPath.contains("\\"),
              !decodedPath.contains("\0") else { return nil }

        let components = decodedPath.split(separator: "/", omittingEmptySubsequences: true)
        guard !components.contains(where: { $0 == "." || $0 == ".." }) else { return nil }

        let relativePath = components.map(String.init).joined(separator: "/")
        let candidate = relativePath.isEmpty
            ? indexURL
            : webRoot.appendingPathComponent(relativePath)
        let resolved = candidate.standardizedFileURL.resolvingSymlinksInPath()
        let rootPath = webRoot.path.hasSuffix("/") ? webRoot.path : webRoot.path + "/"
        guard resolved.path == webRoot.path || resolved.path.hasPrefix(rootPath) else { return nil }
        return resolved
    }

    private func shouldUseBrowserRouterFallback(for url: URL) -> Bool {
        let component = url.path.split(separator: "/", omittingEmptySubsequences: true).last.map(String.init) ?? ""
        let isExtensionless = component.isEmpty || !component.contains(".")
        return isExtensionless && !url.path.hasPrefix("/assets/")
    }

    private func isRegularFile(_ url: URL) -> Bool {
        var isDirectory: ObjCBool = false
        return FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) && !isDirectory.boolValue
    }

    private static func mimeType(for pathExtension: String) -> String {
        switch pathExtension.lowercased() {
        case "html": return "text/html"
        case "css": return "text/css"
        case "js", "mjs": return "application/javascript"
        case "json", "map": return "application/json"
        case "webmanifest": return "application/manifest+json"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "webp": return "image/webp"
        case "ico": return "image/x-icon"
        case "woff": return "font/woff"
        case "woff2": return "font/woff2"
        case "ttf": return "font/ttf"
        case "otf": return "font/otf"
        case "wasm": return "application/wasm"
        case "xml": return "application/xml"
        case "txt": return "text/plain"
        default: return "application/octet-stream"
        }
    }
}

private final class NavigationDelegate: NSObject, WKNavigationDelegate, WKUIDelegate {
    var didFinishNavigation: ((WKWebView) -> Void)?
    var didFailNavigation: ((Error) -> Void)?

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }

        if url.scheme?.lowercased() == bundledScheme && url.host?.lowercased() == bundledHost {
            decisionHandler(.allow)
            return
        }

        if let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https" {
            NSWorkspace.shared.open(url)
        }
        decisionHandler(.cancel)
    }

    func webView(
        _ webView: WKWebView,
        createWebViewWith configuration: WKWebViewConfiguration,
        for navigationAction: WKNavigationAction,
        windowFeatures: WKWindowFeatures
    ) -> WKWebView? {
        guard navigationAction.targetFrame == nil, let url = navigationAction.request.url else { return nil }
        if let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https" {
            NSWorkspace.shared.open(url)
        } else if url.scheme?.lowercased() == bundledScheme && url.host?.lowercased() == bundledHost {
            webView.load(navigationAction.request)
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

    private static func finish(code: Int32, message: String) -> Never {
        let stream = code == 0 ? stdout : stderr
        fputs(message + "\n", stream)
        fflush(stream)
        exit(code)
    }
}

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

let application = NSApplication.shared
application.setActivationPolicy(.regular)
private let appDelegate = AppDelegate(smokeTest: CommandLine.arguments.contains("--smoke-test"))
application.delegate = appDelegate
application.run()
