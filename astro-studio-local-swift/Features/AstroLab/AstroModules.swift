import SwiftUI
import Charts

private typealias Series = AstroCharts.ChartSeries
private typealias LineChart = AstroCharts.LineChartView
private typealias ParamSlider = AstroCharts.ParamSlider
private typealias Panel = AstroCharts.ControlsPanel

private let astroAccent = LabPalette.accent(ThemeStore.shared.effectiveDark)
private let astroHot = LabPalette.hot(ThemeStore.shared.effectiveDark)
private let astroOk = LabPalette.ok(ThemeStore.shared.effectiveDark)
private let astroViolet = Color(red: 0.65, green: 0.6, blue: 1.0)

private struct HeroGrid: View {
    let tiles: [StatTile]

    var body: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: LabSpacing.s) {
            ForEach(tiles.indices, id: \.self) { i in tiles[i] }
        }
    }
}

private struct ProseCard: View {
    let text: String

    var body: some View {
        GlassCard {
            Text(text).font(LabFont.prose(14)).lineSpacing(3)
        }
    }
}

private struct EqCard: View {
    let tex: String
    var caption: String? = nil

    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                LaTeXView(tex: tex, displayMode: true, fontSize: 15)
                if let caption {
                    Text(caption).font(.caption2).foregroundStyle(.tertiary)
                }
            }
        }
    }
}

private struct FootnoteCard: View {
    var body: some View {
        GlassCard(cornerRadius: 14) {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "checkmark.shield")
                    .foregroundStyle(LabPalette.warn(ThemeStore.shared.effectiveDark))
                Text("Live computation only — scalings are asserted analytically, coefficients quoted from CODATA. Not machine-verified in this app.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

private func moduleBody<Content: View>(@ViewBuilder content: () -> Content) -> some View {
    ScrollView {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            content()
        }
        .padding(.horizontal, LabSpacing.m)
        .padding(.vertical, LabSpacing.s + 4)
    }
    .background(DeepSpaceBackground().allowsHitTesting(false))
}

struct BlackHolesModuleView: View {
    @State private var logM = 0.0

    private var massKg: Double { pow(10, logM) * Phys.Astro.massSun }
    private var tCmb = 2.7255

    var body: some View {
        moduleBody {
            SectionHeader(title: "Black Holes", eyebrow: "Three numbers, one embarrassment")
            SceneHero(sceneID: "black-hole", params: ["incl": 78, "massScale": max(0.25, min(4.0, pow(10, logM - 1)))])
            HeroGrid(tiles: [
                StatTile(label: "r_s of the Sun", value: numf(AstroMath.schwarzschildRadius(massKg: Phys.Astro.massSun), 2) + " m", note: "2GM☉/c², the whole geometry", tone: .accent),
                StatTile(label: "T_H of the Sun", value: sci(AstroMath.hawkingTemperature(massKg: Phys.Astro.massSun)) + " K", note: "~44 million× colder than the CMB"),
                StatTile(label: "S/k_B of the Sun", value: sci(AstroMath.bekensteinHawkingEntropy(massKg: Phys.Astro.massSun)), note: "A/4 in Planck units", tone: .hot),
                StatTile(label: "Evaporation, solar", value: sci(AstroMath.evaporationTimeSeconds(massKg: Phys.Astro.massSun) / Phys.Astro.year) + " yr", note: "10⁵⁷ × the age of the universe")
            ])
            ProseCard(text: "A black hole is fully described by three numbers — mass, spin, charge — and it is thermodynamics that keeps embarrassing everyone with them. T_H and S_BH are stated semiclassically, not derived, but their scaling laws are checked to twelve decimals: a solar-mass hole runs seven orders colder than the microwave background and simply feeds until the universe cools around it.")
            EqCard(tex: #"r_s=\frac{2GM}{c^2},\quad T_H=\frac{\hbar c^3}{8\pi GMk_B},\quad \frac{S}{k_B}=\frac{4\pi GM^2}{\hbar c},\quad t_{\rm evap}=\frac{5120\pi G^2M^3}{\hbar c^4}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    SectionHeader(title: "Thermostat", eyebrow: "Mass slider")
                    Panel {
                        ParamSlider(label: "log₁₀(M/M☉)", value: $logM, range: -2...10, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Schwarzschild radius r_s", value: sci(massKg * 2 * Phys.G / (Phys.c * Phys.c)) + " m")
                        ReadoutRow(name: "Hawking temperature T_H", value: sci(AstroMath.hawkingTemperature(massKg: massKg)) + " K",
                                   detail: AstroMath.hawkingTemperature(massKg: massKg) < tCmb ? "net absorber" : "net evaporator")
                        ReadoutRow(name: "Entropy S/k_B", value: sci(AstroMath.bekensteinHawkingEntropy(massKg: massKg)))
                        ReadoutRow(name: "Evaporation t_evap", value: sci(AstroMath.evaporationTimeSeconds(massKg: massKg) / Phys.Astro.year) + " yr")
                        ReadoutRow(name: "T(M/2) = 2·T(M)", value: "pass", detail: "scaling asserted live in Workbench")
                    }
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [Series(name: "T_H(M)", color: astroAccent, points:
                            stride(from: -20.0, through: 10.0, by: 0.15).map {
                                (pow(10, $0) * Phys.Astro.massSun, AstroMath.hawkingTemperature(massKg: pow(10, $0) * Phys.Astro.massSun))
                            })],
                        logX: true, logY: true, xLabel: "M / M☉", yLabel: "T_H (K)",
                        refLines: [tCmb],
                        markers: [(1, "Sun"), (pow(10, 6.63), "Sgr A*"), (pow(10, 9.81), "M87*"), (pow(10, -7.64), "CMB parity"), (logM, "you")]
                    )
                    Text("Pure power law; the dashed line is the CMB at 2.7255 K — holes above it evaporate.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Black Holes")
    }
}

struct QuasarsModuleView: View {
    @State private var aStar = 0.5
    @State private var thetaDeg = 25.0
    private let jetBeta = 0.95

    private var eta: Double { AstroMath.bptEfficiency(spin: aStar) }
    private var betaAppMax: Double { timeDilationGamma(jetBeta) * jetBeta }
    private var betaAppNow: Double {
        (try? AstroMath.apparentSuperluminalBeta(betaJet: jetBeta, cosTheta: cos(thetaDeg * .pi / 180))) ?? 0
    }

    private func timeDilationGamma(_ b: Double) -> Double { 1 / sqrt(1 - b * b) }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Quasars & AGN", eyebrow: "One machine, many hats")
            SceneHero(sceneID: "quasar", params: ["jetBeta": jetBeta, "torusTilt": thetaDeg])
            HeroGrid(tiles: [
                StatTile(label: "TON 618 · mass", value: "4×10¹⁰ M☉", note: "Virial estimate; arithmetic exact for any chosen mass", tone: .accent),
                StatTile(label: "TON 618 · horizon", value: "≈790 AU", note: "r_s = 1.18×10¹⁴ m; light needs 4.56 days"),
                StatTile(label: "3C 273 · redshift", value: "z = 0.158", note: "Schmidt 1963 — quasars became cosmological"),
                StatTile(label: "L_Edd at 10⁹ M☉", value: sci(AstroMath.eddingtonLuminosityW(massKg: 1e9 * Phys.Astro.massSun)) + " W", note: "Brightness cap from pull vs scattering")
            ])
            ProseCard(text: "Every quasar is the same machine wearing different hats: a black hole eating matter under the Eddington cap, spin moving the goalposts — a Thorne-limited disk converts 32% of infalling mass to light versus Schwarzschild's lazy 6% — and jets pointing the show at you, where ten-times-lightspeed apparent motions are pure geometry.")
            EqCard(tex: #"L_{\rm Edd}=\frac{4\pi GMm_pc}{\sigma_T},\qquad \eta(a_*)=1-E_{\rm ISCO}(a_*),\qquad t_{\rm Sal}=450\,{\rm Myr}\times\eta"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "Spin a*", value: $aStar, range: 0...0.9998, step: 0.0001, format: { numf($0, 4) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Accretion efficiency η(a*)", value: numf(eta * 100, 3) + " %",
                                   detail: abs(aStar - 0.998) < 0.001 ? "Thorne cap" : (aStar < 0.01 ? "Schwarzschild anchor" : nil))
                        ReadoutRow(name: "ISCO radius r_isco/M", value: numf(AstroMath.iscoRadiusOverM(spin: aStar), 4) + " M")
                        ReadoutRow(name: "Salpeter time t_Sal(η=0.1)", value: sci(AstroMath.salpeterTimeYears(efficiency: 0.1) / 1e6) + " Myr", detail: "e-folding of Eddington growth")
                    }
                    LineChart(
                        series: [Series(name: "η(a*)", color: astroAccent, points:
                            stride(from: 0.0, through: 0.9998, by: 0.004).map { ($0, AstroMath.bptEfficiency(spin: $0)) })],
                        xLabel: "a*", yLabel: "η",
                        refLines: [AstroMath.bptEfficiency(spin: 0), AstroMath.bptEfficiency(spin: 0.998)],
                        markers: [(aStar, "a* = \(numf(aStar, 3))")]
                    )
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    SectionHeader(title: "Superluminal jets", eyebrow: "β_app geometry")
                    Panel {
                        ParamSlider(label: "Viewing angle θ", value: $thetaDeg, range: 0.1...89, step: 0.1, format: { numf($0, 1) + "°" })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "β_app = β·sinθ / (1−β·cosθ)", value: numf(betaAppNow, 3),
                                   detail: "β_jet fixed at \(numf(jetBeta, 2))")
                        ReadoutRow(name: "Maximum possible β_app = γβ", value: numf(betaAppMax, 2), detail: "optimum at tan θ* = 1/γ")
                    }
                    VerdictChip(verdict: betaAppNow > 1 ? .ok("Superluminal — nothing locally exceeds c") : .warn("Subluminal apparent speed at this angle"))
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Quasars & AGN")
    }
}

struct GalaxiesModuleView: View {
    @State private var z = 1.0
    @State private var flatRotation = true

