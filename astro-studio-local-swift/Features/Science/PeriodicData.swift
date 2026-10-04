import Foundation

enum ElementCategory: CaseIterable, Hashable {
    case alkali, alkaline, transition, postTransition, metalloid, nonmetal, halogen, noble, lanthanide, actinide

    var label: String {
        switch self {
        case .alkali: "Alkali metal"
        case .alkaline: "Alkaline earth"
        case .transition: "Transition metal"
        case .postTransition: "Post-transition"
        case .metalloid: "Metalloid"
        case .nonmetal: "Nonmetal"
        case .halogen: "Halogen"
        case .noble: "Noble gas"
        case .lanthanide: "Lanthanide"
        case .actinide: "Actinide"
        }
    }
}

struct ChemicalElement: Identifiable, Hashable {
    let z: Int
    let symbol: String
    let name: String
    let mass: Double
    let category: ElementCategory
    let group: Int
    let period: Int
    let electronConfig: String
    let electronegativity: Double?
    let phase: String

    var id: Int { z }

    var groupLabel: String { group == 0 ? "f-block" : "Group \(group)" }
}

enum PeriodicData {
    static let all: [ChemicalElement] = rows.map {
        ChemicalElement(
            z: $0.0, symbol: $0.1, name: $0.2, mass: $0.3,
            category: category($0.4), group: $0.5, period: $0.6,
            electronConfig: $0.7, electronegativity: $0.8, phase: $0.9
        )
    }

    static let byZ: [Int: ChemicalElement] = Dictionary(uniqueKeysWithValues: all.map { ($0.z, $0) })

    static let byPosition: [Int: ChemicalElement] = {
        var d: [Int: ChemicalElement] = [:]
        for e in all where e.group > 0 { d[e.period * 100 + e.group] = e }
        return d
    }()

    static let lanthanides: [ChemicalElement] = all.filter { $0.category == .lanthanide }
    static let actinides: [ChemicalElement] = all.filter { $0.category == .actinide }

    static func superscriptedConfig(_ s: String) -> String {
        let map = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"]
        var chars = Array(s)
        var out = ""
        var i = 0
        while i < chars.count {
            if chars[i].isNumber, i > 0, chars[i - 1].isLetter {
                var run = ""
                while i < chars.count, chars[i].isNumber {
                    run += map[Int(String(chars[i]))!]
                    i += 1
                }
                out += run
            } else {
                out.append(chars[i])
                i += 1
            }
        }
        return out
    }

    private static func category(_ key: String) -> ElementCategory {
        switch key {
        case "alkali": .alkali
        case "alkaline": .alkaline
        case "trans": .transition
        case "post": .postTransition
        case "metalloid": .metalloid
        case "nonmetal": .nonmetal
        case "halogen": .halogen
        case "noble": .noble
        case "lanth": .lanthanide
        default: .actinide
        }
    }

    private typealias Row = (Int, String, String, Double, String, Int, Int, String, Double?, String)

