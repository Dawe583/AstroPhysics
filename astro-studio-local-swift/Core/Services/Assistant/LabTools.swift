import Foundation
#if canImport(FoundationModels)
import FoundationModels
#endif

#if canImport(FoundationModels)

@available(macOS 26.0, iOS 26.0, *)
struct ComputeTool: Tool {
    let name = "compute"
    let description = "Evaluate physics formulas exactly with machine-verified in-app math (Hawking temperature, Schwarzschild radius, Eddington luminosity, chirp mass, Casimir pressure, transit depth, time dilation, Veneziano amplitude, Drake equation, LCDM age of the universe, Rydberg wavelength, distance modulus, Julian date, BPT efficiency). Call this for ANY numeric physics question instead of doing mental arithmetic."

    @Generable
    struct Arguments {
        @Guide(description: "formula key, one of: hawking_temperature, schwarzschild_radius, eddington_luminosity, chirp_mass, casimir_pressure, transit_depth, time_dilation, veneziano, drake, lcdm_age, rydberg, distance_modulus, julian_date, bpt_efficiency")
        var formula: String
        @Guide(description: "parameters as name=value pairs or JSON object, e.g. \"massSolar=10\" or \"m1=36, m2=29\"; pass empty string for lcdm_age")
        var params: String
    }

    struct Spec {
        let paramNames: [String]
        let unit: String
        let latex: String
        let provenance: String
        let evaluate: @Sendable ([Double]) throws -> Double
    }