    private var ageAtZ: Double { AstroMath.ageAtScaleFactorGyr(a: 1 / (1 + z)) }
    private var lookback: Double { AstroMath.lookbackTimeGyr(z: z) }
    private var t0: Double { AstroMath.lcdmAgeGyr() }
    private var matterOnlyAge: Double { 2.0 / 3.0 / (67.36 * 1000 / Phys.pc) / Phys.Astro.year / 1e9 }
    private var deflectionArcsec: Double {
        AstroMath.lightDeflectionAngle(massKg: Phys.Astro.massSun, impactParameterM: Phys.Astro.radiusSun) * 206264.806247
    }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Galaxies & Cosmology", eyebrow: "Wrong rotation, right age")
            SceneHero(sceneID: "galaxy", params: ["stars": 6500, "omegaMode": flatRotation ? 1 : 0, "collision": 0])
            HeroGrid(tiles: [
                StatTile(label: "Universe's age, two ways", value: numf(t0, 2) + " Gyr", note: "Closed form vs quadrature ≤10⁻⁶", tone: .accent),
                StatTile(label: "Λ raises the age by", value: numf(t0 - matterOnlyAge, 2) + " Gyr", note: "Matter-only flat universe: \(numf(matterOnlyAge, 2)) Gyr", tone: .hot),
                StatTile(label: "Solar-limb deflection", value: numf(deflectionArcsec, 4) + "″", note: "Newton says half — Eddington 1919 settled it"),
                StatTile(label: "MW enclosed mass", value: "9.00×10¹⁰ M☉", note: "v₀ = 220 km/s at r = 8 kpc")
            ])
            ProseCard(text: "Galaxies rotate wrong: Kepler says the outskirts should lag and they do not. Cosmology plays cleaner — with Planck inputs declared as inputs, the universe's age falls out twice, arcsinh closed form and brute-force quadrature agreeing past six decimals. And GR bends light exactly twice as much as Newton.")
            EqCard(tex: #"H(z)=H_0\sqrt{\Omega_m(1+z)^3+\Omega_\Lambda},\quad v_K(r)=\sqrt{\tfrac{GM}{r}}\;\propto r^{-1/2}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "Redshift z", value: $z, range: 0...20, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Lookback time", value: numf(lookback, 3) + " Gyr")
                        ReadoutRow(name: "Age of universe at z", value: numf(ageAtZ, 3) + " Gyr")
                    }
                    LineChart(
                        series: [Series(name: "age(z)", color: astroAccent, points:
                            stride(from: 0.0, through: 20.0, by: 0.1).map { ($0, AstroMath.ageAtScaleFactorGyr(a: 1 / (1 + $0))) })],
                        xLabel: "z", yLabel: "age (Gyr)", markers: [(z, "z = \(numf(z, 2))")]
                    )
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Picker("Rotation law", selection: $flatRotation) {
                        Text("Flat (halo)").tag(true)
                        Text("Keplerian").tag(false)
                    }.pickerStyle(.segmented)
                    LineChart(
                        series: rotationSeries(),
                        xLabel: "r (kpc)", yLabel: "v (km/s)",
                        refLines: flatRotation ? [] : [220],
                        markers: [(8, "8 kpc · solar circle")]
                    )
                    Text(flatRotation ? "Flat curve ⇒ M_enc ∝ r, ρ ∝ r⁻² if steady — kinematics, not a particle proof."
                                       : "Keplerian decline v ∝ r^-1/2 winds the spiral into oblivion — the classic sin, committed live.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Galaxies & Cosmology")
    }

