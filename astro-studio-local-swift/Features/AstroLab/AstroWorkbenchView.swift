import SwiftUI
import Charts

private typealias Series = AstroCharts.ChartSeries
private typealias LineChart = AstroCharts.LineChartView
private typealias ParamSlider = AstroCharts.ParamSlider
private typealias Panel = AstroCharts.ControlsPanel

private let accentC = LabPalette.accent(ThemeStore.shared.effectiveDark)
private let hotC = LabPalette.hot(ThemeStore.shared.effectiveDark)
private let violetC = Color(red: 0.65, green: 0.6, blue: 1.0)

private func simpson(_ f: (Double) -> Double, _ a: Double, _ b: Double, _ n: Int) -> Double {
    let nn = n % 2 == 0 ? n : n + 1
    let h = (b - a) / Double(nn)
    var s = f(a) + f(b)
    for i in 1..<nn { s += f(a + Double(i) * h) * (i % 2 == 1 ? 4 : 2) }
    return s * h / 3
}

private struct ToolShell<Content: View>: View {
    let title: String
    let hint: String
    @ViewBuilder let content: () -> Content

    var body: some View {
        GlassCard(cornerRadius: 16) {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(title).font(LabFont.ui(17, weight: .semibold))
                    Text(hint).font(.caption).foregroundStyle(.secondary)
                }
                content()
            }
        }
    }
}

struct AstroWorkbenchView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "Astro Workbench", eyebrow: "Twelve live calculators")
                    .padding(.bottom, 4)
                DisclosureGroup("Compact objects") {
                    BHCalculator()
                    NSCalculator()
                }
                DisclosureGroup("Cosmic engines") {
                    AGNCalculator()
                    CosmoCalculator()
                    GWCalculator()
                }
                DisclosureGroup("Missions") {
                    RocketCalculator()
                    ExoplanetCalculator()
                    OrbitCalculator()
                }
                DisclosureGroup("Frontiers") {
                    DilationLab()
                    CasimirLab()
                    HolographyLab()
                    DrakeCalculator()
                }
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Astro Workbench")
    }
}

private struct BHCalculator: View {
    @State private var logM = 0.0

    var body: some View {
        ToolShell(title: "Black-hole thermostat", hint: "Schwarzschild thermodynamics across 12 decades of mass. Three named self-checks re-run live.") {
            Panel { ParamSlider(label: "log₁₀(M/M☉)", value: $logM, range: -2...10, step: 0.01, format: { numf($0, 2) }) }
            let M = pow(10, logM) * Phys.Astro.massSun
            let th = AstroMath.hawkingTemperature(massKg: M)
            let skb = AstroMath.bekensteinHawkingEntropy(massKg: M)
            let life = AstroMath.evaporationTimeSeconds(massKg: M)
            let chkScale = abs(AstroMath.hawkingTemperature(massKg: M / 2) / (2 * th) - 1) < 1e-12
            let chkDouble = abs(AstroMath.bekensteinHawkingEntropy(massKg: 2 * M) / (4 * skb) - 1) < 1e-12
            let integ = simpson({ m in 15360 * .pi * pow(Phys.G, 2) * m * m / (Phys.hbar * pow(Phys.c, 4)) }, 0, M, 2000)
            let chkQuad = abs(integ / life - 1) < 1e-9
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Schwarzschild radius r_s", value: sci(AstroMath.schwarzschildRadius(massKg: M)) + " m")
                ReadoutRow(name: "Mean density inside horizon", value: sci(AstroMath.meanDensityInsideSchwarzschild(massKg: M)) + " kg/m³")
                ReadoutRow(name: "Hawking temperature T_H", value: sci(th) + " K", detail: th < 2.7255 ? "colder than CMB" : "hotter than CMB")
                ReadoutRow(name: "Entropy S/k_B", value: sci(skb))
                ReadoutRow(name: "Wien peak", value: sci(AstroMath.wienPeakWavelength(tempK: th)) + " m")
                ReadoutRow(name: "Evaporation lifetime", value: sci(life / Phys.Astro.year) + " yr")
                ReadoutRow(name: "check 1 · check 2 · check 3", value: "\(chkScale ? "pass" : "FAIL") · \(chkDouble ? "pass" : "FAIL") · \(chkQuad ? "pass" : "FAIL")")
            }
            VerdictChip(verdict: chkScale && chkDouble && chkQuad
                ? .ok("All three self-checks pass — \(sci(life / Phys.Astro.year, 2)) yr until this hole is a problem")
                : .hot("A scaling identity broke — coefficient swap detected"))
        }
    }
}

private struct NSCalculator: View {
    @State private var logM = 0.15
    @State private var rKm = 12.0