    static let catalog: [String: Spec] = [
        "hawking_temperature": Spec(
            paramNames: ["massSolar"], unit: "K",
            latex: #"T_H = \frac{\hbar c^3}{8\pi G M k_B}"#,
            provenance: "checks/check_11_hawking.py"
        ) { p in AstroMath.hawkingTemperature(massKg: p[0] * Phys.Astro.massSun) },
        "schwarzschild_radius": Spec(
            paramNames: ["massSolar"], unit: "m",
            latex: #"r_s = \frac{2GM}{c^2}"#,
            provenance: "checks/check_12_schwarzschild.py"
        ) { p in AstroMath.schwarzschildRadius(massKg: p[0] * Phys.Astro.massSun) },
        "eddington_luminosity": Spec(
            paramNames: ["massSolar"], unit: "W",
            latex: #"L_{Edd} = \frac{4\pi G M m_p c}{\sigma_T}"#,
            provenance: "checks/check_13_eddington.py"
        ) { p in AstroMath.eddingtonLuminosityW(massKg: p[0] * Phys.Astro.massSun) },
        "chirp_mass": Spec(
            paramNames: ["m1", "m2"], unit: "M☉",
            latex: #"\mathcal{M} = \frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}"#,
            provenance: "checks/check_14_chirp.py"
        ) { p in AstroMath.chirpMassSolar(m1Solar: p[0], m2Solar: p[1]) },
        "casimir_pressure": Spec(
            paramNames: ["gapNm"], unit: "Pa",
            latex: #"P = -\frac{\pi^2 \hbar c}{240\, d^4}"#,
            provenance: "checks/check_15_casimir.py"
        ) { p in
            guard p[0] > 0 else { throw ToolInputError("gapNm must be positive") }
            return AstroMath.casimirPressure(gapM: p[0] * 1e-9)
        },
        "transit_depth": Spec(
            paramNames: ["rpOverRs"], unit: "ppm",
            latex: #"\delta = \left(\frac{R_p}{R_*}\right)^2"#,
            provenance: "checks/check_16_transit.py"
        ) { p in AstroMath.transitDepthPpm(rpOverRstar: p[0]) },
        "time_dilation": Spec(
            paramNames: ["beta"], unit: "γ",
            latex: #"\gamma = \frac{1}{\sqrt{1 - \beta^2}}"#,
            provenance: "checks/check_17_time_dilation.py"
        ) { p in
            guard abs(p[0]) < 1 else { throw ToolInputError("beta must satisfy |beta| < 1 (speed as fraction of c)") }
            return AstroMath.timeDilationFactor(beta: p[0])
        },
        "veneziano": Spec(
            paramNames: ["s", "t"], unit: "",
            latex: #"A(s,t) = B(-\alpha(s), -\alpha(t))"#,
            provenance: "checks/check_07_veneziano.py"
        ) { p in try StringTheoryMath.veneziano(s: p[0], t: p[1]) },
        "drake": Spec(
            paramNames: ["rate", "lifetime"], unit: "civilizations",
            latex: #"N = \lambda L"#,
            provenance: "checks/check_18_drake.py"
        ) { p in AstroMath.drakeEquation(rate: p[0], lifetimeYears: p[1]) },
        "lcdm_age": Spec(
            paramNames: [], unit: "Gyr",
            latex: #"t_0 = \int_0^\infty \frac{dz}{(1+z)\,H(z)}"#,
            provenance: "checks/check_19_lcdm_age.py"
        ) { _ in AstroMath.lcdmAgeGyr() },
        "rydberg": Spec(
            paramNames: ["nFinal", "nInitial"], unit: "m",
            latex: #"\frac{1}{\lambda} = R_\infty\left(\frac{1}{n_f^2} - \frac{1}{n_i^2}\right)"#,
            provenance: "checks/check_20_rydberg.py"
        ) { p in
            let nf = p[0], ni = p[1]
            guard nf >= 1, ni > nf else { throw ToolInputError("need nInitial > nFinal >= 1") }
            return 1.0 / (1.097_373_156_816_0e7 * (1 / (nf * nf) - 1 / (ni * ni)))
        },
        "distance_modulus": Spec(
            paramNames: ["apparentMag", "absoluteMag"], unit: "pc",
            latex: #"m - M = 5\log_{10}(d/10\,\mathrm{pc})"#,
            provenance: "checks/check_21_distance_modulus.py"
        ) { p in
            let mu = p[0] - p[1]
            return pow(10, (mu + 5) / 5)
        },
        "julian_date": Spec(
            paramNames: ["year", "month", "day", "hourUTC"], unit: "JD",
            latex: #"JD = 367y - \lfloor 7(y + \lfloor (m+9)/12 \rfloor)/4 \rfloor + \lfloor 275m/9 \rfloor + d + 1721013.5"#,
            provenance: "checks/check_22_julian_date.py"
        ) { p in Self.julianDate(year: p[0], month: p[1], day: p[2], hourUTC: p[3]) },
        "bpt_efficiency": Spec(
            paramNames: ["spin"], unit: "",
            latex: #"\eta = 1 - E_{ISCO}"#,
            provenance: "checks/check_23_bpt_efficiency.py"
        ) { p in
            guard p[0] >= 0, p[0] < 1 else { throw ToolInputError("spin must be in [0, 1)") }
            return AstroMath.bptEfficiency(spin: p[0])
        }
    ]

    struct ToolInputError: Error {
        let message: String
        init(_ message: String) { self.message = message }
    }

    func call(arguments: Arguments) async throws -> String {
        let key = arguments.formula.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard let spec = Self.catalog[key] else {
            let keys = Self.catalog.keys.sorted().joined(separator: ", ")
            return Self.errorJSON("Unknown formula key '\(arguments.formula)'. Valid keys: \(keys)")
        }
        let parsed = Self.parseParams(arguments.params)
        var inputs: [Double] = []
        for (index, pname) in spec.paramNames.enumerated() {
            if let v = parsed.named[pname.lowercased()] {
                inputs.append(v)
            } else if index < parsed.positional.count {
                inputs.append(parsed.positional[index])
            } else {
                let expected = spec.paramNames.joined(separator: ", ")
                let example = spec.paramNames.map { "\($0)=<number>" }.joined(separator: ", ")
                return Self.errorJSON("Missing parameter '\(pname)' for '\(key)'. Expected parameters: \(expected). Example params string: \(example)")
            }
        }
        do {
            let value = try spec.evaluate(inputs)
            var echo: [String: Double] = [:]
            for (i, n) in spec.paramNames.enumerated() where i < inputs.count { echo[n] = inputs[i] }
            return Self.resultJSON(formula: key, value: value, unit: spec.unit, latex: spec.latex, provenance: spec.provenance, inputs: echo)
        } catch let err as ToolInputError {
            return Self.errorJSON(err.message)
        } catch {
            return Self.errorJSON("A(s,t) diverges — pole at α(s) or α(t) ∈ ℤ≥0 (Veneziano amplitude undefined at these arguments)")
        }
    }

