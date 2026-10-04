import Foundation

enum AstroMath {
    static func schwarzschildRadius(massKg: Double) -> Double {
        2 * Phys.G * massKg / (Phys.c * Phys.c)
    }

    static func hawkingTemperature(massKg: Double) -> Double {
        Phys.hbar * pow(Phys.c, 3) / (8 * .pi * Phys.G * massKg * Phys.kB)
    }

    static func bekensteinHawkingEntropy(massKg: Double) -> Double {
        let rs = schwarzschildRadius(massKg: massKg)
        return .pi * pow(Phys.c, 3) * rs * rs / (Phys.G * Phys.hbar)
    }

    static func evaporationTimeSeconds(massKg: Double) -> Double {
        5120 * .pi * pow(Phys.G, 2) * pow(massKg, 3) / (Phys.hbar * pow(Phys.c, 4))
    }

    static func iscoRadius(rSchwarz: Double) -> Double { 3 * rSchwarz }
    static func photonSphereRadius(rSchwarz: Double) -> Double { 1.5 * rSchwarz }

    static func meanDensityInsideSchwarzschild(massKg: Double) -> Double {
        let rs = schwarzschildRadius(massKg: massKg)
        let v = 4.0 / 3.0 * .pi * pow(rs, 3)
        return massKg / v
    }

    static func wienPeakWavelength(tempK: Double) -> Double { 2.897_771_955e-3 / tempK }

    static func eddingtonLuminosityW(massKg: Double) -> Double {
        4 * .pi * Phys.G * massKg * Phys.mProton * Phys.c / Phys.sigmaT
    }

    static func salpeterTimeYears(efficiency eta: Double, eddingtonRatio fEdd: Double = 1.0) -> Double {
        450e6 * eta / max(fEdd, 1e-9)
    }

    static func iscoRadiusOverM(spin aStar: Double) -> Double {
        let z1 = 1 + pow(1 - aStar * aStar, 1.0 / 3.0) * (pow(1 + aStar, 2.0 / 3.0) + pow(1 - aStar, 2.0 / 3.0))
        let z2 = sqrt(3 * aStar * aStar + z1 * z1)
        return 3 + z2 - sqrt((3 - z1) * (3 + z1 + 2 * z2))
    }

    static func bptEfficiency(spin aStar: Double) -> Double {
        let a = min(max(aStar, 0), 0.9998)
        let rPlus = 1 + sqrt(1 - a * a)
        let rI = iscoRadiusOverM(spin: a)
        let sqrtR = sqrt(rI)
        let eIsco = (pow(rI, 1.5) - 2 * sqrtR + a) / (pow(rI, 0.75) * sqrt(pow(rI, 1.5) - 3 * sqrtR + 2 * a))
        _ = rPlus
        return 1 - eIsco
    }

    static func apparentSuperluminalBeta(betaJet: Double, cosTheta: Double) throws -> Double {
        let denom = 1 - betaJet * cosTheta
        guard abs(denom) > 1e-12 else { throw StringTheoryMath.MathError.pole }
        return betaJet * sin(acos(cosTheta)) / denom
    }

    static func chirpMassSolar(m1Solar: Double, m2Solar: Double) -> Double {
        pow(m1Solar * m2Solar, 0.6) / pow(m1Solar + m2Solar, 0.2)
    }

    static func gw150914StrainEstimate(distanceMpc: Double, m1Solar: Double = 36, m2Solar: Double = 29, freqHz: Double = 150) -> Double {
        let mc = chirpMassSolar(m1Solar: m1Solar, m2Solar: m2Solar) * Phys.Astro.massSun
        let d = distanceMpc * 1e6 * Phys.pc
        return 4 * pow(Phys.G * mc, 5.0 / 3.0) * pow(.pi * freqHz, 2.0 / 3.0)
            / (pow(Phys.c, 4) * d)
    }

    static func inspiralTimeSeconds(m1Kg: Double, m2Kg: Double, separationM: Double) -> Double {
        let m = m1Kg + m2Kg, mu = m1Kg * m2Kg / m
        return 5.0 / 256.0 * pow(Phys.c, 5) * pow(separationM, 4)
            / (pow(Phys.G, 3) * m * m * mu)
    }

    static func lcdmAgeGyr(h0: Double = 67.36, omegaM: Double = 0.3153, omegaR: Double = 9.2e-5) -> Double {
        let omegaL = 1 - omegaM - omegaR
        let hInvSec = 3.085_677_581_491_367_3e22 / (h0 * 1000)
        let n = 2000
        var acc = 0.0
        for i in 0..<n {
            let a = (Double(i) + 0.5) / Double(n)
            let eSquared = omegaR / pow(a, 4) + omegaM / pow(a, 3) + omegaL
            acc += 1.0 / (a * sqrt(eSquared))
        }
        return acc * (1.0 / Double(n)) * hInvSec / Phys.Astro.year / 1e9
    }

    static func lookbackTimeGyr(z: Double, h0: Double = 67.36, omegaM: Double = 0.3153) -> Double {
        let ageAtZ = ageAtScaleFactorGyr(a: 1 / (1 + z), h0: h0, omegaM: omegaM)
        return lcdmAgeGyr(h0: h0, omegaM: omegaM) - ageAtZ
    }