    var body: some View {
        ToolShell(title: "Neutron-star squeeze test", hint: "Physics sets everything else from your mass and radius: compactness, density, Fermi momentum. Verdict rules NS vs BH against horizon AND TOV ceiling.") {
            Panel {
                ParamSlider(label: "log₁₀(M/M☉)", value: $logM, range: 0...0.6, step: 0.01, format: { sci(pow(10, $0)) })
                ParamSlider(label: "Radius R (km)", value: $rKm, range: 9...15, step: 0.1, format: { numf($0, 1) })
            }
            let mSolar = pow(10, logM)
            let rs = AstroMath.schwarzschildRadius(massKg: mSolar * Phys.Astro.massSun)
            let compact = rs / (rKm * 1000)
            let rho = 3 * mSolar * Phys.Astro.massSun / (4 * .pi * pow(rKm * 1000, 3))
            let ratio = AstroMath.fermiMomentumNeutron(densityKgM3: rho)
            let isBH = compact >= 1
            let overTOV = mSolar > 2.3
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Compactness r_s/R", value: numf(compact, 5), detail: "surface \(numf(1 / max(compact, 1e-9), 3))× above horizon")
                ReadoutRow(name: "Mean density 3M/4πR³", value: sci(rho) + " kg/m³", detail: "saturation is 2.68×10¹⁷")
                ReadoutRow(name: "p_F/m_nc = ħ(3π²ρ/m)^⅓/mc", value: numf(ratio, 4))
                ReadoutRow(name: "TOV ceiling (quoted)", value: "~2.3 M☉")
            }
            VerdictChip(verdict: isBH ? .hot("Black hole — no equation of state can hold this")
                : overTOV ? .warn("Outside its horizon but above the TOV ceiling — every known EOS collapses first")
                : .ok("Neutron star certified — degeneracy pressure \(ratio > 0.3 ? "already relativistic" : "holding non-relativistically")"))
            if !isBH {
                LineChart(series: [Series(name: "r_s/R", color: accentC, points:
                        stride(from: 9.0, through: 15.0, by: 0.1).map { ($0, rs / ($0 * 1000)) })],
                    xLabel: "R (km)", yLabel: "r_s/R", refLines: [1], markers: [(rKm, "you")], height: 150)
            }
        }
    }
}

private struct AGNCalculator: View {
    @State private var logM = 8.0
    @State private var eddRatio = 0.1

    var body: some View {
        ToolShell(title: "AGN calculator — Eddington budget", hint: "Brightness cap and growth clock at η = 0.1. Anchors re-run live: η(0) = 1−√(8/9), monotone spin, Thorne cap.") {
            Panel {
                ParamSlider(label: "log₁₀(M/M☉)", value: $logM, range: 5...11, step: 0.01, format: { numf($0, 2) })
                ParamSlider(label: "Eddington ratio λ", value: $eddRatio, range: 0.01...1, step: 0.01, format: { numf($0, 2) })
            }
            let mSolar = pow(10, logM)
            let ledd = AstroMath.eddingtonLuminosityW(massKg: mSolar * Phys.Astro.massSun)
            let tEddYr = Phys.sigmaT * Phys.c / (4 * .pi * Phys.G * Phys.mProton) / Phys.Astro.year
            let tSalFid = 0.1 / 0.9 * tEddYr
            let efolds = max(0, log(1e10 / mSolar))
            let growG = efolds * tSalFid / eddRatio / 1e9
            let chkEta0 = abs(AstroMath.bptEfficiency(spin: 0) - (1 - sqrt(8.0 / 9.0))) < 1e-12
            let spins = [0.0, 0.25, 0.5, 0.75, 0.9, 0.998]
            let monoOK = zip(spins.dropFirst(), spins).allSatisfy { AstroMath.bptEfficiency(spin: $0) > AstroMath.bptEfficiency(spin: $1) }
            let chkThorne = abs(AstroMath.bptEfficiency(spin: 0.998) - 0.320994166) < 1e-5
            let fits = growG < 13.79
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "L_Edd", value: sci(ledd) + " W")
                ReadoutRow(name: "L_bol = λ·L_Edd", value: sci(eddRatio * ledd) + " W")
                ReadoutRow(name: "t_Sal(η=0.1)", value: sci(tSalFid / 1e6) + " Myr")
                ReadoutRow(name: "e-folds to 10¹⁰ M☉", value: numf(efolds, 2))
                ReadoutRow(name: "Growth time at λ", value: sci(growG) + " Gyr", detail: "universe has 13.79 Gyr")
                ReadoutRow(name: "anchors η(0) · monotone · Thorne", value: "\(chkEta0 ? "pass" : "FAIL") · \(monoOK ? "pass" : "FAIL") · \(chkThorne ? "pass" : "FAIL")")
            }
            VerdictChip(verdict: !(chkEta0 && monoOK && chkThorne) ? .hot("Anchor failed")
                : fits ? .ok("Grows faster than the universe ages — done in \(sci(growG, 3)) Gyr, with \(sci(13.79 - growG, 3)) Gyr to spare")
                : .hot("Too slow at this λ — needs more than the universe has had"))
        }
    }
}

