// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation

// Port: webapp/src/lib/astro/cosmology.ts (ploche LCDM, H0 default 70).
let lightC = 299792458.0
let mpcM = 3.08567758149137e22

enum CosmologyError: Error { case invalid(String) }

func hubbleDistanceMpc(z: Double, h0: Double = 70) throws -> Double {
    guard z.isFinite, z >= 0 else { throw CosmologyError.invalid("Rudy posuv z musi byt ≥ 0.") }
    guard h0.isFinite, h0 > 0 else { throw CosmologyError.invalid("H0 musi byt kladna.") }
    let h0si = (h0 * 1000) / mpcM
    return ((lightC * z) / h0si / mpcM)
}

func hubbleRedshift(distanceMpc: Double, h0: Double = 70) throws -> Double {
    guard distanceMpc.isFinite, distanceMpc > 0 else { throw CosmologyError.invalid("Vzdalenost") }
    guard h0.isFinite, h0 > 0 else { throw CosmologyError.invalid("H0") }
    let h0si = (h0 * 1000) / mpcM
    return (h0si * distanceMpc * mpcM) / lightC
}

func expansionE(z: Double, omegaM: Double = 0.315, omegaL: Double = 0.685) -> Double {
    sqrt(omegaM * pow(1 + z, 3) + omegaL)
}

func comovingDistanceMpc(z: Double, h0: Double = 70, omegaM: Double = 0.315, omegaL: Double = 0.685) throws -> Double {
    guard z.isFinite, z >= 0 else { throw CosmologyError.invalid("z musi byt ≥ 0.") }
    guard h0.isFinite, h0 > 0 else { throw CosmologyError.invalid("H0") }
    if z == 0 { return 0 }
    let n = 1000
    let dz = z / Double(n)
    var sum = 0.0
    for i in 0...n {
        let zi = Double(i) * dz
        let w = (i == 0 || i == n) ? 0.5 : 1.0
        sum += w / expansionE(z: zi, omegaM: omegaM, omegaL: omegaL)
    }
    let dhMpc = lightC / ((h0 * 1000) / mpcM) / mpcM
    return dhMpc * sum * dz
}

func luminosityDistanceMpc(z: Double, h0: Double = 70, omegaM: Double = 0.315, omegaL: Double = 0.685) throws -> Double {
    try (1 + z) * comovingDistanceMpc(z: z, h0: h0, omegaM: omegaM, omegaL: omegaL)
}

func lookbackTimeGyr(z: Double, h0: Double = 70, omegaM: Double = 0.315, omegaL: Double = 0.685) throws -> Double {
    guard z.isFinite, z >= 0 else { throw CosmologyError.invalid("z musi byt ≥ 0.") }
    if z == 0 { return 0 }
    let n = 1000
    let dz = z / Double(n)
    var sum = 0.0
    for i in 0...n {
        let zi = Double(i) * dz
        let w = (i == 0 || i == n) ? 0.5 : 1.0
        sum += w / ((1 + zi) * expansionE(z: zi, omegaM: omegaM, omegaL: omegaL))
    }
    let h0si = (h0 * 1000) / mpcM
    let seconds = (sum * dz) / h0si
    return seconds / (1e9 * 365.25 * 24 * 3600)
}