    static func ageAtScaleFactorGyr(a: Double, h0: Double = 67.36, omegaM: Double = 0.3153, omegaR: Double = 9.2e-5) -> Double {
        let omegaL = 1 - omegaM - omegaR
        let hInvSec = 3.085_677_581_491_367_3e22 / (h0 * 1000)
        let n = 1500
        var acc = 0.0
        for i in 0..<n {
            let aa = (Double(i) + 0.5) * a / Double(n)
            let eSquared = omegaR / pow(aa, 4) + omegaM / pow(aa, 3) + omegaL
            acc += 1.0 / (aa * sqrt(eSquared))
        }
        return acc * (a / Double(n)) * hInvSec / Phys.Astro.year / 1e9
    }

    static func hubbleDistanceKm(vKmS: Double, h0: Double = 67.36) -> Double { vKmS / h0 }

    static func flatRotationVelocity(kmsAtRef: Double) -> Double { kmsAtRef }

    static func visVivaSpeed(mu: Double, semiMajorM: Double, radiusM: Double) -> Double {
        sqrt(mu * (2.0 / radiusM - 1.0 / semiMajorM))
    }

    static func circularOrbitSpeed(mu: Double, radiusM: Double) -> Double {
        sqrt(mu / radiusM)
    }

    static func hohmannDeltaV(mu: Double, r1: Double, r2: Double) -> (dv1: Double, dv2: Double, total: Double, transferTimeS: Double) {
        let aT = (r1 + r2) / 2
        let v1 = circularOrbitSpeed(mu: mu, radiusM: r1)
        let v2 = circularOrbitSpeed(mu: mu, radiusM: r2)
        let vp = visVivaSpeed(mu: mu, semiMajorM: aT, radiusM: r1)
        let va = visVivaSpeed(mu: mu, semiMajorM: aT, radiusM: r2)
        let t = .pi * sqrt(pow(aT, 3) / mu)
        return (vp - v1, v2 - va, abs(vp - v1) + abs(v2 - va), t)
    }

    static func relativisticRocketMassRatio(deltaVOverC: Double, exhaustVOverC: Double) -> Double {
        exp((1.0 / exhaustVOverC) * atanh(deltaVOverC))
    }

    static func newtonianRocketMassRatio(deltaVOverC: Double, exhaustVOverC: Double) -> Double {
        exp(deltaVOverC / exhaustVOverC)
    }

    static func twinParadox(beta: Double, properYears: Double) -> (earthYears: Double, shipProperYears: Double) {
        let gamma = 1 / sqrt(1 - beta * beta)
        return (gamma * properYears, properYears)
    }

    static func transitDepthPpm(rpOverRstar: Double) -> Double {
        pow(rpOverRstar, 2) * 1e6
    }

    static func radialVelocityAmplitude(planetMassEarth: Double, starMassSolar: Double, periodDays: Double) -> Double {
        let mp = planetMassEarth * Phys.Astro.massEarth
        let ms = starMassSolar * Phys.Astro.massSun
        let p = periodDays * 86_164.0905
        return pow(2 * .pi / p, 1.0 / 3.0) * pow(Phys.G, 1.0 / 3.0) * mp / pow(ms, 2.0 / 3.0)
    }

    static func geometricTransitProbability(starRadiusSolar: Double, semiMajorAU: Double) -> Double {
        (Phys.Astro.radiusSun * starRadiusSolar) / (Phys.AU * semiMajorAU)
    }

    static func kopparapuHZInner(luminositySolar: Double, teffStar: Double = 5780) -> Double {
        let ts = teffStar - 5780
        let seff = 1.107 - 1.332e-4 * ts - 1.58e-8 * ts * ts
        return sqrt(luminositySolar / seff)
    }

    static func kopparapuHZOuter(luminositySolar: Double, teffStar: Double = 5780) -> Double {
        let ts = teffStar - 5780
        let seff = 0.356 + 6.171e-5 * ts + 1.698e-9 * ts * ts
        return sqrt(luminositySolar / seff)
    }

    static func casimirPressure(gapM: Double) -> Double {
        -.pi * .pi * Phys.hbar * Phys.c / (240 * pow(gapM, 4))
    }

    static func casimirEnergyPerArea(gapM: Double) -> Double {
        -.pi * .pi * Phys.hbar * Phys.c / (720 * pow(gapM, 3))
    }

    static func bekensteinBits(radiusM: Double, energyJ: Double) -> Double {
        2 * .pi * radiusM * energyJ / (Phys.hbar * Phys.c * log(2))
    }

    static func cmbPhotonNumberDensity() -> Double {
        410.7
    }

    static func drakeEquation(rate: Double, lifetimeYears: Double) -> Double {
        rate * lifetimeYears
    }

    static func fermiMomentumNeutron(densityKgM3: Double) -> Double {
        let n = densityKgM3 / Phys.mProton
        return Phys.hbar * pow(3 * .pi * .pi * n, 1.0 / 3.0) / Phys.mProton / Phys.c
    }

    static func timeDilationFactor(beta: Double) -> Double {
        1 / sqrt(1 - beta * beta)
    }

    static func kerrCTCRadiusCondition(jOverMc: Double) -> Bool {
        jOverMc > 1.0
    }

    static func goedelThreshold() -> Double {
        log(1 + sqrt(2))
    }

    static func lightDeflectionAngle(massKg: Double, impactParameterM: Double) -> Double {
        4 * Phys.G * massKg / (Phys.c * Phys.c * impactParameterM)
    }
}