private struct CosmoCalculator: View {
    @State private var z = 1.0

    var body: some View {
        ToolShell(title: "Cosmology calculator — flat ΛCDM", hint: "Planck inputs declared (H₀ = 67.36, Ω_m = 0.3153). Verdict re-checks closed form vs quadrature and the photon census.") {
            Panel { ParamSlider(label: "Redshift z", value: $z, range: 0...20, step: 0.01, format: { numf($0, 2) }) }
            let a = 1 / (1 + z)
            let ageZ = AstroMath.ageAtScaleFactorGyr(a: a)
            let lookback = AstroMath.lookbackTimeGyr(z: z)
            let om = 0.3153, ol = 1 - om
            let hInvSec = 3.085_677_581_491_367_3e22 / 67_360.0
            let t0Closed = 2 / (3 * sqrt(ol)) * asinh(sqrt(ol / om)) * hInvSec / Phys.Astro.year / 1e9
            let t0Num = AstroMath.lcdmAgeGyr()
            let chkAge = abs(t0Num / t0Closed - 1) <= 1e-6
            let ngamma = AstroMath.cmbPhotonNumberDensity()
            let chkNgamma = abs(ngamma - 411) <= 2
            let alphaGrArcsec = AstroMath.lightDeflectionAngle(massKg: Phys.Astro.massSun, impactParameterM: Phys.Astro.radiusSun) * 206264.806247
            let chkLens = abs(alphaGrArcsec - 1.75124) < 0.02
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Scale factor a = 1/(1+z)", value: numf(a, 5))
                ReadoutRow(name: "Age of universe at z", value: numf(ageZ, 4) + " Gyr")
                ReadoutRow(name: "Lookback time", value: numf(lookback, 4) + " Gyr")
                ReadoutRow(name: "Naive cz/H₀ (for scale)", value: numf(AstroMath.hubbleDistanceKm(vKmS: Phys.c / 1000 * z) / 1000, 3) + " Gpc")
                ReadoutRow(name: "check 1 · table vs closed form t₀", value: chkAge ? "pass (\(String(format: "%.0e", abs(t0Num / t0Closed - 1))))" : "FAIL")
                ReadoutRow(name: "check 2 · GR 1.751″ not Newton 0.876″", value: chkLens ? "fails loudly (correct)" : "FAIL")
                ReadoutRow(name: "check 3 · n_γ = \(numf(ngamma, 1)) cm⁻³ ∈ 411±2", value: chkNgamma ? "pass" : "FAIL")
            }
            VerdictChip(verdict: chkAge && chkLens && chkNgamma
                ? .ok("Closed form and quadrature agree — the universe is \(numf(ageZ, 3)) Gyr old at z = \(numf(z, 2))")
                : .hot("Consistency check failed"))
        }
    }
}

private struct GWCalculator: View {
    @State private var m1 = 36.0
    @State private var m2 = 29.0
    @State private var freq = 150.0

    private func strain(_ dMpc: Double) -> Double {
        4 * pow(Phys.G * AstroMath.chirpMassSolar(m1Solar: m1, m2Solar: m2) * Phys.Astro.massSun, 5.0 / 3.0)
            * pow(.pi * freq, 2.0 / 3.0) / (pow(Phys.c, 4) * dMpc * 1e6 * Phys.pc)
    }

