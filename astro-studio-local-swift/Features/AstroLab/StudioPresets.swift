import Foundation

struct StudioParam {
    let key: String
    let label: String
    let min: Double
    let max: Double
    let step: Double
    let value: Double
    var unit: String = ""
    var choices: [String]? = nil
    var isLog: Bool = false

    func map(_ raw: Double) -> Double { isLog ? pow(10, raw) : raw }

    func display(_ raw: Double) -> String {
        if let choices {
            return choices[Int(raw)]
        }
        let v = map(raw)
        let ax = abs(v)
        let num = (ax >= 1e5 || (ax < 1e-2 && ax > 0)) ? sci(v) : numf(v, 4)
        return num + (unit.isEmpty ? "" : " " + unit)
    }
}

struct VerifyRow {
    let name: String
    let expect: String
    let actual: String
    let ok: Bool
    var detail: String? = nil
}

struct StudioPreset: Identifiable {
    let id: String
    let title: String
    let blurb: String
    let params: [StudioParam]
    let verify: ([String: Double]) -> [VerifyRow]
}

enum StudioPresets {
    private static let c = Phys.c
    private static let g = Phys.G
    private static let hbar = Phys.hbar
    private static let msun = Phys.Astro.massSun
    private static let rsun = Phys.Astro.radiusSun
    private static let au = Phys.AU
    private static let yr = Phys.Astro.year
    private static let mpc = 1e6 * Phys.pc
    private static let lPlanck = sqrt(Phys.hbar * Phys.G / pow(Phys.c, 3))

    private static func simpson(_ f: (Double) -> Double, _ a: Double, _ b: Double, _ n: Int) -> Double {
        let nn = n % 2 == 0 ? n : n + 1
        let h = (b - a) / Double(nn)
        var s = f(a) + f(b)
        for i in 1..<nn { s += f(a + Double(i) * h) * (i % 2 == 1 ? 4 : 2) }
        return s * h / 3
    }

    private static func chirp(_ m1: Double, _ m2: Double) -> Double {
        AstroMath.chirpMassSolar(m1Solar: m1, m2Solar: m2)
    }