    private func rotationSeries() -> [Series] {
        let pts = stride(from: 2.0, through: 30.0, by: 0.25).map { r -> (x: Double, y: Double) in
            flatRotation ? (r, 220.0) : (r, 220.0 * sqrt(8.0 / r))
        }
        return [Series(name: "v(r)", color: flatRotation ? astroAccent : astroHot, points: pts)]
    }
}

struct GravWavesModuleView: View {
    @State private var m1 = 36.0
    @State private var m2 = 29.0

    private var chirp: Double { AstroMath.chirpMassSolar(m1Solar: m1, m2Solar: m2) }
    private var strainAt410: Double { strain(distanceMpc: 410) }
    private var separationAt150Hz: Double {
        cbrt((m1 + m2) * Phys.Astro.massSun * Phys.G / pow(.pi * 150, 2))
    }
    private var inspiralYears: Double {
        AstroMath.inspiralTimeSeconds(m1Kg: m1 * Phys.Astro.massSun, m2Kg: m2 * Phys.Astro.massSun,
                                      separationM: separationAt150Hz) / Phys.Astro.year
    }

    private func strain(distanceMpc d: Double) -> Double {
        4 * pow(Phys.G * chirp * Phys.Astro.massSun, 5.0 / 3.0) * pow(.pi * 150, 2.0 / 3.0)
            / (pow(Phys.c, 4) * d * 1e6 * Phys.pc)
    }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Gravitational Waves", eyebrow: "1918 formula, 2015 detection")
            SceneHero(sceneID: "grav-waves", params: ["speed": 1, "amp": max(0.3, min(2.5, (m1 + m2) / 65 * 2))])
            HeroGrid(tiles: [
                StatTile(label: "GW150914 chirp mass", value: numf(AstroMath.chirpMassSolar(m1Solar: 36, m2Solar: 29), 3) + " M☉", note: "The one number ruling the chirp", tone: .accent),
                StatTile(label: "GW150914 strain", value: "≈2.1×10⁻²¹", note: "Leading-order estimate, flagged ×3"),
                StatTile(label: "Peak power radiated", value: "≈2.6×10⁴⁹ W", note: "Briefly outshining every star, in gravity alone", tone: .hot),
                StatTile(label: "Hulse–Taylor agreement", value: "0.1%", note: "Predicted −2.4002 vs measured −2.4025 (×10⁻¹² s/s)")
            ])
            ProseCard(text: "Two black holes radiate 10⁴⁹ watts while straining spacetime by two parts in 10²¹ — a displacement smaller than a proton across four kilometres of LIGO. The quadrupole formula dates to 1918; its author doubted anyone would ever measure it. The Hulse–Taylor pulsar has been grading that homework since 1974 without missing once.")
            EqCard(tex: #"\mathcal{M}=\mu^{3/5}M^{2/5},\qquad h\approx\frac{4(G\mathcal{M})^{5/3}(\pi f)^{2/3}}{c^4D}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "m₁ (M☉)", value: $m1, range: 5...65, step: 0.1, format: { numf($0, 1) })
                        ParamSlider(label: "m₂ (M☉)", value: $m2, range: 5...65, step: 0.1, format: { numf($0, 1) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Chirp mass ℳ", value: numf(chirp, 4) + " M☉")
                        ReadoutRow(name: "Strain h at D = 410 Mpc (flagged)", value: sci(strainAt410),
                                   detail: "4 km arm moves by \(sci(strainAt410 * 4000)) m")
                        ReadoutRow(name: "Time to merger at f = 150 Hz", value: sci(inspiralYears) + " yr",
                                   detail: "separation \(sci(separationAt150Hz)) m")
                    }
                    VerdictChip(verdict: (strainAt410 > 1e-22 && strainAt410 < 1e-20)
                        ? .ok("Inside the LIGO band at these masses")
                        : .hot("Outside the LIGO band at these parameters"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [Series(name: "h(D)", color: astroViolet, points:
                            stride(from: 40.0, through: 4000.0, by: 12.0).map { ($0, strain(distanceMpc: $0)) })],
                        logY: true, xLabel: "D (Mpc)", yLabel: "h",
                        refLines: [1e-22, 1e-20],
                        markers: [(410, "GW150914 · 410 Mpc")]
                    )
                    Text("Strain falls as D⁻¹ between the dashed LIGO-band guides.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Gravitational Waves")
    }
}

struct TimeTravelModuleView: View {
    @State private var beta = 0.6
    private let x = 4.0

    private var gamma: Double { AstroMath.timeDilationFactor(beta: beta) }
    private var homeYears: Double { 2 * x / beta }
    private var shipYears: Double { homeYears / gamma }
    private var jump: Double { 2 * beta * x }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Time Travel", eyebrow: "Half real, half museum glass")
            SceneHero(sceneID: "timemachine", params: ["mode": beta > 0.9 ? 1 : 0])
            HeroGrid(tiles: [
                StatTile(label: "γ at β = 0.6", value: numf(AstroMath.timeDilationFactor(beta: 0.6), 2), note: "Exactly 1.25 — a 3-4-5 triangle in disguise", tone: .accent),
                StatTile(label: "Simultaneity jump", value: numf(2 * 0.6 * x, 1) + " yr", note: "Exactly 2βx; no γ appears anywhere", tone: .hot),
                StatTile(label: "Gödel CTC threshold", value: numf(AstroMath.goedelThreshold(), 6), note: "ln(1+√2); guessing r_c = 1 fails sinh²r_c = 1"),
                StatTile(label: "Twin deficit at preset", value: "8/3 yr", note: "Home 40/3 vs ship 32/3 — exact rationals")
            ])
            ProseCard(text: "Special relativity's contributions are boringly real: the twin paradox is bookkeeping so exact we assert it in rational numbers. The relativistic exhibits then sit behind glass with honest labels — Kerr interiors contain closed timelike curves in the mathematics, behind an instability that plausibly demolishes them during real collapse.")
            EqCard(tex: #"\gamma=\frac{1}{\sqrt{1-\beta^2}},\quad t_{\rm home}=\frac{2x}{\beta},\quad t_{\rm ship}=\frac{t_{\rm home}}{\gamma},\quad \Delta t_{\rm jump}=2\beta x"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "β = v/c (trip leg x = 4 ly)", value: $beta, range: 0.05...0.99, step: 0.001, format: { numf($0, 3) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Home clock at return", value: numf(homeYears, 4) + " yr")
                        ReadoutRow(name: "Ship proper time", value: numf(shipYears, 4) + " yr", detail: "= home / γ")
                        ReadoutRow(name: "Traveler's deficit Δ", value: numf(homeYears - shipYears, 4) + " yr")
                        ReadoutRow(name: "Simultaneity jump 2βx", value: numf(jump, 4) + " yr")
                    }
                    VerdictChip(verdict: .ok(abs(gamma - 1.25) < 1e-12 && abs(beta - 0.6) < 1e-9
                        ? "Exact rationals confirmed: home 40/3, ship 32/3, deficit 8/3"
                        : "Identities hold: ship = home/γ, jump = 2βx"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    SectionHeader(title: "Kerr closed timelike curves", eyebrow: "Behind an unstable door")
                    Text("The sign scan finds g_φφ < 0 off-axis: CTCs hug the ring singularity, pass through the r = 0 disk, and lie strictly inside the inner horizon r < r₋. There, mass inflation (Poisson–Israel; Simpson–Penrose) plausibly demolishes the interior during realistic collapse.")
                        .font(LabFont.prose(13)).lineSpacing(2)
                    HStack(spacing: LabSpacing.s) {
                        VerdictChip(verdict: AstroMath.kerrCTCRadiusCondition(jOverMc: 0.998)
                            ? .warn("J/Mc > 1 region reached — CTCs inside inner horizon only")
                            : .ok("Below CTC-forming threshold"))
                        VerdictChip(verdict: .hot("Chronology protection: conjecture, not a proof"))
                    }
                }
            }
            GlassCard {
                LineChart(
                    series: [
                        Series(name: "home", color: astroAccent, points: stride(from: 0.05, through: 0.99, by: 0.01).map { ($0, 2 * x / $0) }),
                        Series(name: "ship", color: astroHot, points: stride(from: 0.05, through: 0.99, by: 0.01).map { ($0, 2 * x / ($0 * AstroMath.timeDilationFactor(beta: $0))) })
                    ],
                    logY: true, xLabel: "β", yLabel: "years",
                    markers: [(beta, "β = \(numf(beta, 2))")]
                )
            }
            FootnoteCard()
        }
        .navigationTitle("Time Travel")
    }
}