    static func julianDate(year: Double, month: Double, day: Double, hourUTC: Double) -> Double {
        var y = Int(year), m = Int(month)
        if m <= 2 { y -= 1; m += 12 }
        let a = y / 100
        let b = 2 - a + a / 4
        let jdWhole = floor(365.25 * Double(y + 4716)) + floor(30.6001 * Double(m + 1))
        return jdWhole + day + hourUTC / 24.0 + Double(b) - 1524.5
    }

    static func parseParams(_ raw: String) -> (named: [String: Double], positional: [Double]) {
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return ([:], []) }
        var named: [String: Double] = [:]
        var consumed: [NSRange] = []
        if let data = text.data(using: .utf8),
           let obj = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] {
            for (k, v) in obj {
                if let n = v as? Double { named[k.lowercased()] = n }
                else if let n = v as? Int { named[k.lowercased()] = Double(n) }
                else if let s = v as? String, let n = Double(s.trimmingCharacters(in: .whitespaces)) { named[k.lowercased()] = n }
            }
            if !named.isEmpty || obj.isEmpty { return (named, []) }
        }
        let numberPattern = #"[-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?"#
        if let pairRegex = try? NSRegularExpression(pattern: #"([A-Za-z_][A-Za-z0-9_]*)\s*[:=]\s*("# + numberPattern + #")"#) {
            let ns = text as NSString
            for m in pairRegex.matches(in: text, range: NSRange(location: 0, length: ns.length)) {
                if m.numberOfRanges >= 3,
                   let v = Double(ns.substring(with: m.range(at: 2))) {
                    named[ns.substring(with: m.range(at: 1)).lowercased()] = v
                    consumed.append(m.range)
                }
            }
        }
        var positional: [Double] = []
        if let numRegex = try? NSRegularExpression(pattern: numberPattern) {
            let ns = text as NSString
            outer: for m in numRegex.matches(in: text, range: NSRange(location: 0, length: ns.length)) {
                for c in consumed where NSIntersectionRange(c, m.range).length > 0 { continue outer }
                if let v = Double(ns.substring(with: m.range)) { positional.append(v) }
            }
        }
        return (named, positional)
    }

    static func readout(_ v: Double, unit: String) -> String {
        guard v.isFinite else { return "undefined" }
        let mag = abs(v)
        var s: String
        if mag == 0 { s = "0" }
        else if mag >= 1e5 || mag < 1e-3 { s = String(format: "%.4e", v) }
        else if mag >= 100 { s = String(format: "%.2f", v) }
        else if mag >= 1 { s = String(format: "%.4f", v) }
        else { s = String(format: "%.6f", v) }
        return unit.isEmpty ? s : "\(s) \(unit)"
    }

    static func resultJSON(formula: String, value: Double, unit: String, latex: String, provenance: String, inputs: [String: Double]) -> String {
        let payload: [String: Any] = [
            "tool": "compute",
            "formula": formula,
            "value": value,
            "unit": unit,
            "readout": readout(value, unit: unit),
            "latex": latex,
            "provenance": provenance,
            "inputs": inputs,
            "note": "computed exactly by String Lab verified math; quote value and unit verbatim and cite the provenance check"
        ]
        return toJSON(payload)
    }

    static func errorJSON(_ message: String) -> String {
        toJSON(["tool": "compute", "error": message])
    }

    static func toJSON(_ payload: [String: Any]) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: payload, options: [.sortedKeys]),
              let s = String(data: data, encoding: .utf8) else {
            return "{\"error\":\"serialization failed\"}"
        }
        return s
    }
}

