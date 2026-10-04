import SwiftUI

#if canImport(WebKit)
import WebKit

struct LaTeXView: View {
    let tex: String
    var displayMode: Bool = true
    var fontSize: CGFloat = 17

    @State private var height: CGFloat = 40
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        PlatformLatexWebView(
            tex: tex,
            displayMode: displayMode,
            fontSize: fontSize,
            isDark: scheme == .dark,
            contentHeight: $height
        )
        .frame(height: height)
        .accessibilityLabel(Text("Equation: \(tex)"))
    }
}

#if os(macOS)
struct PlatformLatexWebView: NSViewRepresentable {
    let tex: String
    let displayMode: Bool
    let fontSize: CGFloat
    let isDark: Bool
    @Binding var contentHeight: CGFloat

    func makeNSView(context: Context) -> WKWebView {
        context.coordinator.makeWebView(heightSink: { contentHeight = $0 })
    }

    func updateNSView(_ view: WKWebView, context: Context) {
        context.coordinator.render(tex: tex, displayMode: displayMode, fontSize: fontSize, isDark: isDark, into: view)
    }

    func makeCoordinator() -> LatexCoordinator { LatexCoordinator() }
}
#else
struct PlatformLatexWebView: UIViewRepresentable {
    let tex: String
    let displayMode: Bool
    let fontSize: CGFloat
    let isDark: Bool
    @Binding var contentHeight: CGFloat

    func makeUIView(context: Context) -> WKWebView {
        context.coordinator.makeWebView(heightSink: { contentHeight = $0 })
    }

    func updateUIView(_ view: WKWebView, context: Context) {
        context.coordinator.render(tex: tex, displayMode: displayMode, fontSize: fontSize, isDark: isDark, into: view)
    }

    func makeCoordinator() -> LatexCoordinator { LatexCoordinator() }
}
#endif

final class LatexCoordinator: NSObject, WKScriptMessageHandler {
    private var lastTex: String?
    private var heightSink: ((CGFloat) -> Void)?

    func makeWebView(heightSink: @escaping (CGFloat) -> Void) -> WKWebView {
        self.heightSink = heightSink
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(self, name: "size")
        let view = WKWebView(frame: .zero, configuration: cfg)
#if os(macOS)
        view.setValue(false, forKey: "drawsBackground")
        view.underPageBackgroundColor = .clear
#else
        view.isOpaque = false
        view.backgroundColor = .clear
        view.scrollView.isScrollEnabled = false
#endif
        return view
    }

    func render(tex: String, displayMode: Bool, fontSize: CGFloat, isDark: Bool, into view: WKWebView) {
        guard lastTex != tex else { return }
        lastTex = tex
        guard let baseURL = Self.resourceBaseURL() else { return }
        let html = Self.html(tex: tex, displayMode: displayMode, fontSize: fontSize, isDark: isDark)
        view.loadHTMLString(html, baseURL: baseURL)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "size", let h = message.body as? Double else { return }
        Task { @MainActor [heightSink] in
            heightSink?(CGFloat(max(h + 12, 36)))
        }
    }

    static func resourceBaseURL() -> URL? {
        let bundle = Bundle.main.bundleURL
        for base in [
            bundle.appendingPathComponent("Resources"),
            bundle.appendingPathComponent("Contents/Resources"),
            Bundle.main.resourceURL ?? bundle
        ] {
            if FileManager.default.fileExists(atPath: base.appendingPathComponent("KaTeX/katex.min.js").path) {
                return base
            }
        }
        return nil
    }

    static func html(tex: String, displayMode: Bool, fontSize: CGFloat, isDark: Bool) -> String {
        let escaped = tex
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "`", with: "\\`")
            .replacingOccurrences(of: "</script>", with: "<\\/script>")
        let ink = isDark ? "#F2F5F7" : "#17202A"
        return """
        <!doctype html><html><head><meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link rel="stylesheet" href="KaTeX/katex.min.css">
        <script src="KaTeX/katex.min.js"></script>
        <style>
          html,body { margin:0; padding:0; background:transparent; overflow:hidden; }
          body { font-size:\(Int(fontSize))px; }
          #eq { display:flex; justify-content:center; padding:4px 2px; width:100%; }
          .katex { color:\(ink); }
          .katex-display { margin:0; }
        </style></head><body><div id="eq"></div>
        <script>
          var RAW = `\(escaped)`;
          function render(){
            try {
              katex.render(RAW, document.getElementById('eq'),
                { throwOnError:false, displayMode:\(displayMode ? "true" : "false"), trust:true, strict:false });
              requestAnimationFrame(function(){
                window.webkit.messageHandlers.size.postMessage(document.body.scrollHeight);
              });
            } catch(e) { document.getElementById('eq').textContent = RAW; }
          }
          window.addEventListener('load', function(){ setTimeout(render, 20); });
          if (document.readyState === 'complete') setTimeout(render, 5);
        </script></body></html>
        """
    }
}
#endif