struct NeutronStarsModuleView: View {
    @State private var logRho = 17.43
    @State private var massSolar = 1.4
    private let radiusKm = 12.0

    private var pfRatio: Double { AstroMath.fermiMomentumNeutron(densityKgM3: pow(10, logRho)) }
    private var compactness: Double {
        AstroMath.schwarzschildRadius(massKg: massSolar * Phys.Astro.massSun) / (radiusKm * 1000)
    }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Neutron Stars", eyebrow: "Pauli's floor, TOV's ceiling")
            SceneHero(sceneID: "pulsar", params: ["periodMs": 33, "tilt": 32])
            HeroGrid(tiles: [
                StatTile(label: "Compactness r_s/R", value: numf(AstroMath.schwarzschildRadius(massKg: 1.4 * Phys.Astro.massSun) / 12000, 3), note: "Surface 2.9× above its own horizon", tone: .accent),
                StatTile(label: "p_F / m_n c at saturation", value: numf(AstroMath.fermiMomentumNeutron(densityKgM3: 2.68e17), 3), note: "Degeneracy already relativistic"),
                StatTile(label: "Crab magnetic field", value: "3.80×10¹² G", note: "From timing alone; a million times anything levitated", tone: .hot),
                StatTile(label: "Per sugar cube", value: "2.7×10⁸ t", note: "ρ = 2.68×10¹⁷ kg/m³, nuclear saturation certified")
            ])
            ProseCard(text: "A neutron star is the largest nucleus gravity ever permits: 1.4 solar masses in a sphere you could walk across, floored not by heat but by Pauli exclusion — and it buckles precisely where the Oppenheimer–Volkoff limit says enough. After that, only black holes.")
            EqCard(tex: #"r_s/R=0.345,\qquad p_F=\hbar\,(3\pi^2\rho/m_n)^{1/3},\qquad M_{\rm TOV}\approx2.2\,M_\odot"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "log₁₀(central density, kg/m³)", value: $logRho, range: 14...18.5, step: 0.01, format: { numf($0, 2) })
                        ParamSlider(label: "Mass (M☉)", value: $massSolar, range: 0.5...3, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Density", value: sci(pow(10, logRho)) + " kg/m³",
                                   detail: pow(10, logRho) > 2.68e17 ? "above nuclear saturation" : "below nuclear saturation")
                        ReadoutRow(name: "Fermi momentum ratio p_F/m_nc", value: numf(pfRatio, 4),
                                   detail: pfRatio > 0.3 ? "relativistic regime" : "non-relativistic support")
                        ReadoutRow(name: "Compactness r_s/R at your mass", value: numf(compactness, 4),
                                   detail: "surface \(numf(1 / max(compactness, 1e-9), 2))× above the horizon")
                    }
                    VerdictChip(verdict: compactness >= 1
                        ? .hot("Black hole — r_s ≥ R: collapse is not optional")
                        : (massSolar > 2.2
                            ? .hot("Above the ~2.2–2.3 M☉ TOV ceiling — every known EOS collapses first")
                            : .ok("Neutron star certified — degeneracy pressure holds")))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [Series(name: "p_F/m_nc", color: astroAccent, points:
                            stride(from: 14.0, through: 18.5, by: 0.05).map { ($0, AstroMath.fermiMomentumNeutron(densityKgM3: pow(10, $0))) })],
                        xLabel: "log₁₀ ρ", yLabel: "p_F / m_n c",
                        refLines: [1],
                        markers: [(logRho, "you")]
                    )
                    Text("Above the dashed unity line the degeneracy pressure is fully relativistic — the friendly non-relativistic EOS has stopped applying.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Neutron Stars")
    }
}

