import Foundation

enum WrapperSelfTestError: Error, CustomStringConvertible {
    case assertion(String)

    var description: String {
        switch self {
        case .assertion(let message): return message
        }
    }
}

enum WrapperSelfTests {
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

        print("AstroLab wrapper self-tests passed (path, fallback, MIME, navigation)")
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