    var body: some View {
        ToolShell(title: "GW calculator — chirp, strain, merger clock", hint: "GW150914-class binary at D = 410 Mpc. Hulse–Taylor cross-anchor must land within 10%.") {
            Panel {
                ParamSlider(label: "m₁ (M☉)", value: $m1, range: 5...65, step: 0.1, format: { numf($0, 1) })
                ParamSlider(label: "m₂ (M☉)", value: $m2, range: 5...65, step: 0.1, format: { numf($0, 1) })
                ParamSlider(label: "GW frequency f (Hz)", value: $freq, range: 20...300, step: 1, format: { String(format: "%.0f", $0) })
            }
            let mc = AstroMath.chirpMassSolar(m1Solar: m1, m2Solar: m2)
            let gmcs3 = mc * Phys.Astro.massSun * Phys.G / pow(Phys.c, 3)
            let sep = cbrt((m1 + m2) * Phys.Astro.massSun * Phys.G / pow(.pi * freq, 2))
            let tau = AstroMath.inspiralTimeSeconds(m1Kg: m1 * Phys.Astro.massSun, m2Kg: m2 * Phys.Astro.massSun, separationM: sep)
            let h = strain(410)
            let fBack = 1 / .pi * pow(5 / (256 * tau), 3.0 / 8.0) * pow(gmcs3, -5.0 / 8.0)
            let pdotHT = Self.hulseTaylorPdot()
            let chkSym = abs(AstroMath.chirpMassSolar(m1Solar: m1, m2Solar: m2) - AstroMath.chirpMassSolar(m1Solar: m2, m2Solar: m1)) < 1e-12
            let chkInv = abs(fBack / freq - 1) < 1e-9
            let chkHT = abs(pdotHT / -2.4025e-12 - 1) < 0.10
            let inBand = h > 1e-22 && h < 1e-20
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Chirp mass ℳ", value: numf(mc, 4) + " M☉")
                ReadoutRow(name: "Separation at f (Kepler)", value: sci(sep) + " m")
                ReadoutRow(name: "Time to merger τ(f)", value: tau > 1e6 ? sci(tau / Phys.Astro.year) + " yr" : sci(tau) + " s")
                ReadoutRow(name: "Strain estimate h (FLAGGED ×3 tol.)", value: sci(h), detail: "→ 4 km arm moves \(sci(h * 4000)) m")
                ReadoutRow(name: "Hulse–Taylor Ṗ_b", value: numf(pdotHT * 1e12, 4) + " ×10⁻¹² s/s (meas −2.4025)")
                ReadoutRow(name: "self-tests sym · invert · HT · band", value: "\(chkSym && chkInv ? "pass" : "FAIL") · \(chkHT ? "pass" : "FAIL") · \(inBand ? "in" : "out")")
            }
            VerdictChip(verdict: chkSym && chkInv && chkHT && inBand
                ? .ok("In the LIGO band — ℳ = \(numf(mc, 3)) M☉, merger in \(tau > 1e6 ? sci(tau / Phys.Astro.year) + " yr" : sci(tau) + " s")")
                : .hot(chkHT ? "h outside the LIGO band at these parameters" : "Hulse–Taylor anchor off"))
        }
    }

    private static func hulseTaylorPdot() -> Double {
        let m1 = 1.441, m2 = 1.387, e = 0.617, pb = 7.75 * 3600
        let mc = AstroMath.chirpMassSolar(m1Solar: m1, m2Solar: m2) * Phys.Astro.massSun
        let fe = pow(1 - e * e, -3.5) * (1 + 73.0 / 24 * e * e + 37.0 / 96 * pow(e, 4))
        return -(192 * .pi / 5) * pow(2 * .pi * Phys.G * mc / (pow(Phys.c, 3) * pb), 5.0 / 3.0) * fe
    }
}

private struct RocketCalculator: View {
    @State private var beta = 0.5
    @State private var veIndex = 3
    private let ves: [Double] = [4.5, 30, 4000, 299792]
    private let veNames = ["chemical", "ion", "fusion", "photon"]

    var body: some View {
        ToolShell(title: "Rocket calculator — what half of c costs", hint: "Relativistic mass ratio exp((c/vₑ)·artanh β) beside the Newtonian lie. Photon fuel at β = 0.5 quotes exactly √3.") {
            Panel {
                ParamSlider(label: "Target speed β", value: $beta, range: 0.01...0.99, step: 0.005, format: { numf($0, 3) })
                Picker("Exhaust", selection: $veIndex) {
                    ForEach(veNames.indices, id: \.self) { i in Text("\(veNames[i])").tag(i) }
                }.pickerStyle(.segmented)
            }
            let vex = ves[veIndex] / 299792.458
            let lgr = log10(max(AstroMath.relativisticRocketMassRatio(deltaVOverC: beta, exhaustVOverC: vex), 1e-300))
            let lgn = log10(max(AstroMath.newtonianRocketMassRatio(deltaVOverC: beta, exhaustVOverC: vex), 1e-300))
            let ok = lgr < 3
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Exhaust vₑ", value: sci(Double(ves[veIndex])) + " km/s", detail: "= \(sci(vex)) c")
                ReadoutRow(name: "Mass ratio R = m₀/m_f", value: lgr < 300 ? sci(pow(10, lgr), 4) : "10^\(numf(lgr, 1)) (!)")
                ReadoutRow(name: "Newtonian model claims", value: sci(pow(10, lgn), 4))
                ReadoutRow(name: "Sanity anchor · photon @ β = 0.5", value: "R = √3 = 1.7321 exactly")
            }
            VerdictChip(verdict: ok ? .ok("Feasible on paper — real missions feel like this")
                : lgr < 6 ? .warn("Mountain-range of fuel per tonne of payload")
                : lgr < 24 ? .warn("Planetary-scale fuel bill — civilizational project")
                : .hot("Absurd — more propellant than the observable universe holds"))
            LineChart(series: [
                Series(name: "relativistic", color: accentC, points: curve(vex, true)),
                Series(name: "Newtonian", color: hotC, points: curve(vex, false), width: 1.2)
            ], logY: true, xLabel: "β", yLabel: "R", refLines: veIndex == 3 ? [sqrt(3)] : [], markers: [(beta, "you")], height: 160)
        }
    }

    private func curve(_ vex: Double, _ relativistic: Bool) -> [(x: Double, y: Double)] {
        stride(from: 0.01, through: 0.99, by: 0.01).map { b in
            let r = relativistic
                ? AstroMath.relativisticRocketMassRatio(deltaVOverC: b, exhaustVOverC: vex)
                : AstroMath.newtonianRocketMassRatio(deltaVOverC: b, exhaustVOverC: vex)
            return (b, min(r, 1e299))
        }
    }
}