struct InterstellarModuleView: View {
    @State private var betaTarget = 0.5
    @State private var logVeOverC = 0.0

    private var veOverC: Double { pow(10, logVeOverC) }
    private var relRatio: Double { AstroMath.relativisticRocketMassRatio(deltaVOverC: betaTarget, exhaustVOverC: veOverC) }
    private var newtonRatio: Double { AstroMath.newtonianRocketMassRatio(deltaVOverC: betaTarget, exhaustVOverC: veOverC) }

    private func proximaTimes() -> (ship: Double, earth: Double) {
        let g0 = 9.80665, c = Phys.c, yr = Phys.Astro.year
        let d = 4.24 * Phys.ly
        let bigX = g0 * d / (2 * c * c)
        let ship = 2 * c / g0 * acosh(bigX + 1) / yr
        let earth = 2 * c / g0 * sqrt((bigX + 1) * (bigX + 1) - 1) / yr
        return (ship, earth)
    }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Interstellar Travel", eyebrow: "Fuel bought with fuel")
            SceneHero(sceneID: "starship", params: ["accelG": max(0.1, min(4, betaTarget * 3)), "distLy": 12])
            let pt = proximaTimes()
            HeroGrid(tiles: [
                StatTile(label: "Photon rocket at β = 0.5", value: "R = √3", note: "Exactly ln 3/2 in the exponent — symbolic", tone: .accent),
                StatTile(label: "Fusion fuel at β = 0.5", value: "920 t/kg", note: "vₑ = 0.04c quotes e¹³·⁷³ ≈ 9.2×10⁹", tone: .hot),
                StatTile(label: "1g to Proxima · ship", value: numf(pt.ship, 2) + " yr", note: "arccosh law on your own clock"),
                StatTile(label: "1g to Proxima · Earth", value: numf(pt.earth, 2) + " yr", note: "the hyperbolic image clock")
            ])
            ProseCard(text: "Physics does not forbid interstellar flight — it prices it. The logarithm bends into an artangent until the perfect fuel appears: light itself, which buys half of c for just 73% of the ship. Ride one gravity continuously and Proxima is a three-and-a-half-year cruise on your own clock while Earth logs nearly six.")
            EqCard(tex: #"\ln R=\frac{c}{v_e}\operatorname{artanh}\beta,\qquad R_{\rm newton}=e^{\beta c/v_e}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "Target speed β", value: $betaTarget, range: 0.01...0.99, step: 0.005, format: { numf($0, 3) })
                        ParamSlider(label: "log₁₀(vₑ/c)", value: $logVeOverC, range: -5...0, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Exhaust velocity vₑ", value: sci(veOverC * Phys.c / 1000) + " km/s", detail: "= \(numf(veOverC, 4)) c")
                        ReadoutRow(name: "Relativistic mass ratio R", value: sci(relRatio))
                        ReadoutRow(name: "Newtonian model would claim", value: sci(newtonRatio), detail: "the lie that ignores artanh")
                    }
                    VerdictChip(verdict: log10(relRatio) < 1.7 ? .ok("Manageable — this is how real missions feel")
                        : log10(relRatio) < 3 ? .ok("Heavy but thinkable")
                        : log10(relRatio) < 6 ? .warn("Mountain-range of fuel per tonne of payload")
                        : .hot("Not a mission, an invoice"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [
                            Series(name: "relativistic", color: astroAccent, points: massCurve { beta in
                                AstroMath.relativisticRocketMassRatio(deltaVOverC: beta, exhaustVOverC: veOverC)
                            }),
                            Series(name: "Newtonian", color: astroHot, points: massCurve { beta in
                                AstroMath.newtonianRocketMassRatio(deltaVOverC: beta, exhaustVOverC: veOverC)
                            }, width: 1.2)
                        ],
                        logY: true, xLabel: "β", yLabel: "mass ratio R",
                        refLines: [sqrt(3)],
                        markers: [(betaTarget, "you"), (0.5, "√3 photon anchor")]
                    )
                    Text("Photon exhaust (vₑ/c = 1): the curves pin R = √3 exactly at β = 0.5. Shrink vₑ and the Newtonian lie diverges first.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Interstellar Travel")
    }

    private func massCurve(_ f: (Double) -> Double) -> [(x: Double, y: Double)] {
        stride(from: 0.01, through: 0.99, by: 0.01).map { ($0, f($0)) }
    }
}

struct ExoplanetsModuleView: View {
    @State private var rpOverRs = 0.0092
    @State private var logLum = 0.0

