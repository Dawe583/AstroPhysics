import SwiftUI

enum LabFont {
    static func register() {
        for name in ["Geist", "GeistMono"] {
            guard let url = Bundle.main.url(forResource: name, withExtension: "ttf") else { continue }
            CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
        }
    }

    static func display(_ size: CGFloat, weight: Font.Weight = .bold) -> Font {
        .system(size: size, weight: weight, design: .default)
    }

    static func ui(_ size: CGFloat, weight: Font.Weight = .regular) -> Font {
        customOrSystem("Geist-Regular", size: size, weight: weight)
    }

    static func mono(_ size: CGFloat, weight: Font.Weight = .medium) -> Font {
        customOrSystem("GeistMono-Regular", size: size, weight: weight)
    }

    static func prose(_ size: CGFloat) -> Font {
        .system(size: size, design: .serif)
    }

    private static func customOrSystem(_ name: String, size: CGFloat, weight: Font.Weight) -> Font {
        if isRegistered(name) {
            return .custom(name, size: size, relativeTo: .body)
        }
        return .system(size: size, weight: weight, design: .default)
    }

    private static func isRegistered(_ name: String) -> Bool {
        #if canImport(UIKit)
        return UIFont(name: name, size: 12) != nil
        #elseif canImport(AppKit)
        return NSFont(name: name, size: 12) != nil
        #else
        return false
        #endif
    }
}

enum LabSpacing {
    static let xs: CGFloat = 6
    static let s: CGFloat = 10
    static let m: CGFloat = 16
    static let l: CGFloat = 24
    static let xl: CGFloat = 36
}

struct SectionHeader: View {
    let title: String
    var eyebrow: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            if let eyebrow {
                Text(eyebrow.uppercased())
                    .font(LabFont.mono(11, weight: .semibold))
                    .foregroundStyle(.secondary)
                    .tracking(1.2)
            }
            Text(title)
                .font(LabFont.display(26))
                .foregroundStyle(.primary)
        }
    }
}
