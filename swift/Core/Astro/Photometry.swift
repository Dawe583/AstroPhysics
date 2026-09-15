// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation

// Port: webapp/src/lib/astro/photometry.ts
enum PhotometryError: Error { case nonFinite(String); case nonPositive(String) }

func distanceModulus(distancePc: Double) throws -> Double {
    guard distancePc.isFinite, distancePc > 0 else { throw PhotometryError.nonPositive("Vzdalenost") }
    return 5 * log10(distancePc) - 5
}

func distanceFromModulus(_ mu: Double) throws -> Double {
    guard mu.isFinite else { throw PhotometryError.nonFinite("Modul vzdalenosti") }
    return pow(10, (mu + 5) / 5)
}

func apparentMag(absMag: Double, distancePc: Double) throws -> Double {
    guard absMag.isFinite else { throw PhotometryError.nonFinite("Absolutni magnituda") }
    guard distancePc.isFinite, distancePc > 0 else { throw PhotometryError.nonPositive("Vzdalenost") }
    return absMag + 5 * log10(distancePc) - 5
}

func absoluteMag(appMag: Double, distancePc: Double) throws -> Double {
    guard appMag.isFinite else { throw PhotometryError.nonFinite("Zdanliva magnituda") }
    guard distancePc.isFinite, distancePc > 0 else { throw PhotometryError.nonPositive("Vzdalenost") }
    return appMag - 5 * log10(distancePc) + 5
}

func eddingtonLuminosity(massKg: Double) throws -> (watts: Double, solar: Double) {
    guard massKg.isFinite, massKg > 0 else { throw PhotometryError.nonPositive("Hmotnost") }
    let watts = 1.256e31 * (massKg / 1.98847e30)
    return (watts, watts / 3.828e26)
}