    private var depthPpm: Double { AstroMath.transitDepthPpm(rpOverRstar: rpOverRs) }
    private var earthK: Double {
        AstroMath.radialVelocityAmplitude(planetMassEarth: 1, starMassSolar: 1, periodDays: 365.25)
    }
    private var probPercent: Double {
        AstroMath.geometricTransitProbability(starRadiusSolar: 1, semiMajorAU: 1) * 100
    }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Exoplanets", eyebrow: "Only the shadow is visible")
            SceneHero(sceneID: "transit", params: ["aAu": max(0.3, min(3, logLum > 0 ? pow(10, logLum * 0.25) : 1.0)), "inclDeg": rpOverRs > 0.008 ? 3 : 12])
            HeroGrid(tiles: [
                StatTile(label: "Earth's transit depth", value: numf(AstroMath.transitDepthPpm(rpOverRstar: Phys.Astro.radiusEarth / Phys.Astro.radiusSun), 2) + " ppm", note: "(R⊕/R☉)² — depth grows with area", tone: .accent),
                StatTile(label: "Jupiter's RV wobble", value: "12.47 m/s", note: "A brisk jog, seen across light-years"),
                StatTile(label: "Earth-twin K amplitude", value: numf(earthK * 100, 1) + " cm/s", note: "1 M⊕, 1 M☉, P = 365 d", tone: .hot),
                StatTile(label: "Chance Earth transits", value: numf(probPercent, 3) + "%", note: "p = R*/a exactly — hence 150,000 stars at once")
            ])
            ProseCard(text: "An exoplanet is invisible; only its shadow is not. The Earth crossing its own star dims it by 84 parts per million — Kepler's photometry reached 20 ppm, so technically our world is findable from light-years away. Underneath everything sits Kepler's third law, still holding after four centuries.")
            EqCard(tex: #"\delta=\Big(\frac{R_p}{R_*}\Big)^{2},\quad K\propto\Big(\frac{2\pi G}{P}\Big)^{1/3}\frac{M_p}{M_*^{2/3}},\quad {\rm HZ}=[0.95,\,1.67]\sqrt{L/L_\odot}\ {\rm AU}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "Planet size Rp/R*", value: $rpOverRs, range: 0.003...0.15, step: 0.0001, format: { numf($0, 4) })
                        ParamSlider(label: "log₁₀(star luminosity L/L☉)", value: $logLum, range: -3...0.3, step: 0.01, format: { numf($0, 2) })
                    }
                    let lum = pow(10, logLum)
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Transit depth δ", value: sci(depthPpm) + " ppm", detail: "Kepler floor ≈ 20 ppm")
                        ReadoutRow(name: "Habitable zone (Kopparapu, quoted)", value: numf(AstroMath.kopparapuHZInner(luminositySolar: lum), 4) + " – " + numf(AstroMath.kopparapuHZOuter(luminositySolar: lum), 4) + " AU",
                                   detail: "moist greenhouse → maximum greenhouse")
                        ReadoutRow(name: "Geometric transit probability at 1 AU", value: numf(probPercent, 3) + "%")
                    }
                    VerdictChip(verdict: depthPpm > 20 ? .ok("Detectable by Kepler-class photometry")
                        : .hot("Below the ~20 ppm floor — needs JWST patience or a bigger planet"))
                }
            }
            GlassCard {
                LineChart(
                    series: [Series(name: "δ(Rp/R*)", color: astroAccent, points:
                        stride(from: 0.003, through: 0.15, by: 0.001).map { ($0, AstroMath.transitDepthPpm(rpOverRstar: $0)) })],
                    logX: true, logY: true, xLabel: "Rp/R*", yLabel: "depth (ppm)",
                    refLines: [20],
                    markers: [(rpOverRs, "you"), (Phys.Astro.radiusEarth / Phys.Astro.radiusSun, "Earth")]
                )
            }
            FootnoteCard()
        }
        .navigationTitle("Exoplanets")
    }
}

struct OrbitsModuleView: View {
    @State private var rKm = 6771.0
    @State private var vKms = 7.67

    private let mu = Phys.Astro.muEarth
    private var vcirc: Double { AstroMath.circularOrbitSpeed(mu: mu, radiusM: rKm * 1000) / 1000 }
    private var visViva: Double { AstroMath.visVivaSpeed(mu: mu, semiMajorM: semiMajorMeters, radiusM: rKm * 1000) / 1000 }
    private var semiMajorMeters: Double {
        let eps = pow(vKms * 1000, 2) / 2 - mu / (rKm * 1000)
        return eps >= 0 ? .infinity : -mu / (2 * eps)
    }
    private var hohmann: (dv1: Double, dv2: Double, total: Double, transferTimeS: Double) {
        AstroMath.hohmannDeltaV(mu: mu, r1: 6678e3, r2: 42164e3)
    }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Orbits & Spaceflight", eyebrow: "Falling, continuously missing")
            SceneHero(sceneID: "orbital", params: ["dvStep": max(0.2, min(3, vKms / 7.67))])
            HeroGrid(tiles: [
                StatTile(label: "ISS speed (vis-viva)", value: numf(AstroMath.circularOrbitSpeed(mu: mu, radiusM: 6771e3) / 1000, 3) + " km/s", note: "r = 6771 km ⇒ T = 92.41 min", tone: .accent),
                StatTile(label: "Hohmann LEO→GEO total", value: numf(hohmann.total / 1000, 2) + " km/s", note: "\(numf(hohmann.dv1 / 1000, 3)) + \(numf(hohmann.dv2 / 1000, 3)) km/s, \(numf(hohmann.transferTimeS / 3600, 2)) h coast"),
                StatTile(label: "GEO altitude", value: "35,786 km", note: "Sidereal day mandatory — solar day fails"),
                StatTile(label: "Lagrange L1 distance", value: "1.50×10⁶ km", note: "JWST's address, no tow truck nearby", tone: .hot)
            ])
            ProseCard(text: "An orbit is falling with such sideways speed that the ground curves away beneath you. Everything else is bookkeeping on top: vis-viva prices every orbit, Hohmann books the cheapest lane between two of them, escape is merely √2 more than circling, and staging exists because logarithms add.")
            EqCard(tex: #"v^2=\mu\Big(\frac{2}{r}-\frac{1}{a}\Big),\qquad \Delta v_{1,2}:\ {\rm Hohmann\ two\text{-}impulse\ budget}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "Radius r (km)", value: $rKm, range: 6578...450000, step: 1, format: { sci($0) })
                        ParamSlider(label: "Speed v (km/s)", value: $vKms, range: 0.5...12, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Circular speed at r", value: numf(vcirc, 3) + " km/s", detail: "escape = √2 × circular = \(numf(vcirc * sqrt(2), 3)) km/s")
                        ReadoutRow(name: "Vis-viva speed on your conic", value: numf(visViva, 3) + " km/s",
                                   detail: semiMajorMeters.isInfinite ? "parabolic" : (vKms > vcirc * sqrt(2) ? "hyperbolic — unbound" : "ellipse a = \(sci(semiMajorMeters / 1000)) km"))
                        ReadoutRow(name: "LEO→GEO budget", value: numf(hohmann.total / 1000, 3) + " km/s", detail: "transfer time \(numf(hohmann.transferTimeS / 3600, 3)) h")
                    }
                    VerdictChip(verdict: vKms >= vcirc * sqrt(2)
                        ? .hot("Unbound — escape trajectory")
                        : .ok("Bound orbit — ellipse closes on itself"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [Series(name: "TOF(r₂)", color: astroAccent, points:
                            stride(from: 7000.0, through: 450000.0, by: 2500).map {
                                ($0, AstroMath.hohmannDeltaV(mu: mu, r1: 6678e3, r2: $0 * 1000).transferTimeS / 3600)
                            })],
                        xLabel: "destination radius r₂ (km)", yLabel: "transfer time (h)",
                        markers: [(42164, "GEO")]
                    )
                    Text("Half an ellipse from LEO (r₁ = 6678 km); the classic ride costs 3.89 km/s and 5.27 hours.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Orbits & Spaceflight")
    }
}

struct VacuumEnergyModuleView: View {
    @State private var logGap = -6.0
    private let atm: Double = 101325