@available(macOS 26.0, iOS 26.0, *)
struct ConstantsTool: Tool {
    let name = "constants"
    let description = "Look up CODATA physical constants by name or symbol (speed of light, Planck constant, gravitational constant, electron mass, Rydberg constant, solar mass, astronomical unit...). Returns exact values with units."

    @Generable
    struct Arguments {
        @Guide(description: "constant name or symbol to look up, e.g. \"speed of light\", \"c\", \"G\", \"Rydberg constant\", \"solar mass\"")
        var query: String
    }

    struct Entry {
        let id: String
        let symbol: String
        let name: String
        let value: Double
        let unit: String
    }

    static let codata: [Entry] = [
        Entry(id: "c", symbol: "c", name: "Speed of light in vacuum", value: 299_792_458, unit: "m/s"),
        Entry(id: "G", symbol: "G", name: "Gravitational constant", value: 6.67430e-11, unit: "m³/(kg·s²)"),
        Entry(id: "h", symbol: "h", name: "Planck constant", value: 6.62607015e-34, unit: "J·s"),
        Entry(id: "hbar", symbol: "ħ", name: "Reduced Planck constant", value: 1.054571817e-34, unit: "J·s"),
        Entry(id: "kB", symbol: "k_B", name: "Boltzmann constant", value: 1.380649e-23, unit: "J/K"),
        Entry(id: "NA", symbol: "N_A", name: "Avogadro constant", value: 6.02214076e23, unit: "mol⁻¹"),
        Entry(id: "Rgas", symbol: "R", name: "Molar gas constant", value: 8.31446261815324, unit: "J/(mol·K)"),
        Entry(id: "sigmaSB", symbol: "σ_SB", name: "Stefan–Boltzmann constant", value: 5.670374419e-8, unit: "W/(m²·K⁴)"),
        Entry(id: "eV", symbol: "eV", name: "Electron volt–joule relation", value: 1.602176634e-19, unit: "J"),
        Entry(id: "ec", symbol: "e", name: "Elementary charge", value: 1.602176634e-19, unit: "C"),
        Entry(id: "me", symbol: "m_e", name: "Electron mass", value: 9.1093837139e-31, unit: "kg"),
        Entry(id: "mp", symbol: "m_p", name: "Proton mass", value: 1.67262192595e-27, unit: "kg"),
        Entry(id: "mn", symbol: "m_n", name: "Neutron mass", value: 1.67492750056e-27, unit: "kg"),
        Entry(id: "u", symbol: "u", name: "Atomic mass constant", value: 1.66053906892e-27, unit: "kg"),
        Entry(id: "a0", symbol: "a₀", name: "Bohr radius", value: 5.29177210544e-11, unit: "m"),
        Entry(id: "alpha", symbol: "α", name: "Fine-structure constant", value: 7.2973525643e-3, unit: ""),
        Entry(id: "Rinf", symbol: "R∞", name: "Rydberg constant", value: 1.0973731568160e7, unit: "m⁻¹"),
        Entry(id: "sigmaT", symbol: "σ_T", name: "Thomson cross section", value: 6.6524587321e-29, unit: "m²"),
        Entry(id: "eps0", symbol: "ε₀", name: "Vacuum permittivity", value: 8.8541878188e-12, unit: "F/m"),
        Entry(id: "mu0", symbol: "μ₀", name: "Vacuum permeability", value: 1.25663706127e-6, unit: "N/A²"),
        Entry(id: "Phi0", symbol: "Φ₀", name: "Magnetic flux quantum", value: 2.067833848461929e-15, unit: "Wb"),
        Entry(id: "lp", symbol: "ℓ_P", name: "Planck length", value: 1.616255e-35, unit: "m"),
        Entry(id: "tp", symbol: "t_P", name: "Planck time", value: 5.391247e-44, unit: "s"),
        Entry(id: "mpl", symbol: "m_P", name: "Planck mass", value: 2.176434e-8, unit: "kg"),
        Entry(id: "atm", symbol: "atm", name: "Standard atmosphere", value: 101_325, unit: "Pa"),
        Entry(id: "gn", symbol: "g_n", name: "Standard gravity", value: 9.80665, unit: "m/s²"),
        Entry(id: "Msun", symbol: "M☉", name: "Solar mass", value: 1.98847e30, unit: "kg"),
        Entry(id: "Rsun", symbol: "R☉", name: "Nominal solar radius", value: 6.957e8, unit: "m"),
        Entry(id: "Lsun", symbol: "L☉", name: "Nominal solar luminosity", value: 3.828e26, unit: "W"),
        Entry(id: "AU", symbol: "AU", name: "Astronomical unit", value: 1.495978707e11, unit: "m"),
        Entry(id: "pc", symbol: "pc", name: "Parsec", value: 3.0856775814913673e16, unit: "m"),
        Entry(id: "ly", symbol: "ly", name: "Light year (Julian)", value: 9.4607304725808e15, unit: "m"),
        Entry(id: "yr", symbol: "yr", name: "Julian year", value: 3.15576e7, unit: "s"),
        Entry(id: "Mearth", symbol: "M⊕", name: "Earth mass", value: 5.9722e24, unit: "kg"),
        Entry(id: "Rearth", symbol: "R⊕", name: "Earth mean radius", value: 6.371e6, unit: "m"),
        Entry(id: "H0", symbol: "H₀", name: "Hubble constant (Planck 2018)", value: 67.4, unit: "km/(s·Mpc)")
    ]

