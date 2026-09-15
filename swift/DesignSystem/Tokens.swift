// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Design tokeny — parita s webem (webapp/src/index.css + styles/neumorphism.css).
// Teal = primarni accent, violet = sekundarni; light/dark varianty.
enum AppTokens {
    static let bgLight = Color(red: 0.91, green: 0.92, blue: 0.95)
    static let surfaceLight = Color(red: 0.93, green: 0.94, blue: 0.97)
    static let textLight = Color(red: 0.17, green: 0.19, blue: 0.25)
    static let mutedLight = Color(red: 0.48, green: 0.51, blue: 0.58)
    static let bgDark = Color(red: 0.06, green: 0.08, blue: 0.13)
    static let surfaceDark = Color(red: 0.09, green: 0.12, blue: 0.18)
    static let textDark = Color(red: 0.90, green: 0.92, blue: 0.96)
    static let mutedDark = Color(red: 0.55, green: 0.59, blue: 0.69)
    static let teal = Color(red: 0.055, green: 0.647, blue: 0.643)
    static let tealStrong = Color(red: 0.051, green: 0.580, blue: 0.533)
    static let tealDark = Color(red: 0.176, green: 0.831, blue: 0.749)
    static let violet = Color(red: 0.545, green: 0.361, blue: 0.965)
    static let blue = Color(red: 0.231, green: 0.510, blue: 0.965)
    static let green = Color(red: 0.063, green: 0.725, blue: 0.506)
    static let orange = Color(red: 0.961, green: 0.620, blue: 0.043)
    static let red = Color(red: 0.937, green: 0.267, blue: 0.267)

    static let gradient: LinearGradient = LinearGradient(
        colors: [tealStrong, teal, violet],
        startPoint: .topLeading, endPoint: .bottomTrailing
    )
    static let corner: CGFloat = 16
    static let glowOpacity: Double = 0.35
}

extension Color {
    static var accentTeal: Color {
        Color(UIColor { tc in tc.userInterfaceStyle == .dark
            ? UIColor(red: 0.176, green: 0.831, blue: 0.749, alpha: 1)
            : UIColor(red: 0.055, green: 0.647, blue: 0.643, alpha: 1) })
    }
}