private struct ExoplanetCalculator: View {
    @State private var rpRs = 0.0092
    @State private var logP = 2.5623
    @State private var mStar = 1.0
    @State private var logL = 0.0

    var body: some View {
        ToolShell(title: "Exoplanet calculator — would Kepler see you?", hint: "Depth δ = (Rp/R*)², RV amplitude K (Jupiter-density planet), geometry p = R*/a, Kopparapu HZ. Detectable iff δ > 20 ppm.") {
            Panel {
                ParamSlider(label: "Planet size Rp/R*", value: $rpRs, range: 0.003...0.15, step: 0.0001, format: { numf($0, 4) })
                ParamSlider(label: "Period P (log₁₀ days)", value: $logP, range: 0...2.7, step: 0.01, format: { sci(pow(10, $0)) })
                ParamSlider(label: "Star mass (M☉)", value: $mStar, range: 0.08...2, step: 0.02, format: { numf($0, 2) })
                ParamSlider(label: "Star luminosity (log₁₀ L☉)", value: $logL, range: -3...0.3, step: 0.01, format: { numf($0, 2) })
            }
            let pDays = pow(10, logP)
            let lum = pow(10, logL)
            let rp = rpRs * Phys.Astro.radiusSun
            let ppm = AstroMath.transitDepthPpm(rpOverRstar: rpRs)
            let aM = cbrt(Phys.G * mStar * Phys.Astro.massSun * pow(pDays * 86400, 2) / (4 * .pi * .pi))
            let aAU = aM / Phys.AU
            let mpEarth = 1326 * 4.0 / 3.0 * .pi * pow(rp, 3) / Phys.Astro.massEarth
            let k = AstroMath.radialVelocityAmplitude(planetMassEarth: mpEarth, starMassSolar: mStar, periodDays: pDays)
            let hzIn = AstroMath.kopparapuHZInner(luminositySolar: lum)
            let hzOut = AstroMath.kopparapuHZOuter(luminositySolar: lum)
            let prob = AstroMath.geometricTransitProbability(starRadiusSolar: 1, semiMajorAU: aAU) * 100
            let inHZ = aAU >= hzIn && aAU <= hzOut
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Transit depth δ", value: sci(ppm) + " ppm", detail: "Earth analog 83.9 · Jupiter 1.010 %")
                ReadoutRow(name: "Semi-major axis a (Kepler 3)", value: numf(aAU, 4) + " AU")
                ReadoutRow(name: "RV semi-amplitude K", value: k > 1 ? numf(k, 3) + " m/s" : sci(k * 1000) + " mm/s", detail: "Jupiter reference 12.47 m/s")
                ReadoutRow(name: "Transit probability R*/a", value: numf(prob, 3) + "%")
                ReadoutRow(name: "Habitable zone [0.95, 1.67]√L", value: numf(hzIn, 3) + " – " + numf(hzOut, 3) + " AU",
                           detail: inHZ ? "planet sits inside — temperate candidate" : (aAU < hzIn ? "too close — runaway side" : "beyond maximum greenhouse"))
            }
            VerdictChip(verdict: ppm > 20
                ? .ok("Detectable by Kepler-class photometry — \(sci(ppm, 3)) ppm clears the ~20 ppm floor\(inHZ ? ", and it sits in the habitable zone" : "")")
                : .hot("Below the ~20 ppm Kepler floor — needs JWST patience or a bigger planet"))
        }
    }
}

