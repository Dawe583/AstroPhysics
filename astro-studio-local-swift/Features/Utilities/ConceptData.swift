import SwiftUI

struct ConceptNode: Identifiable {
    let id: String, category: ConceptCat
    let label: String, era: String, desc: String
}

struct ConceptEdge {
    let a: String, b: String
}

enum ConceptCat: String, CaseIterable, Identifiable {
    case string, gravity, cosmology, time, app
    var id: String { rawValue }

    var label: String {
        switch self {
        case .string: return "String theory"
        case .gravity: return "Gravity"
        case .cosmology: return "Cosmology"
        case .time: return "Time travel"
        case .app: return "Applications"
        }
    }

    func color(_ dark: Bool) -> Color {
        switch self {
        case .string: return LabPalette.accent(dark)
        case .gravity: return dark ? Color(red: 0.66, green: 0.61, blue: 1.0) : Color(red: 0.42, green: 0.34, blue: 0.85)
        case .cosmology: return LabPalette.ok(dark)
        case .time: return LabPalette.warn(dark)
        case .app: return LabPalette.hot(dark)
        }
    }
}

enum ConceptData {
    static let nodes: [ConceptNode] = [
        ConceptNode(id: "ven68", category: .string, label: "Veneziano amplitude", era: "1968", desc: "Scattering amplitude that started it all; the string hidden inside."),
        ConceptNode(id: "ng70", category: .string, label: "Nambu–Goto string", era: "1970", desc: "Amplitude re-read as a sum over vibrating-string worldsheets."),
        ConceptNode(id: "d26", category: .string, label: "Bosonic string, D = 26", era: "1972", desc: "Quantization closes only in 26 dimensions; no-ghost theorem."),
        ConceptNode(id: "ss10", category: .string, label: "Superstring, D = 10", era: "1971", desc: "Worldsheet fermions force ten dimensions."),
        ConceptNode(id: "gso76", category: .string, label: "GSO projection", era: "1976", desc: "Projection removes the tachyon, leaves spacetime SUSY."),
        ConceptNode(id: "gs84", category: .string, label: "Anomaly cancellation", era: "1984", desc: "Anomalies cancel only for SO(32) and E8×E8; first revolution."),
        ConceptNode(id: "het85", category: .string, label: "Heterotic string", era: "1985", desc: "Left movers in 26, right in 10; gauge groups emerge."),
        ConceptNode(id: "mth95", category: .string, label: "M-theory", era: "1995", desc: "Five superstrings as corners of one 11-dimensional structure."),
        ConceptNode(id: "dbr95", category: .string, label: "D-branes", era: "1995", desc: "Surfaces where open strings end; dualities become calculable."),
        ConceptNode(id: "adscft97", category: .string, label: "AdS/CFT", era: "1997", desc: "Gravity in the bulk equals gauge theory on the boundary."),
        ConceptNode(id: "e8e8", category: .string, label: "E8×E8 lattice", era: "1985", desc: "Exceptional lattice behind one heterotic gauge group."),
        ConceptNode(id: "schw16", category: .gravity, label: "Schwarzschild black hole", era: "1916", desc: "First exact solution; horizon where escape needs light speed."),
        ConceptNode(id: "kerr63", category: .gravity, label: "Kerr black hole", era: "1963", desc: "Rotating solution with frame dragging and ergosphere."),
        ConceptNode(id: "hawk74", category: .gravity, label: "Hawking radiation", era: "1974", desc: "Black holes radiate; gravity meets thermodynamics."),
        ConceptNode(id: "bh72", category: .gravity, label: "Bekenstein–Hawking entropy", era: "1972", desc: "Entropy is one quarter of the horizon area."),
        ConceptNode(id: "singth", category: .gravity, label: "Singularity theorems", era: "1965–70", desc: "Collapse generically ends in singularities (Penrose–Hawking)."),
        ConceptNode(id: "gw", category: .gravity, label: "Gravitational waves", era: "1916·2015", desc: "Curvature ripples at light speed; heard by LIGO in 2015."),
        ConceptNode(id: "ns34", category: .gravity, label: "Neutron stars", era: "1934", desc: "City-sized cores held by neutron degeneracy pressure."),
        ConceptNode(id: "pul67", category: .gravity, label: "Pulsars", era: "1967", desc: "Cosmic lighthouses; binary proof for gravitational waves."),
        ConceptNode(id: "frw22", category: .cosmology, label: "FRW metric", era: "1922", desc: "Homogeneous expanding backbone of cosmology."),
        ConceptNode(id: "lcdm98", category: .cosmology, label: "ΛCDM", era: "1998", desc: "Six-parameter concordance model; 95% unexplained."),
        ConceptNode(id: "cmb65", category: .cosmology, label: "Cosmic microwave background", era: "1965", desc: "2.7 K afterglow of the hot early universe."),
        ConceptNode(id: "dm70", category: .cosmology, label: "Dark matter", era: "1970s", desc: "Flat rotation curves; about 27% unseen matter."),
        ConceptNode(id: "de98", category: .cosmology, label: "Dark energy", era: "1998", desc: "Accelerating expansion; Λ returns as 68% of the budget."),
        ConceptNode(id: "inf80", category: .cosmology, label: "Inflation", era: "1980", desc: "Exponential start solving horizon and flatness problems."),
        ConceptNode(id: "sr05", category: .time, label: "Special relativity", era: "1905", desc: "Invariant c; time becomes a coordinate."),
        ConceptNode(id: "twin11", category: .time, label: "Twin paradox", era: "1911", desc: "Proper time differs along worldlines; muons agree."),
        ConceptNode(id: "ctck63", category: .time, label: "Kerr CTC region", era: "1963", desc: "Closed timelike curves beyond Kerr's inner horizon."),
        ConceptNode(id: "godel49", category: .time, label: "Gödel universe", era: "1949", desc: "Rotating universe admitting CTCs everywhere."),
        ConceptNode(id: "wh88", category: .time, label: "Traversable wormholes", era: "1988", desc: "Traversable throat needs negative energy (NEC violation)."),
        ConceptNode(id: "cp92", category: .time, label: "Chronology protection", era: "1992", desc: "Quantum back-reaction destroys would-be time machines."),
        ConceptNode(id: "warp94", category: .app, label: "Alcubierre warp drive", era: "1994", desc: "Flat-space bubble FTL by contracting and expanding space."),
        ConceptNode(id: "quas63", category: .app, label: "Quasars", era: "1963", desc: "Accretion engines up to 42% mass-to-radiation efficiency."),
        ConceptNode(id: "exp95", category: .app, label: "Exoplanets", era: "1995", desc: "51 Peg b by Doppler wobble; thousands followed."),
        ConceptNode(id: "isco72", category: .app, label: "ISCO & accretion disks", era: "1972", desc: "Innermost stable orbit fixes radiative efficiency."),
        ConceptNode(id: "tsi03", category: .app, label: "Rocket equation", era: "1903", desc: "Δv = vₑ ln(m₀/m_f); the exponential tax on rockets."),
        ConceptNode(id: "hz59", category: .app, label: "Habitable zone", era: "1959", desc: "Water band shifting with luminosity and greenhouse physics.")
    ]
    static let edges: [ConceptEdge] = [
        ConceptEdge(a: "ven68", b: "ng70"), ConceptEdge(a: "ng70", b: "d26"), ConceptEdge(a: "ng70", b: "ss10"), ConceptEdge(a: "ss10", b: "gso76"),
        ConceptEdge(a: "gso76", b: "gs84"), ConceptEdge(a: "gs84", b: "het85"), ConceptEdge(a: "het85", b: "e8e8"), ConceptEdge(a: "mth95", b: "dbr95"),
        ConceptEdge(a: "mth95", b: "adscft97"), ConceptEdge(a: "mth95", b: "e8e8"), ConceptEdge(a: "mth95", b: "het85"), ConceptEdge(a: "dbr95", b: "adscft97"),
        ConceptEdge(a: "adscft97", b: "hawk74"), ConceptEdge(a: "hawk74", b: "bh72"), ConceptEdge(a: "dbr95", b: "bh72"), ConceptEdge(a: "schw16", b: "kerr63"),
        ConceptEdge(a: "kerr63", b: "ctck63"), ConceptEdge(a: "kerr63", b: "isco72"), ConceptEdge(a: "schw16", b: "isco72"), ConceptEdge(a: "isco72", b: "quas63"),
        ConceptEdge(a: "quas63", b: "schw16"), ConceptEdge(a: "ns34", b: "pul67"), ConceptEdge(a: "pul67", b: "gw"), ConceptEdge(a: "gw", b: "ns34"),
        ConceptEdge(a: "singth", b: "schw16"), ConceptEdge(a: "singth", b: "kerr63"), ConceptEdge(a: "frw22", b: "lcdm98"), ConceptEdge(a: "cmb65", b: "lcdm98"),
        ConceptEdge(a: "frw22", b: "cmb65"), ConceptEdge(a: "inf80", b: "cmb65"), ConceptEdge(a: "dm70", b: "lcdm98"), ConceptEdge(a: "de98", b: "lcdm98"),
        ConceptEdge(a: "sr05", b: "twin11"), ConceptEdge(a: "frw22", b: "godel49"), ConceptEdge(a: "ctck63", b: "cp92"), ConceptEdge(a: "wh88", b: "cp92"),
        ConceptEdge(a: "wh88", b: "warp94"), ConceptEdge(a: "sr05", b: "warp94"), ConceptEdge(a: "warp94", b: "tsi03"), ConceptEdge(a: "godel49", b: "wh88"),
        ConceptEdge(a: "exp95", b: "hz59"), ConceptEdge(a: "hz59", b: "tsi03"), ConceptEdge(a: "pul67", b: "exp95"), ConceptEdge(a: "singth", b: "hawk74"),
        ConceptEdge(a: "tsi03", b: "sr05")
    ]
    static let pairs: [(Int, Int)] = edges.compactMap { e in
        guard let i = nodes.firstIndex(where: { $0.id == e.a }), let j = nodes.firstIndex(where: { $0.id == e.b }) else { return nil }
        return (i, j)
    }
}
