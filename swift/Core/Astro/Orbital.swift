// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation

// Port: webapp/src/lib/astro/orbital.ts
let gravG = 6.6743e-11
let massSun = 1.98847e30

enum OrbitalError: Error { case nonPositive(String) }

func requirePositive(_ v: Double, _ label: String) throws {
    guard v.isFinite, v > 0 else { throw OrbitalError.nonPositive(label) }
}

func keplerPeriod(aMeters: Double, centralMassKg: Double) throws -> Double {
    try requirePositive(aMeters, "Velka poloosa")
    try requirePositive(centralMassKg, "Hmotnost")
    return 2 * .pi * sqrt(pow(aMeters, 3) / (gravG * centralMassKg))
}

func keplerSemiMajor(periodSeconds: Double, centralMassKg: Double) throws -> Double {
    try requirePositive(periodSeconds, "Perioda")
    try requirePositive(centralMassKg, "Hmotnost")
    return cbrt((gravG * centralMassKg * pow(periodSeconds, 2)) / (4 * .pi * .pi))
}

func orbitalVelocity(centralMassKg: Double, radiusMeters: Double) throws -> Double {
    try requirePositive(centralMassKg, "Hmotnost")
    try requirePositive(radiusMeters, "Polomer drahy")
    return sqrt((gravG * centralMassKg) / radiusMeters)
}

func escapeVelocity(massKg: Double, radiusMeters: Double) throws -> Double {
    try requirePositive(massKg, "Hmotnost")
    try requirePositive(radiusMeters, "Polomer")
    return sqrt((2 * gravG * massKg) / radiusMeters)
}

func rocheLimit(primaryRadiusM: Double, primaryDensity: Double, secondaryDensity: Double, fluid: Bool = false) throws -> Double {
    try requirePositive(primaryRadiusM, "Polomer primaru")
    try requirePositive(primaryDensity, "Hustota primaru")
    try requirePositive(secondaryDensity, "Hustota sekundaru")
    let rigid = primaryRadiusM * cbrt((2 * primaryDensity) / secondaryDensity)
    return fluid ? rigid * (2.44 / 1.26) : rigid
}
