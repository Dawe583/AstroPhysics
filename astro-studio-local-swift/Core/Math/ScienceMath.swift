import Foundation

enum ScienceMath {
    static let rydbergConstant: Double = 1.097_373_156_816e7
    static let airIndexFactor: Double = 1.000_29

    static func rydbergWavelengthNm(finalN: Int, initialN: Int) -> Double {
        rydbergWavelengthVacuumNm(finalN: finalN, initialN: initialN) / airIndexFactor
    }

    static func rydbergWavelengthVacuumNm(finalN: Int, initialN: Int) -> Double {
        guard finalN >= 1, initialN > finalN else { return .nan }
        let rH = rydbergConstant / (1 + Phys.mElectron / Phys.mProton)
        let inv = rH * (1 / pow(Double(finalN), 2) - 1 / pow(Double(initialN), 2))
        guard inv > 0 else { return .nan }
        return 1e9 / inv
    }

    static func planckSpectralRadiance(wavelengthNm: Double, tempK: Double) -> Double {
        guard wavelengthNm > 0, tempK > 0 else { return 0 }
        let l = wavelengthNm * 1e-9
        let x = Phys.h * Phys.c / (l * Phys.kB * tempK)
        guard x < 700 else { return 0 }
        return 2 * Phys.h * Phys.c * Phys.c / (pow(l, 5) * expm1(x))
    }

    static func wienPeakNm(tempK: Double) -> Double {
        AstroMath.wienPeakWavelength(tempK: tempK) * 1e9
    }

    static func deBroglieWavelengthNm(momentumOrMassKg: Double, velocity: Double? = nil) -> Double {
        let p = velocity.map { momentumOrMassKg * $0 } ?? momentumOrMassKg
        guard p.isFinite, p > 0 else { return .nan }
        return 1e9 * Phys.h / p
    }

    static func deBroglieElectron(energyEv: Double) -> Double {
        guard energyEv.isFinite, energyEv > 0 else { return .nan }
        let e = energyEv * Phys.eCharge
        let pc = (e * (e + 2 * Phys.mElectron * Phys.c * Phys.c)).squareRoot()
        return 1e9 * Phys.h * Phys.c / pc
    }

    static func distanceModulus(apparentMag: Double, absoluteMag: Double) -> Double {
        apparentMag - absoluteMag
    }

    static func distanceFromModulus(_ modulus: Double) -> Double {
        pow(10, modulus / 5 + 1)
    }

    static func parsecToLightYears(_ parsecs: Double) -> Double {
        parsecs * Phys.pc / Phys.ly
    }

    static func fluxFromMagnitude(mag: Double, zeroPoint: Double = 1.0) -> Double {
        zeroPoint * pow(10, -0.4 * mag)
    }

    static func magnitudeFromFlux(flux: Double, zeroPoint: Double = 1.0) -> Double {
        guard flux > 0, zeroPoint > 0 else { return .nan }
        return -2.5 * log10(flux / zeroPoint)
    }

    static func julianDate(year: Int, month: Int, day: Int, hourUTC: Double) -> Double {
        let a = (14 - month) / 12
        let y = year + 4800 - a
        let m = month + 12 * a - 3
        let jdn = day + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045
        return Double(jdn) - 0.5 + hourUTC / 24
    }

    static func modifiedJulianDate(jd: Double) -> Double {
        jd - 2_400_000.5
    }

    static func gmstDegrees(jd: Double) -> Double {
        let t = (jd - 2_451_545.0) / 36525.0
        var secs = 67310.54841 + (876600.0 * 3600.0 + 8640184.812866) * t
            + 0.093104 * t * t - 6.2e-6 * t * t * t
        secs = secs.truncatingRemainder(dividingBy: 86400)
        if secs < 0 { secs += 86400 }
        return secs / 240
    }

    static func lstDegrees(jd: Double, lonDegEast: Double) -> Double {
        var l = gmstDegrees(jd: jd) + lonDegEast
        l = l.truncatingRemainder(dividingBy: 360)
        if l < 0 { l += 360 }
        return l
    }