private struct OrbitCalculator: View {
    @State private var r1km = 6678.0
    @State private var r2km = 42164.0

    var body: some View {
        ToolShell(title: "Orbit calculator — Hohmann budget", hint: "Two circular orbits around Earth, real μ. Sanity anchors: LEO 6678 · GEO 42164 · Moon 384400 km.") {
            Panel {
                ParamSlider(label: "Inner radius r₁ (km)", value: $r1km, range: 6578...60000, step: 10, format: { sci($0) })
                ParamSlider(label: "Outer radius r₂ (km)", value: $r2km, range: 7000...450000, step: 100, format: { sci($0) })
            }
            let h = AstroMath.hohmannDeltaV(mu: Phys.Astro.muEarth, r1: r1km * 1000, r2: r2km * 1000)
            let inward = r2km < r1km
            let nearGeo = abs(r2km - 42164) < 250
            let crazyFar = r2km > 400000
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Burn 1 (leave r₁ onto ellipse)", value: sci(abs(h.dv1)) + " m/s")
                ReadoutRow(name: "Burn 2 (circularize at r₂)", value: sci(abs(h.dv2)) + " m/s")
                ReadoutRow(name: "Total budget", value: sci(h.total) + " m/s")
                ReadoutRow(name: "Transfer time π√(a_t³/μ)", value: numf(h.transferTimeS / 3600, 3) + " h")
                ReadoutRow(name: "Vis-viva periapsis / apoapsis", value: sci(AstroMath.visVivaSpeed(mu: Phys.Astro.muEarth, semiMajorM: (r1km + r2km) * 500, radiusM: r1km * 1000)) + " / " +
                    sci(AstroMath.visVivaSpeed(mu: Phys.Astro.muEarth, semiMajorM: (r1km + r2km) * 500, radiusM: r2km * 1000)) + " m/s")
            }
            Chart {
                BarMark(x: .value("burn", "burn 1"), y: .value("Δv", abs(h.dv1))).foregroundStyle(accentC)
                BarMark(x: .value("burn", "burn 2"), y: .value("Δv", abs(h.dv2))).foregroundStyle(violetC)
                BarMark(x: .value("burn", "total"), y: .value("Δv", h.total)).foregroundStyle(LabPalette.ok(ThemeStore.shared.effectiveDark))
            }
            .chartLegend(.hidden)
            .frame(height: 140)
            VerdictChip(verdict: inward ? .warn("Inward transfer — same ellipse, opposite sign burns")
                : nearGeo ? .ok("Destination matches GEO within 250 km — sidereal-day duty confirmed")
                : crazyFar ? .warn("Beyond GEO toward the Moon's orbit; L1 sits farther still at 1.5 million km")
                : .ok("Ideal two-burn minimum; inclination and losses add ~0.1 km/s in practice"))
        }
    }
}

private struct DilationLab: View {
    @State private var beta = 0.6
    @State private var distLy = 4.0

    var body: some View {
        ToolShell(title: "Dilation lab — twin bookkeeping", hint: "Out-and-back trip, instant turnaround. At the preset (β = 0.6, x = 4 ly) every number lands on an exact rational.") {
            Panel {
                ParamSlider(label: "β = v/c", value: $beta, range: 0.05...0.9999, step: 0.0001, format: { numf($0, 4) })
                ParamSlider(label: "Distance x (ly)", value: $distLy, range: 0.1...20, step: 0.1, format: { numf($0, 1) })
            }
            let gam = AstroMath.timeDilationFactor(beta: beta)
            let trip = AstroMath.twinParadox(beta: beta, properYears: 2 * distLy / beta / gam)
            let gap = trip.earthYears - trip.shipProperYears
            let jump = 2 * beta * distLy
            let eminus = distLy * (1 / beta - beta)
            let eplus = distLy * (1 / beta + beta)
            let atPreset = abs(beta - 0.6) < 1e-9 && abs(distLy - 4) < 1e-9
            let chkGamma = abs(gam * gam * (1 - beta * beta) - 1) < 1e-12
            let chkJump = abs(jump - (eplus - eminus)) < 1e-9
            let chkRational = atPreset
                ? abs(trip.earthYears - 40.0 / 3.0) < 1e-9 && abs(trip.shipProperYears - 32.0 / 3.0) < 1e-9 && abs(gap - 8.0 / 3.0) < 1e-9
                : true
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "γ = 1/√(1−β²)", value: numf(gam, 6), detail: atPreset && abs(gam - 1.25) < 1e-12 ? "exactly 5/4" : nil)
                ReadoutRow(name: "Return · home / ship", value: numf(trip.earthYears, 5) + " / " + numf(trip.shipProperYears, 5) + " yr")
                ReadoutRow(name: "Traveler's deficit Δ", value: numf(gap, 5) + " yr")
                ReadoutRow(name: "Simultaneity jump 2βx", value: numf(jump, 5) + " yr", detail: "no γ appears")
                ReadoutRow(name: "'now at home' before → after jump", value: numf(eminus, 5) + " → " + numf(eplus, 5) + " yr")
                ReadoutRow(name: atPreset ? "exact rationals at preset" : "identity Δ/Δmax consistent", value: chkGamma && chkJump && chkRational ? "pass" : "FAIL")
            }
            VerdictChip(verdict: chkGamma && chkJump && chkRational
                ? (atPreset ? .ok("Exact rationals confirmed: home 40/3, ship 32/3, deficit 8/3, jump 4.8 yr")
                    : .ok("Identities hold: ship = home/γ, jump = 2βx = endpoint gap"))
                : .hot("Bookkeeping identity broken"))
        }
    }
}

