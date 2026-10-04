import SwiftUI

enum FormulaStatus: String, Codable, CaseIterable {
    case derived
    case cross
    case numeric
    case quoted

    var label: String {
        switch self {
        case .derived: "derived"
        case .cross: "cross-check"
        case .numeric: "numeric"
        case .quoted: "quoted"
        }
    }

    var color: Color {
        switch self {
        case .derived: LabPalette.ok(ThemeStore.shared.effectiveDark)
        case .cross: LabPalette.accent(ThemeStore.shared.effectiveDark)
        case .numeric: Color(red: 0.55, green: 0.47, blue: 0.95)
        case .quoted: Color(red: 0.65, green: 0.65, blue: 0.70)
        }
    }
}

struct DerivationStep: Identifiable, Hashable {
    var id = UUID()
    var note: String?
    var equation: String?
}

struct FormulaItem: Identifiable, Hashable {
    var id: String
    var group: String
    var title: String
    var status: FormulaStatus
    var equation: String
    var note: String?
    var plainEN: String?
    var plainCS: String?
    var steps: [DerivationStep] = []
    var meta: String?

    func hash(into hasher: inout Hasher) { hasher.combine(id) }
    static func == (a: FormulaItem, b: FormulaItem) -> Bool { a.id == b.id }
}

struct FormulaGroup: Identifiable, Hashable {
    var name: String
    var items: [FormulaItem]

    var id: String { name }
}
