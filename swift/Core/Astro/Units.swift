// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation

// Port: webapp/src/lib/astro/units.ts — 9 kategorii.
enum LengthUnit: String, CaseIterable { case m, km, ft, mi, AU, ly, pc }
enum MassUnit: String, CaseIterable { case kg, g, t, Msun, Mearth, Mjup, mp, u }
enum TimeUnit: String, CaseIterable { case s, min, h, d, yr, kyr, Myr, Gyr }
enum EnergyUnit: String, CaseIterable { case J, kJ, cal, kWh, erg, eV, keV, MeV, GeV, TeV }
enum TemperatureUnit: String, CaseIterable { case K, C, F }
enum PressureUnit: String, CaseIterable { case Pa, kPa, bar, atm, mmHg }
enum AngleUnit: String, CaseIterable { case rad, deg, arcmin, arcsec, turn }
enum SpeedUnit: String, CaseIterable { case ms, kmh, kms, c, mach }
enum DataUnit: String, CaseIterable { case B, kB, MB, GB, TB }

enum UnitError: Error { case nonFinite }

let lengthToM: [LengthUnit: Double] = [.m: 1, .km: 1e3, .ft: 0.3048, .mi: 1609.344, .AU: 149597870700, .ly: 9.4607304725808e15, .pc: 3.08567758149137e16]
let massToKg: [MassUnit: Double] = [.kg: 1, .g: 1e-3, .t: 1e3, .Msun: 1.98847e30, .Mearth: 5.9722e24, .Mjup: 1.89813e27, .mp: 1.67262192595e-27, .u: 1.66053906892e-27]
let timeToS: [TimeUnit: Double] = [.s: 1, .min: 60, .h: 3600, .d: 86400, .yr: 31557600, .kyr: 3.15576e10, .Myr: 3.15576e13, .Gyr: 3.15576e16]
let energyToJ: [EnergyUnit: Double] = [.J: 1, .kJ: 1e3, .cal: 4.184, .kWh: 3.6e6, .erg: 1e-7, .eV: 1.602176634e-19, .keV: 1.602176634e-16, .MeV: 1.602176634e-13, .GeV: 1.602176634e-10, .TeV: 1.602176634e-7]
let pressureToPa: [PressureUnit: Double] = [.Pa: 1, .kPa: 1e3, .bar: 1e5, .atm: 101325, .mmHg: 133.322387415]
let angleToRad: [AngleUnit: Double] = [.rad: 1, .deg: .pi/180, .arcmin: .pi/10800, .arcsec: .pi/648000, .turn: 2 * .pi]
let speedToMs: [SpeedUnit: Double] = [.ms: 1, .kmh: 1/3.6, .kms: 1e3, .c: 299792458, .mach: 340.29]
let dataToB: [DataUnit: Double] = [.B: 1, .kB: 1e3, .MB: 1e6, .GB: 1e9, .TB: 1e12]

func linConvert(_ v: Double, from: Double, to: Double) throws -> Double {
    guard v.isFinite else { throw UnitError.nonFinite }
    return v * from / to
}

func convertLength(_ v: Double, from: LengthUnit, to: LengthUnit) throws -> Double {
    try linConvert(v, from: lengthToM[from]!, to: lengthToM[to]!)
}
func convertMass(_ v: Double, from: MassUnit, to: MassUnit) throws -> Double {
    try linConvert(v, from: massToKg[from]!, to: massToKg[to]!)
}
func convertTime(_ v: Double, from: TimeUnit, to: TimeUnit) throws -> Double {
    try linConvert(v, from: timeToS[from]!, to: timeToS[to]!)
}
func convertEnergy(_ v: Double, from: EnergyUnit, to: EnergyUnit) throws -> Double {
    try linConvert(v, from: energyToJ[from]!, to: energyToJ[to]!)
}
func convertPressure(_ v: Double, from: PressureUnit, to: PressureUnit) throws -> Double {
    try linConvert(v, from: pressureToPa[from]!, to: pressureToPa[to]!)
}
func convertAngle(_ v: Double, from: AngleUnit, to: AngleUnit) throws -> Double {
    try linConvert(v, from: angleToRad[from]!, to: angleToRad[to]!)
}
func convertSpeed(_ v: Double, from: SpeedUnit, to: SpeedUnit) throws -> Double {
    try linConvert(v, from: speedToMs[from]!, to: speedToMs[to]!)
}
func convertData(_ v: Double, from: DataUnit, to: DataUnit) throws -> Double {
    try linConvert(v, from: dataToB[from]!, to: dataToB[to]!)
}

func convertTemperature(_ v: Double, from: TemperatureUnit, to: TemperatureUnit) throws -> Double {
    guard v.isFinite else { throw UnitError.nonFinite }
    let toK: Double = from == .K ? v : from == .C ? v + 273.15 : v * (5/9) + 255.3722222222222
    if to == .K { return toK }
    if to == .C { return toK - 273.15 }
    return (toK - 255.3722222222222) * (9/5)
}
