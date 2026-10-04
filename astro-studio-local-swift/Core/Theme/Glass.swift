import SwiftUI

struct GlassSurface: ViewModifier {
    var shape: AnyShape
    var interactive: Bool
    @Environment(\.self) private var environment

    func body(content: Content) -> some View {
        if #available(iOS 26.0, macOS 26.0, *) {
            content
                .glassEffect(interactive ? .regular.interactive() : .regular, in: shape)
        } else {
            content
                .background(.ultraThinMaterial, in: shape)
                .overlay(
                    LinearGradient(
                        colors: [.white.opacity(0.35), .white.opacity(0.08)],
                        startPoint: .topLeading, endPoint: .bottomTrailing
                    )
                    .mask(shape.stroke(lineWidth: 1))
                )
                .shadow(color: .black.opacity(0.18), radius: 18, y: 8)
        }
    }
}

extension View {
    @ViewBuilder
    func glassSurface<S: Shape>(in shape: S = RoundedRectangle(cornerRadius: 20), interactive: Bool = false) -> some View {
        modifier(GlassSurface(shape: AnyShape(shape), interactive: interactive))
    }
}

struct GlassContainer<Content: View>: View {
    @ViewBuilder let content: () -> Content

    init(@ViewBuilder content: @escaping () -> Content) {
        self.content = content
    }

    var body: some View {
        if #available(iOS 26.0, macOS 26.0, *) {
            GlassEffectContainer(spacing: 12) { content() }
        } else {
            content()
        }
    }
}

struct DeepSpaceBackground: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var t: Double = 0

    var body: some View {
        TimelineView(.animation(minimumInterval: reduceMotion ? nil : 1 / 24, paused: reduceMotion)) { timeline in
            Canvas { ctx, size in
                let dark = scheme == .dark
                let now = timeline.date.timeIntervalSinceReferenceDate
                let phase = reduceMotion ? 0 : now * 0.05
                let w = size.width, h = size.height

                let base = GraphicsContext.Shading.color(dark
                    ? Color(red: 0.016, green: 0.023, blue: 0.035)
                    : Color(red: 0.972, green: 0.974, blue: 0.980))

                ctx.fill(Path(CGRect(origin: .zero, size: size)), with: base)

                struct Blob { let x, y, r: CGFloat; let hue: Color }
                let blobs: [Blob] = [
                    Blob(x: 0.22, y: 0.18, r: 0.52, hue: Color(red: 0.10, green: 0.42, blue: 0.62)),
                    Blob(x: 0.82, y: 0.30, r: 0.44, hue: Color(red: 0.30, green: 0.18, blue: 0.58)),
                    Blob(x: 0.55, y: 0.85, r: 0.50, hue: Color(red: 0.02, green: 0.45, blue: 0.48)),
                    Blob(x: 0.10, y: 0.78, r: 0.36, hue: Color(red: 0.55, green: 0.25, blue: 0.45))
                ]
                for (i, b) in blobs.enumerated() {
                    let dx = sin(phase + Double(i) * 1.7) * 0.05
                    let dy = cos(phase * 0.8 + Double(i) * 2.3) * 0.04
                    let cx = b.x * w + dx * w
                    let cy = b.y * h + dy * h
                    let radius = b.r * min(w, h)
                    let alpha: CGFloat = dark ? 0.34 : 0.16
                    let g = Gradient(colors: [b.hue.opacity(alpha), .clear])
                    let shading = GraphicsContext.Shading.radialGradient(g, center: CGPoint(x: cx, y: cy), startRadius: 0, endRadius: radius)
                    ctx.fill(Path(ellipseIn: CGRect(x: cx - radius, y: cy - radius, width: radius * 2, height: radius * 2)), with: shading)
                }

                if dark {
                    var state: Double = 42
                    func rand() -> Double {
                        state = fmod(state * 9301.0 + 49297.0, 233280.0)
                        return state / 233280.0
                    }
                    var stars = Path()
                    for _ in 0..<110 {
                        let x = CGFloat(rand()) * w
                        let y = CGFloat(rand()) * h
                        let r = CGFloat(rand()) * 1.1 + 0.3
                        stars.addEllipse(in: CGRect(x: x, y: y, width: r * 2, height: r * 2))
                    }
                    let twinkle = reduceMotion ? 0.5 : 0.35 + 0.25 * sin(phase * 4)
                    ctx.fill(stars, with: .color(.white.opacity(twinkle)))
                }
            }
            .ignoresSafeArea()
        }
    }
}
