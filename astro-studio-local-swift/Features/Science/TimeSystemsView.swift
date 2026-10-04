import SwiftUI

struct TimeSystemsView: View {
    @State private var yr = 2026
    @State private var mo = 8
    @State private var dy = 25
    @State private var hour = 12.0
    @State private var lat: Double = 40.71
    @State private var lon: Double = -74.01
    @State private var raH: Double = 18.62
    @State private var decD: Double = 38.78

    private typealias ParamSlider = AstroCharts.ParamSlider
    private typealias Panel = AstroCharts.ControlsPanel

    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }

    private var jd: Double { ScienceMath.julianDate(year: yr, month: mo, day: dy, hourUTC: hour) }
    private var mjd: Double { ScienceMath.modifiedJulianDate(jd: jd) }
    private var gmst: Double { ScienceMath.gmstDegrees(jd: jd) }
    private var lst: Double { ScienceMath.lstDegrees(jd: jd, lonDegEast: lon) }
    private var pointing: (alt: Double, az: Double) {
        ScienceMath.altAz(raHours: raH, decDeg: decD, latDeg: lat, lonDeg: lon, jd: jd)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Time Systems", eyebrow: "JD · MJD · GMST · the observer's sky")
                epochTile
                clockCard
                siteCard
                pointingCard
                noteCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Time Systems")
    }

    private var epochTile: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: LabSpacing.s) {
            StatTile(label: "J2000.0 anchor check", value: "JD 2451545.0", note: "2000-01-01 12:00 UT · Fliegel–Van Flandern", tone: .accent)
            StatTile(label: "GMST at J2000.0", value: "280.4606°", note: "= 18h 41m 50.5s · IAU 1982 formula", tone: .ok)
        }
    }

    private var clockCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                cardHeader(icon: "clock.badge.exclamationmark", title: "UTC Clock", subtitle: "steppers set civil UTC · JD counts solar days from −4712")
                VStack(spacing: 10) {
                    Stepper(value: $yr, in: 1900...2100) { stepperRow("Year", "\(yr)") }
                    Stepper(value: $mo, in: 1...12) {
                        stepperRow("Month", String(format: "%02d", mo))
                    }
                    Stepper(value: dayProxy, in: 1...monthLength) { stepperRow("Day", String(format: "%02d", dy)) }
                    Stepper(value: $hour, in: 0...23.75, step: 0.25) { stepperRow("Time UTC", clockText(hour)) }
                }
                .onChange(of: mo) { _, _ in clampDay() }
                .onChange(of: yr) { _, _ in clampDay() }
                VStack(alignment: .leading, spacing: 0) {
                    ReadoutRow(name: "Julian Date", value: numf(jd, 4), detail: "UT scale")
                    ReadoutRow(name: "Modified JD", value: numf(mjd, 4), detail: "MJD = JD − 2400000.5")
                    ReadoutRow(name: "GMST", value: numf(gmst, 3) + "°", detail: hmsText(gmst))
                }
            }
        }
    }

    private var dayProxy: Binding<Int> {
        Binding(get: { dy }, set: { dy = min(max(1, $0), monthLength) })
    }

    private var isLeapYear: Bool {
        (yr % 4 == 0 && yr % 100 != 0) || yr % 400 == 0
    }

    private var monthLength: Int {
        switch mo {
        case 2: return isLeapYear ? 29 : 28
        case 4, 6, 9, 11: return 30
        default: return 31
        }
    }

    private func clampDay() {
        dy = min(dy, monthLength)
    }

    private var siteCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                cardHeader(icon: "location.north.line", title: "Observer Site", subtitle: "east longitude positive · LST = GMST + λ")
                Panel {
                    VStack(spacing: 12) {
                        ParamSlider(label: "Latitude φ", value: $lat, range: -89...89, step: 0.01, format: { numf($0, 2) + "°" })
                        ParamSlider(label: "Longitude λ", value: $lon, range: -180...180, step: 0.01, format: { numf($0, 2) + "°" })
                    }
                }
                VStack(alignment: .leading, spacing: 0) {
                    ReadoutRow(name: "Local Sidereal Time", value: numf(lst, 3) + "°", detail: hmsText(lst) + " of RA on meridian")
                }
            }
        }
    }

    private var pointingCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                cardHeader(icon: "scope", title: "Alt-Az Converter", subtitle: "equatorial → horizontal at your site & time")
                Panel {
                    VStack(spacing: 12) {
                        ParamSlider(label: "RA α", value: $raH, range: 0...24, step: 0.05, format: { hmsText($0 * 15) })
                        ParamSlider(label: "Dec δ", value: $decD, range: -89...89, step: 0.1, format: { numf($0, 1) + "°" })
                    }
                }
                HStack(spacing: LabSpacing.m) {
                    VStack(spacing: 0) {
                        ReadoutRow(name: "Altitude", value: numf(pointing.alt, 2) + "°")
                        ReadoutRow(name: "Azimuth", value: numf(pointing.az, 2) + "°", detail: "from N through E")
                    }
                    verdictChip
                }
            }
        }
    }

    private var verdictChip: VerdictChip {
        let a = pointing.alt
        if a > 0 {
            return VerdictChip(verdict: .ok("Observable · alt " + numf(a, 1) + "°"))
        } else if a > -10 {
            return VerdictChip(verdict: .warn("Near horizon · " + numf(a, 1) + "°"))
        } else {
            return VerdictChip(verdict: .hot("Below horizon"))
        }
    }

    private var noteCard: some View {
        GlassCard(cornerRadius: 14) {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                HStack(alignment: .top, spacing: 8) {
                    Image(systemName: "checkmark.shield")
                        .foregroundStyle(LabPalette.warn(dark))
                    Text("Terrestrial Time runs ahead of UT1 by ~69 s in 2026; all readouts here are UT-based. Atmospheric refraction lifts objects near the horizon by ~0.5° and is not applied.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Text("Precision footnote: IAU-1982 GMST drifts ~0.1 s per century; polar motion and ΔUT1 forecasts are ignored — plenty for visual planning, not for VLBI.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
    }

    private func stepperRow(_ label: String, _ value: String) -> some View {
        HStack {
            Text(label).font(.callout).foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .font(LabFont.mono(15, weight: .semibold))
                .monospacedDigit()
        }
    }

    private func clockText(_ h: Double) -> String {
        var hh = Int(h) % 24
        var mm = Int((h - floor(h)) * 60)
        if mm == 60 { mm = 0; hh = (hh + 1) % 24 }
        return String(format: "%02d:%02d", hh, mm)
    }

    private func hmsText(_ deg: Double) -> String {
        var t = max(deg, 0) / 15
        let hh = Int(t)
        t = (t - Double(hh)) * 60
        var mm = Int(t)
        var ss = Int((t - Double(mm)) * 60)
        if ss == 60 { ss = 0; mm += 1 }
        return String(format: "%dh %02dm %02ds", hh, mm, ss)
    }

    private func cardHeader(icon: String, title: String, subtitle: String) -> some View {
        HStack(spacing: 10) {
            Image(systemName: icon)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(accent)
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(LabFont.display(17))
                Text(subtitle).font(LabFont.mono(10.5)).foregroundStyle(.tertiary)
            }
        }
    }
}