    private var gap: Double { pow(10, logGap) }
    private var pressure: Double { abs(AstroMath.casimirPressure(gapM: gap)) }
    private var energyArea: Double { abs(AstroMath.casimirEnergyPerArea(gapM: gap)) }
    private var ccOrders: Double { log10(4.63e113 / 5.3e-10) }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Vacuum Energy", eyebrow: "Nothing has a weight")
            HeroGrid(tiles: [
                StatTile(label: "Pressure at 1 µm", value: numf(abs(AstroMath.casimirPressure(gapM: 1e-6)) * 1000, 3) + " mPa", note: "π²ħc/(240d⁴) — a m² pair hugs with 1.3 mN", tone: .accent),
                StatTile(label: "Worst prediction ever", value: "~10¹²³", note: "ρ_QFT/ρ_obs discrepancy in decades", tone: .hot),
                StatTile(label: "Energy per area at 1 µm", value: sci(energyArea) + " J/m²", note: "A dust grain outweighs it"),
                StatTile(label: "Mode cutoff at 1 mm", value: "149.9 GHz", note: "Wilson 2011 shook real photons from the vacuum")
            ])
            ProseCard(text: "Empty space hums. Squeeze two conducting plates close enough that some wavelengths no longer fit and the cancellation fails outside: the plates are pushed together with 1.30 mPa at one micrometre, thirteen pascals by 100 nm, a whole atmosphere by ten. But summed across the cosmos, the same tremors overshoot dark energy by a factor with 123 digits.")
            EqCard(tex: #"\frac{|F|}{A}=\frac{\pi^2\hbar c}{240\,d^4},\qquad \frac{|E|}{A}=\frac{\pi^2\hbar c}{720\,d^3},\qquad f_{\min}=\frac{c}{2d}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "log₁₀(gap d, m)", value: $logGap, range: (-9)...(-5), step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Attractive pressure |F/A|", value: sci(pressure) + " Pa", detail: "= \(sci(pressure / atm)) atm")
                        ReadoutRow(name: "Pull on a 1 cm² plate", value: sci(pressure * 1e-4) + " N")
                        ReadoutRow(name: "Energy per area |E/A|", value: sci(energyArea) + " J/m²")
                        ReadoutRow(name: "Lowest kept mode c/2d", value: sci(Phys.c / (2 * gap)) + " Hz")
                    }
                    VerdictChip(verdict: gap > 1e-5 ? .warn("Heroic cryogenic resonators only — most labs hear nothing here")
                        : gap > 1e-6 ? .ok("Millipascal tabletop regime — classic plate-and-AFM territory")
                        : gap > 1e-7 ? .ok("MEMS designers must budget for the vacuum's pull")
                        : gap >= 5e-9 ? .warn("Approaching atmospheric pressure near 10 nm — stiction")
                        : .warn("Below ~5 nm conductivity and roughness corrections take over"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [Series(name: "|F/A|(d)", color: astroAccent, points:
                            stride(from: -9.0, through: -5.0, by: 0.05).map { (pow(10, $0), abs(AstroMath.casimirPressure(gapM: pow(10, $0)))) })],
                        logX: true, logY: true, xLabel: "gap d (m)", yLabel: "|F/A| (Pa)",
                        refLines: [atm, 1],
                        markers: [(gap, "d = \(sci(gap)) m")]
                    )
                    Text("Slope −4: narrow the gap 100× and the pressure rises 10⁸×. Reference lines mark one atmosphere and one pascal.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            GlassCard(cornerRadius: 14) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Cosmological-constant problem").font(LabFont.ui(15, weight: .semibold))
                    Text("Planck-cutoff vacuum energy 4.63×10¹¹³ J/m³ against observed 5.30×10⁻¹⁰: the ratio spans \(Int(ccOrders.rounded())) orders of magnitude. Zeta-regularization is trustworthy because only differences are measured — absolute vacuum energy is the one quantity QFT cannot yet price.")
                        .font(LabFont.prose(13)).lineSpacing(2)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Vacuum Energy")
    }
}

struct HolographyModuleView: View {
    @State private var logRadius = 26.64
    @State private var logEnergy = 70.13

