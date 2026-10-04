import SwiftUI

struct LabModule: Identifiable, Hashable {
    enum Category: String, CaseIterable {
        case core = "String Theory"
        case astro = "Astrophysics"
        case tools = "Workbenches"
        case studio = "Studio"
        case utility = "Utilities"

        var icon: String {
            switch self {
            case .core: "atom"
            case .astro: "sparkles"
            case .tools: "wrench.and.screwdriver"
            case .studio: "slider.horizontal.3"
            case .utility: "square.grid.2x2"
            }
        }
    }

    let id: String
    let title: String
    let subtitle: String
    let category: Category
    let symbol: String
    let destination: Destination

    enum Destination {
        case overview
        case formulas(groupFilter: String?)
        case theoryMap
        case hyperdrive
        case workbench
        case astroModule(id: String)
        case astroWorkbench
        case simulationStudio
        case glossary
        case constantsDB
        case unitConverter
        case verification
        case constellation
        case scienceModule(id: String)
    }

    func hash(into hasher: inout Hasher) { hasher.combine(id) }
    static func == (a: LabModule, b: LabModule) -> Bool { a.id == b.id }
}

enum ModuleRegistry {
    static let stringModules: [LabModule] = [
        LabModule(id: "st-overview", title: "Overview", subtitle: "What is verified, what is not", category: .core, symbol: "scope", destination: .overview),
        LabModule(id: "st-formulas", title: "Formulas", subtitle: "40 cards with full derivations", category: .core, symbol: "function", destination: .formulas(groupFilter: nil)),
        LabModule(id: "st-map", title: "Theory Map", subtitle: "M-theory star, timeline, energy ladder", category: .core, symbol: "map", destination: .theoryMap),
        LabModule(id: "st-hyperdrive", title: "Hyperdrive", subtitle: "Alcubierre metric and wormholes", category: .core, symbol: "bolt.car", destination: .hyperdrive),
        LabModule(id: "st-workbench", title: "String Workbench", subtitle: "Six live instruments", category: .tools, symbol: "wrench.and.screwdriver", destination: .workbench)
    ]

    static let astroModules: [LabModule] = [
        LabModule(id: "bh", title: "Black Holes", subtitle: "Schwarzschild geometry, Hawking radiation", category: .astro, symbol: "circle.circle", destination: .astroModule(id: "black-holes")),
        LabModule(id: "quasars", title: "Quasars & AGN", subtitle: "Eddington limit, accretion efficiency", category: .astro, symbol: "sun.max.trianglebadge.exclamationmark", destination: .astroModule(id: "quasars")),
        LabModule(id: "galaxies", title: "Galaxies & Cosmology", subtitle: "Rotation curves, ΛCDM age", category: .astro, symbol: "sun.and.horizon", destination: .astroModule(id: "galaxies")),
        LabModule(id: "gw", title: "Gravitational Waves", subtitle: "Quadrupole formula, chirp, ringdown", category: .astro, symbol: "waveform.path.ecg", destination: .astroModule(id: "grav-waves")),
        LabModule(id: "tt", title: "Time Travel", subtitle: "Twin paradox, Kerr CTC, chronology protection", category: .astro, symbol: "clock.arrow.circlepath", destination: .astroModule(id: "time-travel")),
        LabModule(id: "ns", title: "Neutron Stars", subtitle: "Compactness 0.34, Fermi pressure, TOV limit", category: .astro, symbol: "antenna.radiowaves.left.and.right", destination: .astroModule(id: "neutron-stars")),
        LabModule(id: "interstellar", title: "Interstellar Travel", subtitle: "Relativistic rockets, Proxima mission", category: .astro, symbol: "airplane", destination: .astroModule(id: "interstellar")),
        LabModule(id: "exoplanets", title: "Exoplanets", subtitle: "Transits, radial velocity, habitable zone", category: .astro, symbol: "globe", destination: .astroModule(id: "exoplanets")),
        LabModule(id: "orbits", title: "Orbits & Spaceflight", subtitle: "Vis-viva, Hohmann transfer, slingshot", category: .astro, symbol: "orbit", destination: .astroModule(id: "orbits")),
        LabModule(id: "vacuum", title: "Vacuum Energy", subtitle: "Casimir force and the cosmological constant problem", category: .astro, symbol: "wind", destination: .astroModule(id: "vacuum-energy")),
        LabModule(id: "holography", title: "Holography", subtitle: "Bekenstein bound, AdS/CFT idea", category: .astro, symbol: "square.stack.3d.up", destination: .astroModule(id: "holography")),
        LabModule(id: "fermi", title: "Fermi & Drake", subtitle: "Where is everybody?", category: .astro, symbol: "person.2.wave.2", destination: .astroModule(id: "fermi-drake"))
    ]

