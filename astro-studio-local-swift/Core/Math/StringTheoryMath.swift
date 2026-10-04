import Foundation

enum StringTheoryMath {
    static func etaPartialSum(N: Int) -> Double {
        var s = 0.0
        for n in 1...N { s += Double(n % 2 == 0 ? -1 : 1) * Double(n) }
        return s
    }

    static func smoothCutoffFinitePart(epsilon: Double) -> Double {
        let q = exp(-epsilon)
        let rawSum = q / pow(1 - q, 2)
        return rawSum - 1 / (epsilon * epsilon)
    }

    static func dirichletEtaMinus1ClosedForm() -> Double {
        (1 - pow(2.0, 2)) * zetaMinus1_12()
    }

    static func zetaMinus1_12() -> Double { -1.0 / 12.0 }

    static func virasoroCentralTerm(m: Int, c: Double) -> Double {
        Double(m * m * m - m) * c / 12.0
    }

    static func criticalDimensionBosonic(transverseModes: Int) -> Int {
        transverseModes + 2
    }

    static func superstringCriticalDimension() -> (c: Double, d: Int) { (15.0, 10) }

    static func ghostCentralChargeBC(lambda: Double) -> Double { 1 - 3 * pow(2 * lambda - 1, 2) }
    static func ghostCentralChargeBetaGamma(lambda: Double) -> Double { 2 * (6 * lambda * lambda - 6 * lambda + 1) }
    static func bosonicGhostBalance(d: Int) -> Double {
        Double(d) + ghostCentralChargeBC(lambda: 2)
    }
    static func superGhostBalance(d: Int) -> Double {
        1.5 * Double(d) + ghostCentralChargeBC(lambda: 2) + ghostCentralChargeBetaGamma(lambda: 1.5)
    }

    static func p24(_ N: Int) -> Int {
        let k = 24
        var dp = [Int](repeating: 0, count: N + 1)
        dp[0] = 1
        for part in 1...k where part <= N {
            for n in part...N { dp[n] += dp[n - part] }
        }
        return dp[N]
    }

    static func hagedornSlope(betaH: Double = 4.0) -> Double { betaH }

    static func alpha(s: Double, alphaPrime: Double = 1.0) -> Double { 1 + alphaPrime * s }

    static func logGamma(_ x: Double) -> Double {
        if x < 0.5 {
            return log(abs(.pi / sin(.pi * x))) - logGamma(1 - x)
        }
        let c1 = 76.18009172947146, c2 = -86.50532032941677, c3 = 24.01409824083091
        let c4 = -1.231739572450155, c5 = 0.1208650973866179e-2, c6 = -0.5395239384953e-5
        var y = x
        var ser = 1.000000000190015
        for c in [c1, c2, c3, c4, c5, c6] {
            y += 1.0
            ser += c / y
        }
        let tmp = (x + 0.5) * log(x + 5.5) - (x + 5.5)
        return tmp + log(2.506_628_274_631_0005 * ser / x)
    }

    static func signedLogGamma(_ v: Double, sign: inout Double) -> Double {
        if v < 0 {
            let s: Double = (.pi / sin(.pi * v)) < 0 ? -1 : 1
            sign *= s
            return log(abs(.pi / sin(.pi * v))) - logGamma(1 - v)
        }
        return logGamma(v)
    }

    static func veneziano(s: Double, t: Double, alphaPrime: Double = 1.0) throws -> Double {
        let asv = regge(s, alphaPrime)
        let at = regge(t, alphaPrime)
        let gx = -asv, gy = -at
        if isPole(gx) || isPole(gy) { throw MathError.pole }
        let denomArg = 1 - asv - at
        if isPole(denomArg) { throw MathError.pole }
        var sign = 1.0
        let lgx = signedLogGamma(gx, sign: &sign)
        let lgy = signedLogGamma(gy, sign: &sign)
        let denom = logGamma(denomArg)
        if denom.isInfinite || denom.isNaN { throw MathError.pole }
        return sign * exp(lgx + lgy - denom)
    }

    private static func regge(_ x: Double, _ alphaPrime: Double) -> Double { 1 + alphaPrime * x }

    private static func isPole(_ v: Double) -> Bool {
        v <= 0 && abs(v.rounded(.towardZero) - v) < 1e-12 && v.truncatingRemainder(dividingBy: 1) == 0
    }

    enum MathError: Error { case pole }

    static func kacRoots(c: Double) -> (h11: Double, h12: Double, h21: Double) {
        ((1 - c) / 24, (5 - c) / 24, (5 - c) / 24)
    }

    static func kacDeterminantLevel2(h: Double, c: Double) -> Double {
        let r = kacRoots(c: c)
        return 32 * (h - r.h11) * (h - r.h12) * (h - r.h21)
    }

    static func levelMass(D: Int, levelN: Int, intercept a: Double = 1.0) -> Double {
        (Double(levelN) - a) / Double(alphaPrimeForD(D))
    }

    private static func alphaPrimeForD(_ D: Int) -> Int { 1 }

    static func so32Dimension(rank: Int = 16) -> Int { rank * (rank - 1) }
    static func e8Dimension() -> Int { 248 }
    static func anomalyGroupDimensions() -> (so32: Int, e8e8: Int) { (496, 496) }

    static func warpEnergy(R: Double, vOverC: Double, deltaThickness: Double) -> Double {
        -pow(vOverC, 2) * pow(R, 2) / (36.0 * deltaThickness)
    }

    static func fordRomanMaxDelta(R: Double) -> Double {
        R * 3.9e-39
    }

    static func ftlArrivalPrimeTime(distanceMeters: Double, ftlSpeedOverC: Double, observerBeta: Double) -> Double {
        let gamma = 1.0 / sqrt(1 - observerBeta * observerBeta)
        let t = distanceMeters / (ftlSpeedOverC * Phys.c)
        return gamma * (t - observerBeta * distanceMeters / Phys.c)
    }

    static func formsCTC(distanceMeters: Double, ftlSpeedOverC: Double, observerBeta: Double) -> Bool {
        guard ftlSpeedOverC > 1, observerBeta < 1 else { return false }
        return ftlArrivalPrimeTime(distanceMeters: distanceMeters, ftlSpeedOverC: ftlSpeedOverC, observerBeta: observerBeta) < 0
    }
}
