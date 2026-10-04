import SwiftUI

struct GlassButtonStyle: ButtonStyle {
    var prominent = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.callout.weight(.semibold))
            .foregroundStyle(prominent ? Color.white : Color.primary)
            .padding(.horizontal, 16)
            .padding(.vertical, 9)
            .background(
                Capsule().fill(prominent
                    ? AnyShapeStyle(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.85))
                    : AnyShapeStyle(.ultraThinMaterial))
            )
            .overlay(Capsule().strokeBorder(Color.white.opacity(prominent ? 0 : 0.28), lineWidth: 1))
            .scaleEffect(configuration.isPressed ? 0.96 : 1)
            .animation(.spring(response: 0.28, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

extension ButtonStyle where Self == GlassButtonStyle {
    static var glassLab: GlassButtonStyle { GlassButtonStyle() }
    static var glassLabProminent: GlassButtonStyle { GlassButtonStyle(prominent: true) }
}

enum Haptics {
    static func tap() {
        #if canImport(UIKit)
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        #endif
    }

    static func success() {
        #if canImport(UIKit)
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        #endif
    }
}

@Observable
final class FavoritesStore {
    static let shared = FavoritesStore()
    private static let key = "favorites"

    private(set) var ids: Set<String> {
        didSet { UserDefaults.standard.set(Array(ids), forKey: Self.key) }
    }

    private init() {
        if let raw = UserDefaults.standard.stringArray(forKey: Self.key) {
            ids = Set(raw)
        } else {
            ids = []
        }
    }

    func isFavorite(_ id: String) -> Bool { ids.contains(id) }

    func toggle(_ id: String) {
        if ids.contains(id) { ids.remove(id) } else { ids.insert(id) }
        Haptics.tap()
    }
}

struct FavoriteButton: View {
    let id: String
    @State private var favorites = FavoritesStore.shared

    var body: some View {
        Button {
            favorites.toggle(id)
        } label: {
            Image(systemName: favorites.isFavorite(id) ? "star.fill" : "star")
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(favorites.isFavorite(id) ? LabPalette.warn(ThemeStore.shared.effectiveDark) : Color.secondary)
        }
        .buttonStyle(.borderless)
        .accessibilityLabel(favorites.isFavorite(id) ? "Remove favorite" : "Add favorite")
    }
}
