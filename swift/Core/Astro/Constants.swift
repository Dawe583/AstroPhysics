// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation

// Port: webapp/src/lib/astro/constants.ts (vyber CODATA 2022).
struct AstroConstant: Identifiable, Hashable {
    var id: String { symbol }
    let symbol: String
    let name: String
    let value: Double
    let unit: String
    let desc: String
    let category: String
}

let astroConstants: [AstroConstant] = [
    AstroConstant(symbol: "c", name: "Rychlost svetla", value: 299792458, unit: "m·s⁻¹", desc: "Ve vakuu, definitoricka.", category: "fundamentalni"),
    AstroConstant(symbol: "G", name: "Gravitacni konstanta", value: 6.6743e-11, unit: "m³·kg⁻¹·s⁻²", desc: "CODATA 2022.", category: "fundamentalni"),
    AstroConstant(symbol: "h", name: "Planckova konstanta", value: 6.62607015e-34, unit: "J·s", desc: "Definitoricka.", category: "fundamentalni"),
    AstroConstant(symbol: "hbar", name: "Redukovana Planckova konstanta", value: 1.054571817e-34, unit: "J·s", desc: "h / 2π.", category: "fundamentalni"),
    AstroConstant(symbol: "kB", name: "Boltzmannova konstanta", value: 1.380649e-23, unit: "J·K⁻¹", desc: "Teplota ↔ energie.", category: "fundamentalni"),
    AstroConstant(symbol: "sigma", name: "Stefan–Boltzmannova konstanta", value: 5.670374419e-8, unit: "W·m⁻²·K⁻⁴", desc: "Zareni cerneho telesa.", category: "fundamentalni"),
    AstroConstant(symbol: "AU", name: "Astronomicka jednotka", value: 149597870700, unit: "m", desc: "Definitoricka.", category: "astronomicka"),
    AstroConstant(symbol: "pc", name: "Parsec", value: 3.08567758149137e16, unit: "m", desc: "Definitoricky pres AU.", category: "astronomicka"),
    AstroConstant(symbol: "ly", name: "Svetelny rok", value: 9.4607304725808e15, unit: "m", desc: "c x juliansky rok.", category: "astronomicka"),
    AstroConstant(symbol: "Msun", name: "Hmotnost Slunce", value: 1.98847e30, unit: "kg", desc: "Nominalni.", category: "astronomicka"),
    AstroConstant(symbol: "Lsun", name: "Zarivost Slunce", value: 3.828e26, unit: "W", desc: "Nominalni.", category: "astronomicka"),
    AstroConstant(symbol: "mp", name: "Hmotnost protonu", value: 1.67262192369e-27, unit: "kg", desc: "Klidova hmotnost.", category: "casticova"),
    AstroConstant(symbol: "H0", name: "Hubbleova konstanta (ref.)", value: 70, unit: "km·s⁻¹·Mpc⁻¹", desc: "Referencni hodnota pro vypocty.", category: "kosmologicka"),
]
