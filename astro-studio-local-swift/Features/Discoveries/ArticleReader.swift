import SwiftUI
#if canImport(WebKit)
import WebKit

struct ArticleReader: View {
    let item: FeedItem
    var store: NewsStore = NewsStore.shared

    @State private var isLoading = true
    @State private var loadFailed = false
    @State private var reloadToken = 0
    @Environment(\.colorScheme) private var scheme

    private var accent: Color { LabPalette.accent(ThemeStore.shared.effectiveDark) }

    var body: some View {
        ZStack {
            DeepSpaceBackground()
            if loadFailed {
                failureView
            } else {
                ReaderWebView(
                    url: item.link,
                    isDark: scheme == .dark,
                    isLoading: $isLoading,
                    didFail: $loadFailed,
                    reloadToken: $reloadToken
                )
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                if isLoading {
                    ProgressView("Loading article…")
                        .padding(LabSpacing.l)
                        .glassSurface(in: RoundedRectangle(cornerRadius: 18))
                }
            }
        }
        .navigationTitle(item.title)
        #if os(iOS)
        .navigationBarTitleDisplayMode(.inline)
        #endif
        .toolbar { toolbarContent }
    }

    private var failureView: some View {
        VStack(spacing: 14) {
            ErrorStateView(
                title: "Page failed to load",
                detail: item.link.host ?? item.link.absoluteString,
                retry: { retryLoad() }
            )
            Link(destination: item.link) {
                Label(openExternalTitle, systemImage: "safari")
            }
            .buttonStyle(.glassLab)
        }
        .padding(LabSpacing.l)
    }

    @ToolbarContentBuilder
    private var toolbarContent: some ToolbarContent {
        ToolbarItem(placement: .primaryAction) {
            ShareLink(item: item.link) {
                Image(systemName: "square.and.arrow.up")
            }
            .accessibilityLabel("Share article")
        }
        ToolbarItem(placement: .primaryAction) {
            Button {
                store.toggleBookmark(item)
            } label: {
                Image(systemName: store.isBookmarked(item) ? "star.fill" : "star")
                    .foregroundStyle(store.isBookmarked(item) ? LabPalette.warn(ThemeStore.shared.effectiveDark) : Color.secondary)
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(store.isBookmarked(item) ? "Remove bookmark" : "Add bookmark")
        }
        ToolbarItem(placement: .primaryAction) {
            Link(destination: item.link) {
                Image(systemName: "safari")
            }
            .accessibilityLabel(openExternalTitle)
        }
    }

    private func retryLoad() {
        loadFailed = false
        isLoading = true
        reloadToken += 1
    }

    private var openExternalTitle: String {
        #if os(iOS)
        "Open in Safari"
        #else
        "Open in Browser"
        #endif
    }
}

#if os(macOS)
struct ReaderWebView: NSViewRepresentable {
    let url: URL
    let isDark: Bool
    @Binding var isLoading: Bool
    @Binding var didFail: Bool
    @Binding var reloadToken: Int

    func makeNSView(context: Context) -> WKWebView {
        context.coordinator.makeWebView(isDark: isDark)
    }

    func updateNSView(_ view: WKWebView, context: Context) {
        context.coordinator.update(url: url, isDark: isDark, reloadToken: reloadToken, view: view)
    }

    func makeCoordinator() -> ReaderCoordinator {
        ReaderCoordinator(isLoading: $isLoading, didFail: $didFail)
    }
}
#else
struct ReaderWebView: UIViewRepresentable {
    let url: URL
    let isDark: Bool
    @Binding var isLoading: Bool
    @Binding var didFail: Bool
    @Binding var reloadToken: Int

    func makeUIView(context: Context) -> WKWebView {
        context.coordinator.makeWebView(isDark: isDark)
    }

    func updateUIView(_ view: WKWebView, context: Context) {
        context.coordinator.update(url: url, isDark: isDark, reloadToken: reloadToken, view: view)
    }

    func makeCoordinator() -> ReaderCoordinator {
        ReaderCoordinator(isLoading: $isLoading, didFail: $didFail)
    }
}
#endif

final class ReaderCoordinator: NSObject, WKNavigationDelegate {
    private let isLoading: Binding<Bool>
    private let didFail: Binding<Bool>
    private var loadedURL: URL?
    private var appliedToken = 0
    private var appliedDark: Bool?

    init(isLoading: Binding<Bool>, didFail: Binding<Bool>) {
        self.isLoading = isLoading
        self.didFail = didFail
    }

    func makeWebView(isDark: Bool) -> WKWebView {
        appliedDark = isDark
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.addUserScript(
            WKUserScript(source: Self.bootstrapJS(dark: isDark), injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        )
        let view = WKWebView(frame: .zero, configuration: cfg)
        view.navigationDelegate = self
        #if os(macOS)
        view.setValue(false, forKey: "drawsBackground")
        view.underPageBackgroundColor = .clear
        #else
        view.isOpaque = false
        view.backgroundColor = .clear
        #endif
        return view
    }

    func update(url: URL, isDark: Bool, reloadToken token: Int, view: WKWebView) {
        if token != appliedToken || loadedURL != url {
            appliedToken = token
            loadedURL = url
            didFail.wrappedValue = false
            isLoading.wrappedValue = true
            view.load(URLRequest(url: url))
        }
        if isDark != appliedDark {
            appliedDark = isDark
            view.evaluateJavaScript(Self.themeUpdateJS(dark: isDark), completionHandler: nil)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        isLoading.wrappedValue = false
        didFail.wrappedValue = false
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        isLoading.wrappedValue = false
        didFail.wrappedValue = true
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        isLoading.wrappedValue = false
        didFail.wrappedValue = true
    }

    private static func css(dark: Bool) -> String {
        let ink = dark ? "#EAF2F7" : "#17202A"
        let muted = dark ? "#A9BCCB" : "#43566A"
        let bg = dark ? "rgba(9, 13, 19, 0.72)" : "rgba(247, 249, 252, 0.80)"
        let link = dark ? "#57CFF3" : "#08709E"
        return """
        html { background: \(bg); }
        body { max-width: 680px; margin: 18px auto; padding: 0 22px 56px; font-family: ui-serif, Georgia, 'Times New Roman', serif; font-size: 17px; line-height: 1.65; color: \(ink); background: \(bg); }
        p, li, td, th { color: \(ink); }
        h1, h2, h3, h4 { line-height: 1.25; }
        a { color: \(link); }
        img, picture, video, table, iframe { max-width: 100% !important; height: auto !important; }
        pre, code { white-space: pre-wrap; word-break: break-word; overflow-x: hidden; }
        figcaption, small, cite { color: \(muted); }
        ::selection { background: rgba(90, 200, 255, 0.35); }
        """
    }

    private static func bootstrapJS(dark: Bool) -> String {
        let flat = css(dark: dark).replacingOccurrences(of: "\n", with: " ")
        return """
        (function(){
          var CSS = "\(flat)";
          function apply(c){
            var el = document.getElementById('sl-reader-css');
            if (!el) { el = document.createElement('style'); el.id = 'sl-reader-css'; (document.head || document.documentElement).appendChild(el); }
            el.textContent = c;
          }
          window.__slApplyReaderTheme = apply;
          apply(CSS);
        })();
        """
    }

    private static func themeUpdateJS(dark: Bool) -> String {
        let flat = css(dark: dark).replacingOccurrences(of: "\n", with: " ")
        return "(window.__slApplyReaderTheme || function(){})(\"\(flat)\");"
    }
}
#endif