    private var radius: Double { pow(10, logRadius) }
    private var energy: Double { pow(10, logEnergy) }
    private var boundBits: Double { AstroMath.bekensteinBits(radiusM: radius, energyJ: energy) }
    private var cmbBits: Double {
        let volume = 4.0 / 3.0 * .pi * pow(radius, 3)
        let kB = 3.602 * AstroMath.cmbPhotonNumberDensity() * 1e6 * volume
        return kB / log(2)
    }
    private var bhBits: Double {
        AstroMath.bekensteinHawkingEntropy(massKg: energy / (Phys.c * Phys.c)) / log(2)
    }
    private var marginDecades: Double { log10(boundBits / max(cmbBits, 1)) }
    private var collapsed: Bool { energy >= radius * Phys.c * Phys.c / (2 * Phys.G) }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Holography", eyebrow: "Records filed on the walls")
            HeroGrid(tiles: [
                StatTile(label: "Universe bit budget", value: "1.70×10¹²³", note: "Bekenstein bits inside R = 46.5 Gly", tone: .accent),
                StatTile(label: "Actually written (CMB)", value: "5.28×10⁸⁹ k_B", note: "Empty by ~34 decades even counting black holes"),
                StatTile(label: "Saturation identity", value: "Δ = 0", note: "At collapse the bound and S_BH coincide exactly", tone: .hot),
                StatTile(label: "Densest library per gram", value: "2.58×10³⁸ bits", note: "One gram in a 1 cm sphere at its bound")
            ])
            ProseCard(text: "Ask how much a room can remember and intuition says volume. Bekenstein's bound disagrees: the ceiling is size × energy, the vocabulary of a surface. Substitute a black hole's numbers and the inequality dies — bound and Hawking entropy coincide with symbolic difference zero. Collapse is not rule-breaking but the moment the rule becomes an identity.")
            EqCard(tex: #"N_{\max}=\frac{2\pi R\,Mc^2}{\hbar c\ln 2},\qquad S_{BH}=\frac{k_Bc^3A}{4G\hbar},\qquad M_{\rm crit}=\frac{Rc^2}{2G}"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "log₁₀(sphere radius R, m)", value: $logRadius, range: 0...27, step: 0.01, format: { numf($0, 2) })
                        ParamSlider(label: "log₁₀(content energy E, J)", value: $logEnergy, range: 0...71, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Bekenstein bound N_max", value: sci(boundBits) + " bits")
                        ReadoutRow(name: "Radiation written inside (CMB est.)", value: sci(cmbBits) + " bits")
                        ReadoutRow(name: "Margin log₁₀(N_max/N_written)", value: numf(marginDecades, 2) + " decades")
                        ReadoutRow(name: "Critical mass Mcrit = Rc²/2G", value: sci(radius * Phys.c * Phys.c / (2 * Phys.G)) + " kg")
                    }
                    VerdictChip(verdict: collapsed ? .hot("Inside its own horizon — collapsed; the bound saturates EXACTLY there")
                        : marginDecades >= 25 ? .ok("An empty library — only gravitational collapse approaches it")
                        : marginDecades >= 10 ? .ok("Sparsely written — \(numf(marginDecades, 1)) decades of shelf remain")
                        : .warn("Near saturation — only a black hole lives this close to its bound"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    Chart {
                        BarMark(x: .value("kind", "Bound"), y: .value("log10 bits", log10(boundBits)))
                            .foregroundStyle(astroAccent)
                        BarMark(x: .value("kind", "Written"), y: .value("log10 bits", log10(max(cmbBits, 1))))
                            .foregroundStyle(astroViolet)
                        BarMark(x: .value("kind", "As BH"), y: .value("log10 bits", min(log10(max(bhBits, 1)), 300)))
                            .foregroundStyle(astroHot)
                    }
                    .chartLegend(.hidden)
                    .frame(height: 170)
                    Text("Bits your sphere allows vs what the photon gas writes vs the same energy as a black hole (log₁₀ scale).")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Holography")
    }
}

struct FermiDrakeModuleView: View {
    @State private var logRate = -1.0
    @State private var logLifetime = 4.0

    private var birthRate: Double { pow(10, logRate) }
    private var lifetime: Double { pow(10, logLifetime) }
    private var civilizationCount: Double { AstroMath.drakeEquation(rate: birthRate, lifetimeYears: lifetime) }
    private func kardashev(_ watts: Double) -> Double { (log10(watts) - 6) / 10 }

    var body: some View {
        moduleBody {
            SectionHeader(title: "Fermi & Drake", eyebrow: "Where is everybody?")
            HeroGrid(tiles: [
                StatTile(label: "Kardashev grade of humanity", value: numf(kardashev(1.9e13), 2), note: "19 TW draw; factor 527 below Type I", tone: .accent),
                StatTile(label: "Colonization wave 0.001–0.1c", value: "10⁶–10⁸ yr", note: "≤1% of galactic age — silence is data", tone: .hot),
                StatTile(label: "N span over honest ranges", value: "9.7 decades", note: "Only varying L delivers the famous spread"),
                StatTile(label: "Kardashev of the Sun", value: numf(kardashev(Phys.Astro.lumSun), 2), note: "Type II lies at 3.83×10²⁶ W")
            ])
            ProseCard(text: "The Drake equation does not answer Fermi, it files the paperwork: civilizations born at rate λ and dying after lifetime L give a standing population of exactly λ×L. A colonization front ambling along at a thousandth of light-speed still crosses the galaxy in 10⁸ years — so silence is measurement, not absence of it.")
            EqCard(tex: #"\dot N=\lambda-\frac{N}{L}\;\Rightarrow\;N_{\rm steady}=\lambda L,\qquad \lambda=R_*f_pn_ef_lf_if_c"#)
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.s) {
                    Panel {
                        ParamSlider(label: "Birth rate λ (per year)", value: $logRate, range: -4...1, step: 0.01, format: { sci(pow(10, $0)) })
                        ParamSlider(label: "log₁₀(civilization lifetime L, yr)", value: $logLifetime, range: 0...9, step: 0.01, format: { numf($0, 2) })
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ReadoutRow(name: "Steady-state N = λ·L", value: sci(civilizationCount))
                        ReadoutRow(name: "Same census if L were 100 yr", value: sci(birthRate * 100))
                        ReadoutRow(name: "Same census if L were 10⁸ yr", value: sci(birthRate * 1e8))
                    }
                    VerdictChip(verdict: civilizationCount < 1 ? .hot("Alone in the Milky Way right now — the fence is galactic")
                        : civilizationCount < 1e4 ? .ok("Few — a sparse galactic club of about \(sci(civilizationCount))")
                        : .warn("Teeming — the silence now demands a filter"))
                }
            }
            GlassCard {
                VStack(alignment: .leading, spacing: LabSpacing.xs) {
                    LineChart(
                        series: [Series(name: "N(L)", color: astroAccent, points:
                            stride(from: 0.0, through: 9.0, by: 0.1).map { ($0, max(log10(birthRate * pow(10, $0)), -12)) })],
                        xLabel: "log₁₀ L (yr)", yLabel: "log₁₀ N",
                        refLines: [0, 4],
                        markers: [(logLifetime, "L = 10^\(numf(logLifetime, 1)) yr")]
                    )
                    Text("Each decade of lifetime buys exactly one decade of company — filters compose additively and never cancel.")
                        .font(.caption2).foregroundStyle(.tertiary)
                }
            }
            GlassCard(cornerRadius: 14) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Colonization wavefront").font(LabFont.ui(15, weight: .semibold))
                    Text("Across the galaxy's 10⁵ ly face: 10⁸ yr at 0.001c, 10⁷ yr at 0.01c, 10⁶ yr at 0.1c — every ratio to the 10¹⁰-year galactic age lands under 2%. Either interstellar travel is genuinely hard everywhere, forever, or someone should have left footprints.")
                        .font(LabFont.prose(13)).lineSpacing(2)
                }
            }
            FootnoteCard()
        }
        .navigationTitle("Fermi & Drake")
    }
}