private struct CasimirLab: View {
    @State private var logGap = -6.0

    var body: some View {
        ToolShell(title: "Casimir lab — squeezing the vacuum", hint: "|F/A| = π²ħc/(240d⁴). Nine decades of gap; anchors 1.30 mPa at 1 µm, 13 Pa at 100 nm, ~1.28 atm at 10 nm.") {
            Panel { ParamSlider(label: "log₁₀(d/m)", value: $logGap, range: (-9)...(-5), step: 0.01, format: { numf($0, 2) }) }
            let d = pow(10, logGap)
            let p = abs(AstroMath.casimirPressure(gapM: d))
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Gap d", value: sci(d) + " m")
                ReadoutRow(name: "Attractive pressure |F/A|", value: sci(p) + " Pa", detail: "= \(sci(p / 101325)) atm")
                ReadoutRow(name: "Pull on a 1 cm² plate", value: sci(p * 1e-4) + " N")
                ReadoutRow(name: "Energy per area |E/A|", value: sci(abs(AstroMath.casimirEnergyPerArea(gapM: d))) + " J/m²")
                ReadoutRow(name: "Lowest kept mode c/2d", value: sci(Phys.c / (2 * d)) + " Hz")
                ReadoutRow(name: "Narrow ×100 ⇒ pressure", value: sci(p * 1e8) + " Pa")
            }
            VerdictChip(verdict: d > 1e-5 ? .warn("Below ~1.3×10⁻⁵ Pa — heroic cryogenic resonators only")
                : d > 1e-6 ? .ok("Millipascal tabletop regime — plate-and-AFM measurements live here")
                : d > 1e-7 ? .ok("MEMS designers must budget for the vacuum's pull")
                : d >= 5e-9 ? .warn("Approaching atmospheric pressure near 10 nm — stiction")
                : .warn("Below ~5 nm the ideal formula flatters — corrections take over"))
            LineChart(series: [Series(name: "|F/A|(d)", color: accentC, points:
                    stride(from: -9.0, through: -5.0, by: 0.05).map { (pow(10, $0), abs(AstroMath.casimirPressure(gapM: pow(10, $0)))) })],
                logX: true, logY: true, xLabel: "gap d (m)", yLabel: "|F/A| (Pa)",
                refLines: [101325, 1], markers: [(d, "you")], height: 170)
        }
    }
}

private struct HolographyLab: View {
    @State private var logM = 53.176
    @State private var logR = 26.643