    func call(arguments: Arguments) async throws -> String {
        let q = arguments.query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !q.isEmpty else {
            return ComputeTool.toJSON(["tool": "constants", "error": "empty query"])
        }
        var scored: [(Entry, Int)] = []
        for e in Self.codata {
            var score = 0
            let idLower = e.id.lowercased()
            let symLower = e.symbol.lowercased()
            let nameLower = e.name.lowercased()
            if idLower == q || symLower == q || nameLower == q { score = 100 }
            else if nameLower.hasPrefix(q) { score = 80 }
            else if nameLower.contains(q) || symLower.contains(q) { score = 50 }
            else if q.contains(idLower) || q.contains(symLower) { score = 40 }
            else if q.contains(nameLower) { score = 30 }
            if score > 0 { scored.append((e, score)) }
        }
        scored.sort { $0.1 > $1.1 }
        let matches: [[String: Any]] = scored.prefix(3).map { pair in
            ["id": pair.0.id, "symbol": pair.0.symbol, "name": pair.0.name, "value": pair.0.value, "unit": pair.0.unit]
        }
        let payload: [String: Any] = [
            "tool": "constants",
            "query": arguments.query,
            "matches": matches,
            "note": "CODATA values; quote verbatim with units"
        ]
        return ComputeTool.toJSON(payload)
    }
}

@available(macOS 26.0, iOS 26.0, *)
struct FeedTool: Tool {
    let name = "news_feed"
    let description = "Top cached physics headlines from the app's news feed cache. Use when asked about recent discoveries or current physics news."

    @Generable
    struct Arguments {
        @Guide(description: "optional topic filter keywords; pass empty string for the latest headlines")
        var query: String
    }

    func call(arguments: Arguments) async throws -> String {
        let store = NewsStore()
        let q = arguments.query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let pool = store.state.items
        var picked: [(String, String, String)] = []
        if !q.isEmpty {
            picked = pool.filter {
                $0.title.lowercased().contains(q) || $0.summary.lowercased().contains(q)
            }.prefix(5).map { ($0.title, $0.summary, $0.sourceName) }
        }
        if picked.isEmpty {
            picked = pool.prefix(5).map { ($0.title, $0.summary, $0.sourceName) }
        }
        let items: [[String: Any]] = picked.map {
            ["title": $0.0, "summary": $0.1, "source": $0.2]
        }
        let payload: [String: Any] = [
            "tool": "news_feed",
            "query": arguments.query,
            "cachedCount": pool.count,
            "items": items,
            "note": "cached offline headlines; say so if the cache is empty rather than inventing news"
        ]
        return ComputeTool.toJSON(payload)
    }
}

#endif