    static func altAz(raHours: Double, decDeg: Double, latDeg: Double, lonDeg: Double, jd: Double) -> (alt: Double, az: Double) {
        let d2r = Double.pi / 180
        var ha = lstDegrees(jd: jd, lonDegEast: lonDeg) - raHours * 15
        ha = ha.truncatingRemainder(dividingBy: 360)
        if ha > 180 { ha -= 360 }
        if ha < -180 { ha += 360 }
        let h = ha * d2r
        let phi = latDeg * d2r
        let dec = decDeg * d2r
        let east = -cos(dec) * sin(h)
        let north = sin(dec) * cos(phi) - cos(dec) * cos(h) * sin(phi)
        let up = sin(dec) * sin(phi) + cos(dec) * cos(h) * cos(phi)
        let alt = asin(max(-1, min(1, up))) / d2r
        var az = atan2(east, north) / d2r
        if az < 0 { az += 360 }
        return (alt, az)
    }

    static func signedGamma(_ x: Double) -> Double {
        var sign = 1.0
        let lg = StringTheoryMath.signedLogGamma(x, sign: &sign)
        return sign * exp(lg)
    }

    static func besselJ0(x: Double) -> Double {
        let ax = abs(x)
        if ax < 8 {
            let y = x * x
            let num = 57568490574.0 + y * (-13362590354.0 + y * (651619640.7 + y * (-11214424.18 + y * (77392.33017 + y * (-184.9052456)))))
            let den = 57568490411.0 + y * (1029532985.0 + y * (9494680.718 + y * (59272.64853 + y * 267.8532712)))
            return num / den
        }
        let z = 8 / ax
        let y = z * z
        let xx = ax - 0.785398164
        let p = 1.0 + y * (-0.1098628627e-2 + y * (0.2734510407e-4 + y * (-0.2073370639e-5 + y * 0.2093887211e-6)))
        let q = y * (-0.1562499995e-1 + y * (0.1430488765e-3 + y * (-0.6911147651e-5 + y * (0.7621095161e-6 + y * (-0.934935152e-7)))))
        return (0.636619772 / ax).squareRoot() * (cos(xx) * p - z * sin(xx) * q)
    }

    static func besselJ1(x: Double) -> Double {
        let ax = abs(x)
        var ans: Double
        if ax < 8 {
            let y = x * x
            let num = x * (72362614232.0 + y * (-7895059235.0 + y * (242396853.1 + y * (-2972611.439 + y * (15704.48260 + y * (-30.16036606))))))
            let den = 144725228442.0 + y * (2300535178.0 + y * (18583304.74 + y * (99447.43394 + y * 376.9991397)))
            ans = num / den
        } else {
            let z = 8 / ax
            let y = z * z
            let xx = ax - 2.356194491
            let p = 1.0 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 + y * (-0.240337019e-6))))
            let q = 0.04687499995 + y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6)))
            ans = (0.636619772 / ax).squareRoot() * (cos(xx) * p - z * sin(xx) * q)
        }
        return x < 0 ? -ans : ans
    }

    static func zeta(_ s: Double) -> Double {
        guard s.isFinite else { return .nan }
        if abs(s - 1) < 1e-9 { return .infinity }
        if s <= 0 {
            if abs(s) < 1e-12 { return -0.5 }
            let fe = pow(2, s) * pow(.pi, s - 1) * sin(.pi * s / 2) * exp(StringTheoryMath.logGamma(1 - s))
            return fe * etaAccelZeta(1 - s)
        }
        if s > 1 { return etaAccelZeta(s) }
        return hasseZeta(s)
    }

    private static func etaAccelZeta(_ s: Double) -> Double {
        var work = (1...96).map { pow(Double($0), -s) }
        var eta = 0.0
        var coef = 0.5
        for _ in 0..<work.count {
            eta += work[0] * coef
            coef /= 2
            for i in 0..<(work.count - 1) { work[i] -= work[i + 1] }
            work.removeLast()
        }
        return eta / (1 - pow(2, 1 - s))
    }

    private static func hasseZeta(_ s: Double) -> Double {
        let nMax = 64
        var outer = 0.0
        for n in 0...nMax {
            var inner = 0.0
            var binom = 1.0
            for k in 0...n {
                if k > 0 { binom *= Double(n - k + 1) / Double(k) }
                inner += (k % 2 == 0 ? 1 : -1) * binom / pow(Double(k + 1), s)
            }
            outer += inner / pow(2, Double(n + 1))
        }
        return outer / (1 - pow(2, 1 - s))
    }
}