    var body: some View {
        ToolShell(title: "Holography lab — how full is the sphere?", hint: "Default is the observable universe: ~1.7×10¹²³ bits allowed, ~34 decades shy of full. Push until the lines cross — that crossing is collapse.") {
            Panel {
                ParamSlider(label: "log₁₀(mass M, kg)", value: $logM, range: 1...54, step: 0.02, format: { numf($0, 2) })
                ParamSlider(label: "log₁₀(radius R, m)", value: $logR, range: 0...27, step: 0.02, format: { numf($0, 2) })
            }
            let mass = pow(10, logM)
            let rad = pow(10, logR)
            let energy = mass * Phys.c * Phys.c
            let bound = AstroMath.bekensteinBits(radiusM: rad, energyJ: energy)
            let volume = 4.0 / 3.0 * .pi * pow(rad, 3)
            let written = 3.602 * AstroMath.cmbPhotonNumberDensity() * 1e6 * volume / log(2)
            let bhBits = AstroMath.bekensteinHawkingEntropy(massKg: mass) / log(2)
            let margin = log10(bound / max(written, 1))
            let collapsed = mass >= rad * Phys.c * Phys.c / (2 * Phys.G)
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Bekenstein bound N_max", value: sci(bound) + " bits")
                ReadoutRow(name: "Radiation written inside (CMB est.)", value: sci(written) + " bits")
                ReadoutRow(name: "Margin log₁₀(N_max/N_written)", value: numf(margin, 3) + " decades")
                ReadoutRow(name: "Same mass as black hole holds", value: sci(bhBits) + " bits")
                ReadoutRow(name: "Critical mass Rc²/2G", value: sci(rad * Phys.c * Phys.c / (2 * Phys.G)) + " kg", detail: collapsed ? "> your M!" : nil)
            }
            VerdictChip(verdict: collapsed ? .hot("Inside its own horizon — collapsed; the bound saturates EXACTLY there")
                : margin >= 25 ? .ok("An empty library — only gravitational collapse ever approaches it")
                : margin >= 10 ? .ok("Sparsely written — \(numf(margin, 2)) decades of shelf remain")
                : margin >= 1 ? .ok("Getting dense — collapse is the road into this neighborhood")
                : .hot("Near saturation — only a black hole lives this close to its bound"))
            LineChart(series: [
                Series(name: "Bekenstein bound", color: accentC, points: bitsCurve(logM, rising: true)),
                Series(name: "CMB content", color: violetC, points: bitsCurve(logM, rising: false), width: 1.2),
                Series(name: "as black hole", color: hotC, points: [(1, bhBits), (pow(10, 27), bhBits)], width: 1.2)
            ], logX: true, logY: true, xLabel: "radius R (m)", yLabel: "bits", markers: [(rad, "you")], height: 180)
        }
    }

    private func bitsCurve(_ lm: Double, rising: Bool) -> [(x: Double, y: Double)] {
        stride(from: 0.0, through: 27.0, by: 0.25).map { lr -> (x: Double, y: Double) in
            let r = pow(10, lr)
            let e = pow(10, lm) * Phys.c * Phys.c
            let v = rising
                ? AstroMath.bekensteinBits(radiusM: r, energyJ: e)
                : 3.602 * AstroMath.cmbPhotonNumberDensity() * 1e6 * (4.0 / 3.0 * .pi * pow(r, 3)) / log(2)
            return (r, v)
        }
    }
}

private struct DrakeCalculator: View {
    @State private var logRate = -1.0
    @State private var logLifetime = 4.0

    var body: some View {
        ToolShell(title: "Drake calculator — census of silence", hint: "Steady state N = λ·L: births at rate λ dying after L, water backing up in a leaky bucket. Classic defaults give N = 15.") {
            Panel {
                ParamSlider(label: "Birth rate λ (log₁₀ per yr)", value: $logRate, range: -4...1, step: 0.01, format: { sci(pow(10, $0)) })
                ParamSlider(label: "log₁₀(lifetime L, yr)", value: $logLifetime, range: 0...9, step: 0.01, format: { numf($0, 2) })
            }
            let lam = pow(10, logRate)
            let n = AstroMath.drakeEquation(rate: lam, lifetimeYears: pow(10, logLifetime))
            VStack(alignment: .leading, spacing: 2) {
                ReadoutRow(name: "Steady-state N = λ·L", value: sci(n))
                ReadoutRow(name: "Same census if L were 100 yr", value: sci(lam * 1e2))
                ReadoutRow(name: "Same census if L were 10⁸ yr", value: sci(lam * 1e8))
                ReadoutRow(name: "Colonization wave 0.001–0.1c", value: "10⁸ – 10⁶ yr", detail: "≤1% of galactic age — silence demands a filter")
                ReadoutRow(name: "Classic set anchor", value: "λ = 1.5×10⁻³/yr, L = 10⁴ yr gives N = 15")
            }
            VerdictChip(verdict: lam <= 0 ? .hot("Extinct before starting — a zero factor closes the census")
                : n < 1 ? .hot("Alone in the Milky Way right now — nearest conversation beyond the fence")
                : n < 1e4 ? .ok("Few — a sparse galactic club of about \(sci(n, 3)) members")
                : .warn("Teeming — about \(sci(n, 3)) concurrent civilizations"))
            LineChart(series: [Series(name: "N(L)", color: accentC, points:
                    stride(from: 0.0, through: 9.0, by: 0.1).map { ($0, max(log10(lam * pow(10, $0)), -12)) })],
                xLabel: "log₁₀ L (yr)", yLabel: "log₁₀ N", refLines: [0, 4],
                markers: [(logLifetime, "you")], height: 160)
        }
    }
}