    private static let rows: [Row] = [
        (1, "H", "Hydrogen", 1.008, "nonmetal", 1, 1, "1s1", 2.20, "Gas"),
        (2, "He", "Helium", 4.003, "noble", 18, 1, "1s2", nil, "Gas"),
        (3, "Li", "Lithium", 6.940, "alkali", 1, 2, "[He] 2s1", 0.98, "Solid"),
        (4, "Be", "Beryllium", 9.012, "alkaline", 2, 2, "[He] 2s2", 1.57, "Solid"),
        (5, "B", "Boron", 10.810, "metalloid", 13, 2, "[He] 2s2 2p1", 2.04, "Solid"),
        (6, "C", "Carbon", 12.011, "nonmetal", 14, 2, "[He] 2s2 2p2", 2.55, "Solid"),
        (7, "N", "Nitrogen", 14.007, "nonmetal", 15, 2, "[He] 2s2 2p3", 3.04, "Gas"),
        (8, "O", "Oxygen", 15.999, "nonmetal", 16, 2, "[He] 2s2 2p4", 3.44, "Gas"),
        (9, "F", "Fluorine", 18.998, "halogen", 17, 2, "[He] 2s2 2p5", 3.98, "Gas"),
        (10, "Ne", "Neon", 20.180, "noble", 18, 2, "[He] 2s2 2p6", nil, "Gas"),
        (11, "Na", "Sodium", 22.990, "alkali", 1, 3, "[Ne] 3s1", 0.93, "Solid"),
        (12, "Mg", "Magnesium", 24.305, "alkaline", 2, 3, "[Ne] 3s2", 1.31, "Solid"),
        (13, "Al", "Aluminium", 26.982, "post", 13, 3, "[Ne] 3s2 3p1", 1.61, "Solid"),
        (14, "Si", "Silicon", 28.085, "metalloid", 14, 3, "[Ne] 3s2 3p2", 1.90, "Solid"),
        (15, "P", "Phosphorus", 30.974, "nonmetal", 15, 3, "[Ne] 3s2 3p3", 2.19, "Solid"),
        (16, "S", "Sulfur", 32.060, "nonmetal", 16, 3, "[Ne] 3s2 3p4", 2.58, "Solid"),
        (17, "Cl", "Chlorine", 35.450, "halogen", 17, 3, "[Ne] 3s2 3p5", 3.16, "Gas"),
        (18, "Ar", "Argon", 39.948, "noble", 18, 3, "[Ne] 3s2 3p6", nil, "Gas"),
        (19, "K", "Potassium", 39.098, "alkali", 1, 4, "[Ar] 4s1", 0.82, "Solid"),
        (20, "Ca", "Calcium", 40.078, "alkaline", 2, 4, "[Ar] 4s2", 1.00, "Solid"),
        (21, "Sc", "Scandium", 44.956, "trans", 3, 4, "[Ar] 3d1 4s2", 1.36, "Solid"),
        (22, "Ti", "Titanium", 47.867, "trans", 4, 4, "[Ar] 3d2 4s2", 1.54, "Solid"),
        (23, "V", "Vanadium", 50.942, "trans", 5, 4, "[Ar] 3d3 4s2", 1.63, "Solid"),
        (24, "Cr", "Chromium", 51.996, "trans", 6, 4, "[Ar] 3d5 4s1", 1.66, "Solid"),
        (25, "Mn", "Manganese", 54.938, "trans", 7, 4, "[Ar] 3d5 4s2", 1.55, "Solid"),
        (26, "Fe", "Iron", 55.845, "trans", 8, 4, "[Ar] 3d6 4s2", 1.83, "Solid"),
        (27, "Co", "Cobalt", 58.933, "trans", 9, 4, "[Ar] 3d7 4s2", 1.88, "Solid"),
        (28, "Ni", "Nickel", 58.693, "trans", 10, 4, "[Ar] 3d8 4s2", 1.91, "Solid"),
        (29, "Cu", "Copper", 63.546, "trans", 11, 4, "[Ar] 3d10 4s1", 1.90, "Solid"),
        (30, "Zn", "Zinc", 65.380, "trans", 12, 4, "[Ar] 3d10 4s2", 1.65, "Solid"),
        (31, "Ga", "Gallium", 69.723, "post", 13, 4, "[Ar] 3d10 4s2 4p1", 1.81, "Solid"),
        (32, "Ge", "Germanium", 72.630, "metalloid", 14, 4, "[Ar] 3d10 4s2 4p2", 2.01, "Solid"),
        (33, "As", "Arsenic", 74.922, "metalloid", 15, 4, "[Ar] 3d10 4s2 4p3", 2.18, "Solid"),
        (34, "Se", "Selenium", 78.971, "nonmetal", 16, 4, "[Ar] 3d10 4s2 4p4", 2.55, "Solid"),
        (35, "Br", "Bromine", 79.904, "halogen", 17, 4, "[Ar] 3d10 4s2 4p5", 2.96, "Liquid"),
        (36, "Kr", "Krypton", 83.798, "noble", 18, 4, "[Ar] 3d10 4s2 4p6", 3.00, "Gas"),
        (37, "Rb", "Rubidium", 85.468, "alkali", 1, 5, "[Kr] 5s1", 0.82, "Solid"),
        (38, "Sr", "Strontium", 87.620, "alkaline", 2, 5, "[Kr] 5s2", 0.95, "Solid"),
        (39, "Y", "Yttrium", 88.906, "trans", 3, 5, "[Kr] 4d1 5s2", 1.22, "Solid"),
        (40, "Zr", "Zirconium", 91.224, "trans", 4, 5, "[Kr] 4d2 5s2", 1.33, "Solid"),
        (41, "Nb", "Niobium", 92.906, "trans", 5, 5, "[Kr] 4d4 5s1", 1.60, "Solid"),
        (42, "Mo", "Molybdenum", 95.950, "trans", 6, 5, "[Kr] 4d5 5s1", 2.16, "Solid"),
        (43, "Tc", "Technetium", 98.000, "trans", 7, 5, "[Kr] 4d5 5s2", 1.90, "Solid"),
        (44, "Ru", "Ruthenium", 101.070, "trans", 8, 5, "[Kr] 4d7 5s1", 2.20, "Solid"),
        (45, "Rh", "Rhodium", 102.906, "trans", 9, 5, "[Kr] 4d8 5s1", 2.28, "Solid"),
        (46, "Pd", "Palladium", 106.420, "trans", 10, 5, "[Kr] 4d10", 2.20, "Solid"),
        (47, "Ag", "Silver", 107.868, "trans", 11, 5, "[Kr] 4d10 5s1", 1.93, "Solid"),
        (48, "Cd", "Cadmium", 112.414, "trans", 12, 5, "[Kr] 4d10 5s2", 1.69, "Solid"),
        (49, "In", "Indium", 114.818, "post", 13, 5, "[Kr] 4d10 5s2 5p1", 1.78, "Solid"),
        (50, "Sn", "Tin", 118.710, "post", 14, 5, "[Kr] 4d10 5s2 5p2", 1.96, "Solid"),
        (51, "Sb", "Antimony", 121.760, "metalloid", 15, 5, "[Kr] 4d10 5s2 5p3", 2.05, "Solid"),
        (52, "Te", "Tellurium", 127.600, "metalloid", 16, 5, "[Kr] 4d10 5s2 5p4", 2.10, "Solid"),
        (53, "I", "Iodine", 126.904, "halogen", 17, 5, "[Kr] 4d10 5s2 5p5", 2.66, "Solid"),
        (54, "Xe", "Xenon", 131.293, "noble", 18, 5, "[Kr] 4d10 5s2 5p6", 2.60, "Gas"),
        (55, "Cs", "Caesium", 132.905, "alkali", 1, 6, "[Xe] 6s1", 0.79, "Solid"),
        (56, "Ba", "Barium", 137.327, "alkaline", 2, 6, "[Xe] 6s2", 0.89, "Solid"),
        (57, "La", "Lanthanum", 138.905, "lanth", 0, 6, "[Xe] 5d1 6s2", 1.10, "Solid"),
        (58, "Ce", "Cerium", 140.116, "lanth", 0, 6, "[Xe] 4f1 5d1 6s2", 1.12, "Solid"),
        (59, "Pr", "Praseodymium", 140.908, "lanth", 0, 6, "[Xe] 4f3 6s2", 1.13, "Solid"),
        (60, "Nd", "Neodymium", 144.242, "lanth", 0, 6, "[Xe] 4f4 6s2", 1.14, "Solid"),
        (61, "Pm", "Promethium", 145.000, "lanth", 0, 6, "[Xe] 4f5 6s2", 1.13, "Solid"),
        (62, "Sm", "Samarium", 150.360, "lanth", 0, 6, "[Xe] 4f6 6s2", 1.17, "Solid"),
        (63, "Eu", "Europium", 151.964, "lanth", 0, 6, "[Xe] 4f7 6s2", 1.20, "Solid"),
        (64, "Gd", "Gadolinium", 157.250, "lanth", 0, 6, "[Xe] 4f7 5d1 6s2", 1.20, "Solid"),
        (65, "Tb", "Terbium", 158.925, "lanth", 0, 6, "[Xe] 4f9 6s2", 1.20, "Solid"),
        (66, "Dy", "Dysprosium", 162.500, "lanth", 0, 6, "[Xe] 4f10 6s2", 1.22, "Solid"),
        (67, "Ho", "Holmium", 164.930, "lanth", 0, 6, "[Xe] 4f11 6s2", 1.23, "Solid"),
        (68, "Er", "Erbium", 167.259, "lanth", 0, 6, "[Xe] 4f12 6s2", 1.24, "Solid"),
        (69, "Tm", "Thulium", 168.934, "lanth", 0, 6, "[Xe] 4f13 6s2", 1.25, "Solid"),
        (70, "Yb", "Ytterbium", 173.045, "lanth", 0, 6, "[Xe] 4f14 6s2", 1.10, "Solid"),
        (71, "Lu", "Lutetium", 174.967, "lanth", 0, 6, "[Xe] 4f14 5d1 6s2", 1.27, "Solid"),
        (72, "Hf", "Hafnium", 178.486, "trans", 4, 6, "[Xe] 4f14 5d2 6s2", 1.30, "Solid"),
        (73, "Ta", "Tantalum", 180.948, "trans", 5, 6, "[Xe] 4f14 5d3 6s2", 1.50, "Solid"),
        (74, "W", "Tungsten", 183.840, "trans", 6, 6, "[Xe] 4f14 5d4 6s2", 2.36, "Solid"),
        (75, "Re", "Rhenium", 186.207, "trans", 7, 6, "[Xe] 4f14 5d5 6s2", 1.90, "Solid"),
        (76, "Os", "Osmium", 190.230, "trans", 8, 6, "[Xe] 4f14 5d6 6s2", 2.20, "Solid"),
        (77, "Ir", "Iridium", 192.217, "trans", 9, 6, "[Xe] 4f14 5d7 6s2", 2.20, "Solid"),
        (78, "Pt", "Platinum", 195.084, "trans", 10, 6, "[Xe] 4f14 5d9 6s1", 2.28, "Solid"),
        (79, "Au", "Gold", 196.967, "trans", 11, 6, "[Xe] 4f14 5d10 6s1", 2.54, "Solid"),
        (80, "Hg", "Mercury", 200.592, "trans", 12, 6, "[Xe] 4f14 5d10 6s2", 2.00, "Liquid"),
        (81, "Tl", "Thallium", 204.380, "post", 13, 6, "[Xe] 4f14 5d10 6s2 6p1", 1.62, "Solid"),
        (82, "Pb", "Lead", 207.200, "post", 14, 6, "[Xe] 4f14 5d10 6s2 6p2", 2.33, "Solid"),
        (83, "Bi", "Bismuth", 208.980, "post", 15, 6, "[Xe] 4f14 5d10 6s2 6p3", 2.02, "Solid"),
        (84, "Po", "Polonium", 209.000, "post", 16, 6, "[Xe] 4f14 5d10 6s2 6p4", 2.00, "Solid"),
        (85, "At", "Astatine", 210.000, "halogen", 17, 6, "[Xe] 4f14 5d10 6s2 6p5", 2.20, "Solid"),
        (86, "Rn", "Radon", 222.000, "noble", 18, 6, "[Xe] 4f14 5d10 6s2 6p6", nil, "Gas"),
        (87, "Fr", "Francium", 223.000, "alkali", 1, 7, "[Rn] 7s1", 0.70, "Solid"),
        (88, "Ra", "Radium", 226.000, "alkaline", 2, 7, "[Rn] 7s2", 0.90, "Solid"),
        (89, "Ac", "Actinium", 227.000, "actin", 0, 7, "[Rn] 6d1 7s2", 1.10, "Solid"),
        (90, "Th", "Thorium", 232.038, "actin", 0, 7, "[Rn] 6d2 7s2", 1.30, "Solid"),
        (91, "Pa", "Protactinium", 231.036, "actin", 0, 7, "[Rn] 5f2 6d1 7s2", 1.50, "Solid"),
        (92, "U", "Uranium", 238.029, "actin", 0, 7, "[Rn] 5f3 6d1 7s2", 1.38, "Solid"),
        (93, "Np", "Neptunium", 237.000, "actin", 0, 7, "[Rn] 5f4 6d1 7s2", 1.36, "Solid"),
        (94, "Pu", "Plutonium", 244.000, "actin", 0, 7, "[Rn] 5f6 7s2", 1.28, "Solid"),
        (95, "Am", "Americium", 243.000, "actin", 0, 7, "[Rn] 5f7 7s2", 1.13, "Solid"),
        (96, "Cm", "Curium", 247.000, "actin", 0, 7, "[Rn] 5f7 6d1 7s2", 1.28, "Solid"),
        (97, "Bk", "Berkelium", 247.000, "actin", 0, 7, "[Rn] 5f9 7s2", 1.30, "Solid"),
        (98, "Cf", "Californium", 251.000, "actin", 0, 7, "[Rn] 5f10 7s2", 1.30, "Solid"),
        (99, "Es", "Einsteinium", 252.000, "actin", 0, 7, "[Rn] 5f11 7s2", 1.30, "Solid"),
        (100, "Fm", "Fermium", 257.000, "actin", 0, 7, "[Rn] 5f12 7s2", 1.30, "Solid"),
        (101, "Md", "Mendelevium", 258.000, "actin", 0, 7, "[Rn] 5f13 7s2", 1.30, "Solid"),
        (102, "No", "Nobelium", 259.000, "actin", 0, 7, "[Rn] 5f14 7s2", 1.30, "Solid"),
        (103, "Lr", "Lawrencium", 266.000, "actin", 0, 7, "[Rn] 5f14 7s2 7p1", 1.30, "Solid"),
        (104, "Rf", "Rutherfordium", 267.000, "trans", 4, 7, "[Rn] 5f14 6d2 7s2", nil, "Solid"),
        (105, "Db", "Dubnium", 268.000, "trans", 5, 7, "[Rn] 5f14 6d3 7s2", nil, "Solid"),
        (106, "Sg", "Seaborgium", 269.000, "trans", 6, 7, "[Rn] 5f14 6d4 7s2", nil, "Solid"),
        (107, "Bh", "Bohrium", 270.000, "trans", 7, 7, "[Rn] 5f14 6d5 7s2", nil, "Solid"),
        (108, "Hs", "Hassium", 269.000, "trans", 8, 7, "[Rn] 5f14 6d6 7s2", nil, "Solid"),
        (109, "Mt", "Meitnerium", 278.000, "trans", 9, 7, "[Rn] 5f14 6d7 7s2", nil, "Solid"),
        (110, "Ds", "Darmstadtium", 281.000, "trans", 10, 7, "[Rn] 5f14 6d8 7s2", nil, "Solid"),
        (111, "Rg", "Roentgenium", 282.000, "trans", 11, 7, "[Rn] 5f14 6d9 7s2", nil, "Solid"),
        (112, "Cn", "Copernicium", 285.000, "trans", 12, 7, "[Rn] 5f14 6d10 7s2", nil, "Solid"),
        (113, "Nh", "Nihonium", 286.000, "post", 13, 7, "[Rn] 5f14 6d10 7s2 7p1", nil, "Solid"),
        (114, "Fl", "Flerovium", 289.000, "post", 14, 7, "[Rn] 5f14 6d10 7s2 7p2", nil, "Solid"),
        (115, "Mc", "Moscovium", 290.000, "post", 15, 7, "[Rn] 5f14 6d10 7s2 7p3", nil, "Solid"),
        (116, "Lv", "Livermorium", 293.000, "post", 16, 7, "[Rn] 5f14 6d10 7s2 7p4", nil, "Solid"),
        (117, "Ts", "Tennessine", 294.000, "halogen", 17, 7, "[Rn] 5f14 6d10 7s2 7p5", nil, "Solid"),
        (118, "Og", "Oganesson", 294.000, "noble", 18, 7, "[Rn] 5f14 6d10 7s2 7p6", nil, "Gas")
    ]
}
