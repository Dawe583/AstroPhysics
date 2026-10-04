import SwiftUI
import Observation

enum AppearanceMode: String, CaseIterable, Identifiable {
    case system, light, dark

    var id: String { rawValue }

    var label: String {
        switch self {
        case .system: "System"
        case .light: "Light"
        case .dark: "Dark"
        }
    }

    var icon: String {
        switch self {
        case .system: "circle.lefthalf.filled"
        case .light: "sun.max"
        case .dark: "moon.stars"
        }
    }
}

@Observable
final class ThemeStore {
    static let shared = ThemeStore()
    private static let key = "appearanceMode"

    var mode: AppearanceMode {
        didSet { UserDefaults.standard.set(mode.rawValue, forKey: Self.key) }
    }

    var isDark: Bool {
        switch mode {
        case .system: false
        case .light: false
        case .dark: true
        }
    }

    var systemDark = false

    var effectiveDark: Bool {
        switch mode {
        case .system: systemDark
        case .light: false
        case .dark: true
        }
    }

    var resolvedColorScheme: ColorScheme? {
        switch mode {
        case .system: nil
        case .light: .light
        case .dark: .dark
        }
    }

    private init() {
        if let raw = UserDefaults.standard.string(forKey: Self.key),
           let m = AppearanceMode(rawValue: raw) {
            mode = m
        } else {
            mode = .dark
        }
    }
}

struct SchemeWatcher: ViewModifier {
    @Environment(\.colorScheme) private var scheme

    func body(content: Content) -> some View {
        content
            .onAppear { ThemeStore.shared.systemDark = scheme == .dark }
            .onChange(of: scheme) { _, new in ThemeStore.shared.systemDark = new == .dark }
    }
}

enum LabPalette {
    static func accent(_ dark: Bool) -> Color { dark ? Color(red: 0.34, green: 0.90, blue: 1.0) : Color(red: 0.03, green: 0.57, blue: 0.70) }
    static func ground(_ dark: Bool) -> Color { dark ? Color(red: 0.02, green: 0.03, blue: 0.04) : Color(red: 0.98, green: 0.98, blue: 0.97) }
    static func ok(_ dark: Bool) -> Color { dark ? Color(red: 0.42, green: 0.94, blue: 0.62) : Color(red: 0.05, green: 0.60, blue: 0.36) }
    static func warn(_ dark: Bool) -> Color { dark ? Color(red: 1.0, green: 0.80, blue: 0.35) : Color(red: 0.80, green: 0.52, blue: 0.02) }
    static func hot(_ dark: Bool) -> Color { dark ? Color(red: 1.0, green: 0.45, blue: 0.48) : Color(red: 0.82, green: 0.19, blue: 0.22) }
}