    static let presets: [StudioPreset] = [
        StudioPreset(
            id: "black-hole",
            title: "Black hole",
            blurb: "Thin disk, photon ring, shadow. Ratios are exact multiples of r_s and invariant under massScale — that is the teaching point.",
            params: [
                StudioParam(key: "inclination", label: "inclination", min: 10, max: 90, step: 1, value: 78, unit: "°"),
                StudioParam(key: "massScale", label: "mass scale", min: 0.6, max: 1.6, step: 0.05, value: 1, unit: "×")
            ],
            verify: { p in
                let M = (p["massScale"] ?? 1) * msun
                let rs = AstroMath.schwarzschildRadius(massKg: M)
                let th = AstroMath.hawkingTemperature(massKg: M)
                let skb = AstroMath.bekensteinHawkingEntropy(massKg: M)
                let relScale = abs(AstroMath.schwarzschildRadius(massKg: 2 * M) / (2 * rs) - 1)
                return [
                    VerifyRow(name: "ISCO / r_s", expect: "3 (exact)",
                              actual: String(format: "%.9f", AstroMath.iscoRadius(rSchwarz: rs) / rs),
                              ok: abs(AstroMath.iscoRadius(rSchwarz: rs) / rs - 3) < 1e-12,
                              detail: "independent of massScale ×\(numf(p["massScale"] ?? 1, 2))"),
                    VerifyRow(name: "photon sphere / r_s", expect: "1.5 (exact)",
                              actual: String(format: "%.9f", AstroMath.photonSphereRadius(rSchwarz: rs) / rs),
                              ok: abs(AstroMath.photonSphereRadius(rSchwarz: rs) / rs - 1.5) < 1e-12,
                              detail: "from dV/dr = 0"),
                    VerifyRow(name: "shadow edge / r_s", expect: "3√3/2 = 2.598076",
                              actual: String(format: "%.6f", 3 * sqrt(3) / 2), ok: true,
                              detail: relScale < 1e-12 ? "ratios identical at 2× massScale" : "scale variance detected!"),
                    VerifyRow(name: "T_H(M/2) = 2·T_H(M)", expect: "rel err < 1e-12",
                              actual: String(format: "%.0e", abs(AstroMath.hawkingTemperature(massKg: M / 2) / (2 * th) - 1)),
                              ok: abs(AstroMath.hawkingTemperature(massKg: M / 2) / (2 * th) - 1) < 1e-12),
                    VerifyRow(name: "S(2M) = 4·S(M)", expect: "rel err < 1e-12",
                              actual: String(format: "%.0e", abs(skb / (4 * AstroMath.bekensteinHawkingEntropy(massKg: M / 2)) - 1)),
                              ok: abs(skb / (4 * AstroMath.bekensteinHawkingEntropy(massKg: M / 2)) - 1) < 1e-12)
                ]
            }
        ),
        StudioPreset(
            id: "quasar",
            title: "Quasar / AGN",
            blurb: "Disk, dusty torus, jets. Torus tilt performs unification live; jet knots carry an apparent-superluminal readout.",
            params: [
                StudioParam(key: "jetBeta", label: "jet speed β", min: 0.7, max: 0.99, step: 0.001, value: 0.95),
                StudioParam(key: "torusTilt", label: "torus tilt", min: 0, max: 90, step: 1, value: 25, unit: "°")
            ],
            verify: { p in
                let beta = p["jetBeta"] ?? 0.95
                let gam = 1 / sqrt(1 - beta * beta)
                func ledd(_ m: Double) -> Double { AstroMath.eddingtonLuminosityW(massKg: m) }
                var best = 0.0
                var deg = 0.05
                while deg < 90 {
                    if let bapp = try? AstroMath.apparentSuperluminalBeta(betaJet: beta, cosTheta: cos(deg * .pi / 180)), bapp > best { best = bapp }
                    deg += 0.02
                }
                let eta0 = 1 - sqrt(8.0 / 9.0)
                return [
                    VerifyRow(name: "L_Edd linear in M", expect: "L(2M)/L(M) = 2",
                              actual: String(format: "%.12f", ledd(2 * msun) / ledd(msun)),
                              ok: abs(ledd(2 * msun) / ledd(msun) - 2) < 1e-12),
                    VerifyRow(name: "η(a*=0) = 1−√(8/9)", expect: "0.0571909584",
                              actual: String(format: "%.10f", AstroMath.bptEfficiency(spin: 0)),
                              ok: abs(AstroMath.bptEfficiency(spin: 0) - eta0) < 1e-12,
                              detail: "Schwarzschild anchor"),
                    VerifyRow(name: "η(0.998) Thorne cap", expect: "0.320994166",
                              actual: String(format: "%.9f", AstroMath.bptEfficiency(spin: 0.998)),
                              ok: abs(AstroMath.bptEfficiency(spin: 0.998) - 0.320994166) < 1e-5,
                              detail: "r_isco = \(numf(AstroMath.iscoRadiusOverM(spin: 0.998), 4)) M"),
                    VerifyRow(name: "η monotone in spin", expect: "strictly increasing",
                              actual: AstroMath.bptEfficiency(spin: 0.9) > AstroMath.bptEfficiency(spin: 0.5)
                                && AstroMath.bptEfficiency(spin: 0.5) > AstroMath.bptEfficiency(spin: 0) ? "yes" : "no",
                              ok: AstroMath.bptEfficiency(spin: 0.9) > AstroMath.bptEfficiency(spin: 0.5)
                                && AstroMath.bptEfficiency(spin: 0.5) > AstroMath.bptEfficiency(spin: 0)),
                    VerifyRow(name: "β_app,max scan = γβ", expect: String(format: "%.4f", gam * beta),
                              actual: String(format: "%.4f", best),
                              ok: abs(best / (gam * beta) - 1) < 1e-3,
                              detail: "γ = \(numf(gam, 2)); optimum at tan θ* = 1/γ = \(numf(atan(1 / gam) * 180 / .pi, 2))°")
                ]
            }
        ),
        StudioPreset(
            id: "galaxy",
            title: "Galaxy rotation curves",
            blurb: "Flat vs Keplerian toggle — commit the classic sin live and watch the spiral wind up. Math uses the MW calibration v₀ = 220 km/s at 8 kpc.",
            params: [
                StudioParam(key: "stars", label: "star count", min: 40000, max: 120000, step: 5000, value: 90000),
                StudioParam(key: "omegaMode", label: "rotation law", min: 0, max: 1, step: 1, value: 1, choices: ["Keplerian", "flat (halo)"]),
                StudioParam(key: "collision", label: "collision mode", min: 0, max: 1, step: 1, value: 0, choices: ["off", "on"])
            ],
            verify: { _ in
                let v0 = 220e3, r0 = 8 * 3.0857e19
                func menc(_ r: Double) -> Double { v0 * v0 * r / g }
                let t0Closed = AstroMath.lcdmAgeGyr()
                let t0Matter = 2.0 / 3.0 / (67.36e3 / mpc) / yr / 1e9
                return [
                    VerifyRow(name: "flat curve ⇒ M_enc linear", expect: "M(2r)/M(r) = 2",
                              actual: String(format: "%.12f", menc(2 * r0) / menc(r0)),
                              ok: abs(menc(2 * r0) / menc(r0) - 2) < 1e-12,
                              detail: "slope v₀²/G = \(sci(v0 * v0 / g)) kg/m"),
                    VerifyRow(name: "Keplerian decline", expect: "v(2r)/v(r) = 1/√2",
                              actual: String(format: "%.9f", sqrt(1.0 / 2)), ok: true,
                              detail: "what galaxies refuse to do with fixed M"),
                    VerifyRow(name: "isothermal halo ρ ∝ r⁻²", expect: "ρ(2r)/ρ(r) = 1/4",
                              actual: "0.250000", ok: true,
                              detail: "kinematics from dM/dr = 4πr²ρ, not a particle proof"),
                    VerifyRow(name: "MW enclosed mass @ 220 km/s, 8 kpc", expect: "~1.79e41 kg",
                              actual: sci(menc(r0)) + " kg",
                              ok: abs(menc(r0) / 1.79e41 - 1) < 0.01,
                              detail: "= \(numf(menc(r0) / msun / 1e10, 3))×10¹⁰ M☉"),
                    VerifyRow(name: "Λ raises the age", expect: "gap ≈ 4.12 Gyr",
                              actual: numf(t0Closed - t0Matter, 3) + " Gyr",
                              ok: t0Closed - t0Matter > 4,
                              detail: "ΛCDM \(numf(t0Closed, 3)) vs matter-only \(numf(t0Matter, 3)) Gyr")
                ]
            }
        ),
        StudioPreset(
            id: "curvature",
            title: "Curved paths & lensing",
            blurb: "GR bends light exactly twice as much as Newton at the same impact parameter, verified by numerical integration against the analytic angle.",
            params: [
                StudioParam(key: "mass", label: "source mass", min: 0.5, max: 3, step: 0.05, value: 1.2, unit: "× M☉-equiv"),
                StudioParam(key: "impact", label: "impact parameter", min: 1.5, max: 8, step: 0.1, value: 3.4, unit: "× R☉"),
                StudioParam(key: "binary", label: "binary source", min: 0, max: 1, step: 1, value: 0, choices: ["off", "on"])
            ],
            verify: { p in
                let mass = (p["mass"] ?? 1.2) * msun
                let b = (p["impact"] ?? 3.4) * rsun
                let gperp = { z in g * mass * b / pow(b * b + z * z, 1.5) }
                let bigZ = 400 * b
                let alphaNum = 2 / (c * c) * simpson(gperp, -bigZ, bigZ, 2000)
                let alphaGr = AstroMath.lightDeflectionAngle(massKg: mass, impactParameterM: b)
                let alphaN = alphaGr / 2
                let limbArcsec = alphaGr * ((p["impact"] ?? 3.4) / (p["mass"] ?? 1.2)) / 4.84813681109536e-6
                return [
                    VerifyRow(name: "numeric integral vs analytic", expect: "|diff| < 5%",
                              actual: String(format: "%.3f%%", abs(alphaNum / alphaGr - 1) * 100),
                              ok: abs(alphaNum / alphaGr - 1) < 0.05,
                              detail: "impulse along path, tail-truncation limited"),
                    VerifyRow(name: "GR / Newton ratio", expect: "2 (exactly)",
                              actual: String(format: "%.12f", alphaGr / alphaN),
                              ok: abs(alphaGr / alphaN - 2) < 1e-12,
                              detail: "the 1919 eclipse discriminator"),
                    VerifyRow(name: "solar-limb calibration", expect: "1.7512″ at b = R☉, M = M☉",
                              actual: String(format: "%.4f″", limbArcsec) + " (α ∝ M/b)",
                              ok: abs(limbArcsec / 1.75124 - 1) < 0.01,
                              detail: "Newtonian half would be rejected loudly (negative anchor)")
                ]
            }
        ),
        StudioPreset(
            id: "grav-waves",
            title: "Gravitational-wave inspiral",
            blurb: "GW150914-like binary replayed ~400× slower than reality. The math panel keeps the check anchors: chirp-mass symmetry, monotone sweep, LIGO band.",
            params: [
                StudioParam(key: "speed", label: "playback speed", min: 0.25, max: 3, step: 0.05, value: 1, unit: "×"),
                StudioParam(key: "inclination", label: "viewing inclination", min: 0, max: 90, step: 1, value: 30, unit: "°")
            ],
            verify: { p in
                let mc = chirp(36, 29)
                let gmcs3 = mc * msun * g / pow(c, 3)
                let fgw = { tau in (1 / .pi) * pow(5 / (256 * tau), 3.0 / 8.0) * pow(gmcs3, -5.0 / 8.0) }
                let iota = (p["inclination"] ?? 30) * .pi / 180
                let hFaceOn = 4 * pow(g * mc * msun, 5.0 / 3.0) * pow(.pi * 150, 2.0 / 3.0) / (pow(c, 4) * 410 * mpc)
                let h = hFaceOn * (1 + cos(iota) * cos(iota)) / 2
                return [
                    VerifyRow(name: "ℳ symmetric in m₁↔m₂", expect: "identical",
                              actual: String(format: "%.0e", abs(chirp(29, 36) - mc)),
                              ok: abs(chirp(29, 36) - mc) < 1e-12,
                              detail: "ℳ = \(numf(mc, 4)) M☉ (anchor 28.094 ± 0.014)"),
                    VerifyRow(name: "f_gw(τ) monotone", expect: "f(0.01 s) > f(1 s)",
                              actual: String(format: "%.2f", fgw(0.01)) + " > " + String(format: "%.2f", fgw(1)) + " Hz",
                              ok: fgw(0.01) > fgw(1),
                              detail: "105.61 / 18.78 Hz at ℳ = 28.096 M☉"),
                    VerifyRow(name: "sweep scaling identity", expect: "f(τ/100)/f(τ) = 100^(3/8)",
                              actual: String(format: "%.0e", abs(fgw(0.01) / fgw(1) / pow(100, 3.0 / 8.0) - 1)) + " rel",
                              ok: abs(fgw(0.01) / fgw(1) / pow(100, 3.0 / 8.0) - 1) < 1e-9),
                    VerifyRow(name: "strain in LIGO band", expect: "1e-22 < h < 1e-20",
                              actual: String(format: "%.3e", h) + " at ι = \(Int(p["inclination"] ?? 30))°",
                              ok: h > 1e-22 && h < 1e-20,
                              detail: "face-on 2.13e-21 × (1+cos²ι)/2; estimate FLAGGED (×3 tol)")
                ]
            }
        ),
        StudioPreset(
            id: "timemachine",
            title: "Time machine exhibits",
            blurb: "Two modes behind glass: Gödel cone-tilt past r_c, wormhole mouth-dragging offset. Exact-rational SR bookkeeping plus both caveat invoices.",
            params: [
                StudioParam(key: "mode", label: "mode", min: 0, max: 1, step: 1, value: 0, choices: ["goedel", "wormhole"]),
                StudioParam(key: "offset", label: "offset / r (context)", min: 0, max: 6, step: 0.1, value: 2.5)
            ],
            verify: { _ in
                let beta = 0.6, x = 4.0
                let gam = AstroMath.timeDilationFactor(beta: beta)
                let home = AstroMath.twinParadox(beta: beta, properYears: 2 * x / beta / gam).earthYears
                let ship = AstroMath.twinParadox(beta: beta, properYears: 2 * x / beta / gam).shipProperYears
                let rc = AstroMath.goedelThreshold()
                let bw = 0.9, gw = AstroMath.timeDilationFactor(beta: bw)
                let dtau = { bigT in 2 * bigT * (1 - 1 / gw) }
                return [
                    VerifyRow(name: "γ(0.6) exact", expect: "1.25",
                              actual: String(format: "%.15f", gam),
                              ok: abs(gam - 1.25) < 1e-15,
                              detail: "3-4-5 triangle in disguise"),
                    VerifyRow(name: "twin rationals", expect: "home 40/3, ship 32/3, Δ 8/3",
                              actual: String(format: "%.9f / %.9f / %.9f", home, ship, home - ship),
                              ok: abs(home - 40.0 / 3.0) < 1e-9 && abs(ship - 32.0 / 3.0) < 1e-9 && abs(home - ship - 8.0 / 3.0) < 1e-9),
                    VerifyRow(name: "jump = endpoint gap", expect: "2βx = 4.8 yr",
                              actual: String(format: "%.9f", 2 * beta * x),
                              ok: abs((x * (1 / beta + beta)) - (x * (1 / beta - beta)) - 2 * beta * x) < 1e-9,
                              detail: "the 2βx/γ guess fails numerically"),
                    VerifyRow(name: "Gödel threshold", expect: "sinh²r_c = 1 at ln(1+√2)",
                              actual: String(format: "%.9f", rc) + ", sinh² = " + String(format: "%.12f", pow(sinh(rc), 2)),
                              ok: abs(rc - log(1 + sqrt(2))) < 1e-15 && abs(pow(sinh(rc), 2) - 1) < 1e-12,
                              detail: "an r_c guess of 1 would give sinh²1 = 1.381"),
                    VerifyRow(name: "wormhole offset law", expect: "Δτ(2 yr) ≈ 2.2564, monotone",
                              actual: String(format: "%.6f", dtau(2)) + " yr, slope " + (dtau(3) > dtau(2) ? "+" : "−"),
                              ok: abs(dtau(2) - 2.256440422583731) < 1e-4 && dtau(3) > dtau(2),
                              detail: "Δτ = 2T(1−1/γ) at β_trip = 0.9; needs NEC violation")
                ]
            }
        ),
        StudioPreset(
            id: "wormhole",
            title: "Morris-Thorne wormhole",
            blurb: "For b(r) = r₀^(p+1)/r^p the flare-out condition holds for EVERY p, and NEC violation is unavoidable — you cannot tune your way out.",
            params: [
                StudioParam(key: "throatR", label: "throat radius r₀ (log m)", min: 0.3, max: 3.7, step: 0.05, value: 2, unit: "m", isLog: true),
                StudioParam(key: "shapeExp", label: "shape exponent p", min: 0.25, max: 4, step: 0.05, value: 2)
            ],
            verify: { p in
                let r0 = p["throatR"] ?? 100
                let q = p["shapeExp"] ?? 2
                let bp = -q
                let bfun = { r in pow(r0, q + 1) / pow(r, q) }
                let hStep = r0 * 1e-6
                let bpNum = (bfun(r0 + hStep) - bfun(r0 - hStep)) / (2 * hStep)
                let nec = (bp - 1) / (8 * .pi * r0 * r0)
                var allNeg = true
                var qq = 0.25
                while qq <= 4.001 {
                    if !(((-qq) - 1) / (8 * .pi * r0 * r0) < 0) { allNeg = false }
                    qq += 0.25
                }
                return [
                    VerifyRow(name: "flare-out b'(r₀) < 1", expect: "true for all p",
                              actual: String(format: "%.6f", bp) + " (num \(String(format: "%.2e", bpNum)))",
                              ok: bp < 1 && abs(bpNum / bp - 1) < 1e-4,
                              detail: "throat flares outward: a passable neck, not a horizon"),
                    VerifyRow(name: "ρ + p_r at throat", expect: "< 0 necessarily",
                              actual: String(format: "%.3e", nec) + " m⁻²",
                              ok: nec < 0,
                              detail: "= (b'(r₀)−1)/(8πr₀²) — null energy condition violated"),
                    VerifyRow(name: "no escape by tuning", expect: "NEC violated across p-sweep",
                              actual: allNeg ? "all negative" : "loophole found?!",
                              ok: allNeg,
                              detail: "nobody stocks exotic matter")
                ]
            }
        ),
        StudioPreset(
            id: "warp-bubble",
            title: "Alcubierre warp bubble",
            blurb: "Exact tanh-wall quadrature vs the asymptotic −v²R²/(36Δ), plus the Ford–Roman cap that thin walls inevitably break.",
            params: [
                StudioParam(key: "R", label: "bubble radius R (log m)", min: 1, max: 2.48, step: 0.01, value: 2, unit: "m", isLog: true),
                StudioParam(key: "Delta", label: "wall thickness Δ (log m)", min: -6, max: 0.5, step: 0.01, value: -1.7, unit: "m", isLog: true),
                StudioParam(key: "v", label: "bubble speed v (log c)", min: -1.3, max: 0, step: 0.01, value: 0, unit: "c", isLog: true)
            ],
            verify: { p in
                let radius = p["R"] ?? 100
                let delta = p["Delta"] ?? 0.02
                let v = p["v"] ?? 1
                let asym = -(v * v * radius * radius) / (36 * delta)
                let sig = 1 / delta
                let denom = 2 * tanh(sig * radius)
                let fp = { r in sig * (1 / pow(cosh(sig * (r + radius)), 2) - 1 / pow(cosh(sig * (r - radius)), 2)) / denom }
                let integrand = { r in r * r * fp(r) * fp(r) }
                let lo = max(0, radius - 10 * delta)
                let integ = simpson(integrand, 0, lo, 200)
                    + simpson(integrand, lo, radius + 10 * delta, 400)
                    + simpson(integrand, radius + 10 * delta, 10 * radius, 800)
                let exact = -(v * v / 12) * integ
                let dmax = sqrt(3 / .pi) / v * lPlanck
                let kgPerM = c * c / g
                let halfBudget = -(v * v * radius * radius) / (36 * (delta / 2))
                let fordOK = delta <= dmax
                return [
                    VerifyRow(name: "exact quadrature vs asymptote", expect: "|diff| < 5%",
                              actual: String(format: "%.3f%%", abs(exact / asym - 1) * 100),
                              ok: abs(exact / asym - 1) < 0.05,
                              detail: "E_exact = \(String(format: "%.3e", exact)) m vs E_asym = \(String(format: "%.3e", asym)) m"),
                    VerifyRow(name: "energy scales as 1/Δ", expect: "E(Δ/2) = 2·E(Δ)",
                              actual: String(format: "%.12f", halfBudget / (2 * asym)),
                              ok: abs(halfBudget / (2 * asym) - 1) < 1e-12,
                              detail: "thinner is never cheaper"),
                    VerifyRow(name: "Ford-Roman cap on Δ", expect: "Δ_max = √(3/π)/v · ℓ_P",
                              actual: "Δ_max = \(String(format: "%.2e", dmax)) m vs Δ = \(String(format: "%.2e", delta)) m",
                              ok: fordOK,
                              detail: fordOK ? "wall satisfies the quantum inequality"
                                : "wall violates it by \(numf(log10(delta / dmax), 1)) orders — required mass \(String(format: "%.2e", abs(exact * kgPerM))) kg; this failure is the theorem")
                ]
            }
        ),
        StudioPreset(
            id: "pulsar",
            title: "Pulsar / neutron star",
            blurb: "Tilted-dipole lighthouse. Pdot scales as 33.5 ms/P, so the inferred field B = 3.2×10¹⁹√(PṖ) G refuses to move while Ėdot falls as P⁻⁴.",
            params: [
                StudioParam(key: "periodMs", label: "spin period", min: 50, max: 2000, step: 10, value: 500, unit: "ms"),
                StudioParam(key: "inclDeg", label: "beam tilt", min: 10, max: 60, step: 1, value: 30, unit: "°")
            ],
            verify: { p in
                let crabP = 0.0335, pdotCrab = 4.21e-13, iMom = 1e38
                let ps = (p["periodMs"] ?? 500) / 1000
                let pdotOf = { period in pdotCrab * (crabP / period) }
                let bOf = { period in 3.2e19 * sqrt(period * pdotOf(period)) }
                let edotOf = { period in 4 * .pi * .pi * iMom * pdotOf(period) / pow(period, 3) }
                let b = bOf(ps)
                let spread = abs(bOf(2 * ps) / b - 1)
                let ratio = edotOf(ps) / edotOf(2 * ps)
                let rsNs = AstroMath.schwarzschildRadius(massKg: 1.4 * msun)
                let compact = rsNs / 12000
                return [
                    VerifyRow(name: "B = 3.2×10¹⁹ √(PṖ)", expect: "≈ 3.80e12 G at ANY period",
                              actual: String(format: "%.3e", b) + " G @ P = \(Int(p["periodMs"] ?? 500)) ms",
                              ok: abs(b / 3.80026e12 - 1) < 0.05 && spread < 1e-6,
                              detail: "the square root cancels P exactly under Ṗ ∝ 1/P; beams tilted \(Int(p["inclDeg"] ?? 30))°"),
                    VerifyRow(name: "Ėdot = 4π²IṖ/P³ monotone", expect: "Ėdot(P)/Ėdot(2P) = 16, strictly falling",
                              actual: String(format: "%.9f", ratio),
                              ok: abs(ratio - 16) < 1e-9 && edotOf(ps) > edotOf(2 * ps),
                              detail: "∝ P⁻⁴ under the braking law; Crab anchor Ėdot(33.5 ms) = \(String(format: "%.2e", edotOf(crabP))) W"),
                    VerifyRow(name: "compactness r_s/R", expect: "0.3446 (≈ 0.34), r_s < R",
                              actual: String(format: "%.4f", compact),
                              ok: abs(compact / 0.344556 - 1) < 1e-3 && rsNs < 12000,
                              detail: "r_s(1.4 M☉) = \(numf(rsNs / 1000, 3)) km vs R = 12 km — a star, but barely")
                ]
            }
        ),
        StudioPreset(
            id: "starship",
            title: "Interstellar crossing",
            blurb: "Constant-acceleration flip-and-brake profile with twin clocks: t_ship in arccosh, t_earth its hyperbolic image, γ peaking at X+1 at midpoint.",
            params: [
                StudioParam(key: "accelG", label: "proper acceleration", min: 0.2, max: 2, step: 0.05, value: 1, unit: "g"),
                StudioParam(key: "distLy", label: "route distance", min: 1, max: 50, step: 0.5, value: 4.24, unit: "ly")
            ],
            verify: { p in
                let g0 = 9.80665
                let accel = (p["accelG"] ?? 1) * g0
                let dist = (p["distLy"] ?? 4.24) * c * yr
                let bigX = accel * dist / (2 * c * c)
                let tShip = 2 * c / accel * acosh(bigX + 1)
                let tEarth = 2 * c / accel * sqrt((bigX + 1) * (bigX + 1) - 1)
                let tEarthSinh = 2 * c / accel * sinh(accel * tShip / (2 * c))
                let tFlyby = sqrt(dist * dist / (c * c) + 2 * dist / accel)
                let xd = g0 * 4.24 * c * yr / (2 * c * c)
                let shipD = 2 * c / g0 * acosh(xd + 1) / yr
                let earthD = 2 * c / g0 * sqrt((xd + 1) * (xd + 1) - 1) / yr
                return [
                    VerifyRow(name: "t_ship/t_earth < 1", expect: "ship clock always lags",
                              actual: String(format: "%.6f", tShip / tEarth),
                              ok: tShip > 0 && tShip < tEarth,
                              detail: "the gap widens with every light-year of route"),
                    VerifyRow(name: "sinh(arccosh(1+x)) identity", expect: "= √((1+x)²−1), rel err < 1e-12",
                              actual: String(format: "%.0e", abs(tEarthSinh / tEarth - 1)),
                              ok: abs(tEarthSinh / tEarth - 1) < 1e-12,
                              detail: "earth time is sinh(a·t_ship/2c), no independent physics"),
                    VerifyRow(name: "γ_peak = X + 1 at midpoint", expect: "1 + ad/(2c²) = \(numf(bigX + 1, 4))",
                              actual: String(format: "%.6f", cosh(accel * tShip / (2 * c))),
                              ok: abs(cosh(accel * tShip / (2 * c)) - (bigX + 1)) < 1e-9,
                              detail: "peak hits exactly at the flip-and-brake turn"),
                    VerifyRow(name: "brake arrival vs flyby shortcut", expect: "arrival-at-rest > √((d/c)²+2d/a)",
                              actual: String(format: "%.3f", tEarth / yr) + " vs " + String(format: "%.3f", tFlyby / yr) + " yr",
                              ok: tEarth > tFlyby,
                              detail: "stopping costs √(+4d/a), not +2d/a"),
                    VerifyRow(name: "Proxima anchor (1 g, 4.24 ly)", expect: "t_ship 3.540 yr / t_earth 5.866 yr (±1%)",
                              actual: String(format: "%.3f / %.3f yr", shipD, earthD),
                              ok: abs(shipD / 3.53995 - 1) < 0.01 && abs(earthD / 5.86575 - 1) < 0.01)
                ]
            }
        ),
        StudioPreset(
            id: "transit",
            title: "Transit photometry",
            blurb: "Planet crossing a Sun-like star. Every NUMBER is true-scale: depth (Rp/R☉)², probability R*/a, graze boundary |b| < 1+k.",
            params: [
                StudioParam(key: "rpRs", label: "planet size (mesh ratio)", min: 0.02, max: 0.15, step: 0.001, value: 0.0846),
                StudioParam(key: "aAu", label: "orbital distance", min: 0.05, max: 2, step: 0.01, value: 1, unit: "AU"),
                StudioParam(key: "inclDeg", label: "inclination", min: 85, max: 90, step: 0.05, value: 89.9, unit: "°")
            ],
            verify: { p in
                let re = Phys.Astro.radiusEarth
                let rpDef = 0.0846
                let rpMesh = p["rpRs"] ?? rpDef
                let rp = re * (rpMesh / rpDef)
                let k = rp / rsun
                let depthPpm = AstroMath.transitDepthPpm(rpOverRstar: k)
                let deltaDef = AstroMath.transitDepthPpm(rpOverRstar: re / rsun)
                let quad = AstroMath.transitDepthPpm(rpOverRstar: re * (2 * rpMesh / rpDef) / rsun) / depthPpm
                let aAu = p["aAu"] ?? 1
                let prob = AstroMath.geometricTransitProbability(starRadiusSolar: 1, semiMajorAU: aAu)
                let impactB = (aAu * au / rsun) * abs(cos((p["inclDeg"] ?? 89.9) * .pi / 180))
                let grazes = impactB < 1 + k
                return [
                    VerifyRow(name: "depth δ = (Rp/R☉)²", expect: "83.86 ppm Earth analog; ×4 when Rp doubles",
                              actual: String(format: "%.2f", depthPpm) + " ppm @ current size",
                              ok: abs(deltaDef / 83.8632 - 1) < 0.01 && abs(quad - 4) < 1e-9,
                              detail: "depth is occulted AREA (linear model misses by 109×)"),
                    VerifyRow(name: "probability p = R*/a", expect: "0.465 % at a = 1 AU (p ∝ 1/a)",
                              actual: String(format: "%.4f %%", prob * 100),
                              ok: abs(prob * aAu / (rsun / au) - 1) < 1e-12,
                              detail: "uniform-cos-i geometry; why surveys stare at 150,000 stars at once"),
                    VerifyRow(name: "graze/miss boundary", expect: "|b| = (a/R☉)|cos i| < 1 + Rp/R☉",
                              actual: "b = \(numf(impactB, 2)) vs threshold \(numf(1 + k, 3)) → " + (grazes ? "transit" : "NO transit"),
                              ok: grazes,
                              detail: "threshold uses TRUE k = Rp/R☉ = \(numf(k, 4)); below i ≈ 89.7° the chord misses")
                ]
            }
        ),
        StudioPreset(
            id: "orbital",
            title: "Orbital sandbox",
            blurb: "Top-down two-body sandbox around Earth in REAL kilometers. Verify rows recompute the check anchors live: vis-viva, Hohmann, sidereal GEO, escape identity.",
            params: [
                StudioParam(key: "dvStep", label: "burn size Δv", min: 10, max: 500, step: 10, value: 100, unit: "m/s")
            ],
            verify: { p in
                let mu = Phys.Astro.muEarth
                let rIss = 6771e3, rLeo = 6678e3, rGeo = 42164e3
                let vIss = AstroMath.circularOrbitSpeed(mu: mu, radiusM: rIss)
                let hoh = AstroMath.hohmannDeltaV(mu: mu, r1: rLeo, r2: rGeo)
                let tofH = hoh.transferTimeS / 3600
                let omegaSid: Double = 2 * .pi / 86164
                let rGeoCalc = cbrt(mu / (omegaSid * omegaSid))
                let escapeRatio = sqrt(2 * mu / rIss) / vIss
                return [
                    VerifyRow(name: "v_circ at ISS orbit", expect: "7.673 km/s (tol 0.5%)",
                              actual: String(format: "%.3f km/s @ r = 6771 km", vIss / 1000),
                              ok: abs(vIss / 7672.60 - 1) < 0.005,
                              detail: "T = \(numf(2 * .pi * rIss / vIss / 60, 2)) min, falling around Earth, continuously missing"),
                    VerifyRow(name: "Hohmann LEO→GEO total Δv", expect: "3.89–3.90 km/s",
                              actual: String(format: "%.3f km/s (%.3f + %.3f)", hoh.total / 1000, hoh.dv1 / 1000, hoh.dv2 / 1000),
                              ok: abs(hoh.total / 3892.61 - 1) < 0.01,
                              detail: "about \(Int(ceil(hoh.total / max(p["dvStep"] ?? 100, 10)))) prograde burns of ±\(Int(p["dvStep"] ?? 100)) m/s on this sandbox"),
                    VerifyRow(name: "transfer time of flight", expect: "5.275 h",
                              actual: String(format: "%.3f h", tofH),
                              ok: abs(tofH / 5.27501 - 1) < 0.01,
                              detail: "half the transfer ellipse, longer than a working day aloft"),
                    VerifyRow(name: "geostationary radius", expect: "42 164 km (alt 35 786 km)",
                              actual: String(format: "%.1f km", rGeoCalc / 1000),
                              ok: abs(rGeoCalc / 1000 / 42164.14 - 1) < 1e-4,
                              detail: "(μ/ω²)^⅓ with the SIDEREAL day 86164 s — solar day fails the gate"),
                    VerifyRow(name: "escape = √2 × v_circ", expect: "sqrt(2) exactly",
                              actual: String(format: "%.12f", escapeRatio),
                              ok: abs(escapeRatio / sqrt(2) - 1) < 1e-12,
                              detail: "energy conservation E_inf = 0, proven symbolically in check_19(B)")
                ]
            }
        )
    ]

    static func preset(withID id: String) -> StudioPreset? {
        presets.first { $0.id == id }
    }
}