    static let toolModules: [LabModule] = [
        LabModule(id: "astro-wb", title: "Astro Workbench", subtitle: "Twelve live calculators", category: .tools, symbol: "wrench.and.screwdriver", destination: .astroWorkbench),
        LabModule(id: "studio", title: "Simulation Studio", subtitle: "Twelve presets with live verification", category: .studio, symbol: "slider.horizontal.3", destination: .simulationStudio),
        LabModule(id: "glossary", title: "Glossary", subtitle: "46 terms EN+CS", category: .tools, symbol: "character.book.closed", destination: .glossary),
        LabModule(id: "constellation", title: "Constellation", subtitle: "Interactive map of 37 physics concepts", category: .core, symbol: "circle.hexagongrid.circle", destination: .constellation),
        LabModule(id: "constants", title: "Constants", subtitle: "CODATA 2022 reference tables", category: .utility, symbol: "number.square", destination: .constantsDB),
        LabModule(id: "units", title: "Unit Converter", subtitle: "Dimensional conversions, SI-native", category: .utility, symbol: "scalemass", destination: .unitConverter),
        LabModule(id: "verification", title: "Verification", subtitle: "All 264 checks, batteries 01–22", category: .utility, symbol: "checkmark.seal", destination: .verification)
    ]

    static let scienceModules: [LabModule] = [
        LabModule(id: "periodic", title: "Periodic Table", subtitle: "118 elements with live data", category: .utility, symbol: "tablecells", destination: .scienceModule(id: "periodic")),
        LabModule(id: "standard-model", title: "Standard Model", subtitle: "Fermions, bosons, couplings", category: .utility, symbol: "cube.transparent", destination: .scienceModule(id: "standard-model")),
        LabModule(id: "universe-timeline", title: "Universe Timeline", subtitle: "Planck epoch to today, log-time", category: .utility, symbol: "hourglass", destination: .scienceModule(id: "universe-timeline")),
        LabModule(id: "spectral", title: "Spectral Tools", subtitle: "Rydberg, blackbody, de Broglie", category: .utility, symbol: "rainbow", destination: .scienceModule(id: "spectral")),
        LabModule(id: "photometry", title: "Photometry", subtitle: "Magnitudes, distance modulus, flux", category: .utility, symbol: "star.circle", destination: .scienceModule(id: "photometry")),
        LabModule(id: "time-systems", title: "Time Systems", subtitle: "JD, sidereal time, coordinates", category: .utility, symbol: "clock.badge.checkmark", destination: .scienceModule(id: "time-systems")),
        LabModule(id: "solar-system", title: "Solar System", subtitle: "Planet sheets and comparisons", category: .utility, symbol: "system.multicircle", destination: .scienceModule(id: "solar-system")),
        LabModule(id: "special-functions", title: "Special Functions", subtitle: "Γ, ζ, Bessel explorers", category: .utility, symbol: "curlybraces", destination: .scienceModule(id: "special-functions")),
        LabModule(id: "references", title: "References", subtitle: "Curated bibliography, check map", category: .utility, symbol: "books.vertical", destination: .scienceModule(id: "references"))
    ]

    static var all: [LabModule] { stringModules + astroModules + toolModules + scienceModules }

    static func module(id: String) -> LabModule? {
        all.first { $0.id == id }
    }
}
