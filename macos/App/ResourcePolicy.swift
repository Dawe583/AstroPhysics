import Foundation

let bundledScheme = "astrolab"
let bundledHost = "app"

enum BundledResourceFailure: Equatable {
    case invalidOrigin
    case unsafePath
    case notFound
}

enum BundledResourceResolution: Equatable {
    case file(URL, mimeType: String)
    case historyFallback(URL)
    case failure(BundledResourceFailure)
}

struct BundledResourceResolver {
    private let webRoot: URL
    private let indexURL: URL

    init(webRoot: URL) {
        self.webRoot = webRoot.standardizedFileURL.resolvingSymlinksInPath()
        self.indexURL = self.webRoot.appendingPathComponent("index.html").standardizedFileURL.resolvingSymlinksInPath()
    }

    func resolve(_ url: URL) -> BundledResourceResolution {
        guard url.scheme?.lowercased() == bundledScheme,
              url.host?.lowercased() == bundledHost else {
            return .failure(.invalidOrigin)
        }

        guard let encodedPath = URLComponents(url: url, resolvingAgainstBaseURL: false)?.percentEncodedPath else {
            return .failure(.unsafePath)
        }
        let lowercasedEncodedPath = encodedPath.lowercased()
        guard !lowercasedEncodedPath.contains("%2f"),
              !lowercasedEncodedPath.contains("%5c"),
              let decodedPath = encodedPath.removingPercentEncoding,
              !decodedPath.contains("\\"),
              !decodedPath.contains("\0") else {
            return .failure(.unsafePath)
        }

        let components = decodedPath.split(separator: "/", omittingEmptySubsequences: true)
        guard !components.contains(where: { $0 == "." || $0 == ".." }) else {
            return .failure(.unsafePath)
        }

        let relativePath = components.map(String.init).joined(separator: "/")
        let candidate = relativePath.isEmpty
            ? indexURL
            : webRoot.appendingPathComponent(relativePath).standardizedFileURL.resolvingSymlinksInPath()
        let rootPrefix = webRoot.path.hasSuffix("/") ? webRoot.path : webRoot.path + "/"
        guard candidate.path == webRoot.path || candidate.path.hasPrefix(rootPrefix) else {
            return .failure(.unsafePath)
        }

        if isRegularFile(candidate) {
            return .file(candidate, mimeType: Self.mimeType(forExtension: candidate.pathExtension))
        }

        let isAssetNamespace = components.first == "assets"
        let lastComponent = components.last.map(String.init) ?? ""
        let isExtensionless = lastComponent.isEmpty || !lastComponent.contains(".")
        if !isAssetNamespace, isExtensionless, isRegularFile(indexURL) {
            return .historyFallback(indexURL)
        }
        return .failure(.notFound)
    }

    static func mimeType(forExtension pathExtension: String) -> String {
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

    private func isRegularFile(_ url: URL) -> Bool {
        var isDirectory: ObjCBool = false
        return FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) && !isDirectory.boolValue
    }
}

enum NavigationDisposition: Equatable {
    case bundled
    case external
    case disallowed
}

enum NavigationPolicy {
    static func classify(_ url: URL) -> NavigationDisposition {
        if url.scheme?.lowercased() == bundledScheme, url.host?.lowercased() == bundledHost {
            return .bundled
        }
        if let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https" {
            return .external
        }
        return .disallowed
    }
}


enum TrustedDownloadPolicy {
    static func allows(
        url: URL,
        sourceScheme: String,
        sourceHost: String,
        requestedByDownloadAttribute: Bool
    ) -> Bool {
        requestedByDownloadAttribute
            && sourceScheme.lowercased() == bundledScheme
            && sourceHost.lowercased() == bundledHost
            && url.scheme?.lowercased() == "blob"
    }
}
