import Foundation

enum Phys {
    static let c: Double = 299_792_458
    static let G: Double = 6.6743e-11
    static let hbar: Double = 1.054_571_817e-34
    static let h: Double = 6.626_070_15e-34
    static let kB: Double = 1.380_649e-23
    static let sigmaSB: Double = 5.670_374_419e-8
    static let eCharge: Double = 1.602_176_634e-19
    static let mElectron: Double = 9.109_383_7139e-31
    static let mProton: Double = 1.672_621_925_95e-27
    static let amu: Double = 1.660_539_068_92e-27
    static let AU: Double = 1.495_978_707e11
    static let pc: Double = 3.085_677_581_491_367_3e16
    static let ly: Double = 9.460_730_472_580_8e15
    static let sigmaT: Double = 6.652_458_7321e-29

    public enum Astro {
        public static let massSun: Double = 1.988_47e30
        public static let radiusSun: Double = 6.957e8
        public static let lumSun: Double = 3.828e26
        public static let massEarth: Double = 5.972_17e24
        public static let radiusEarth: Double = 6.371e6
        public static let muEarth: Double = 3.986_004_356_509e14
        public static let year: Double = 3.155_76e7
    }

    static func log10(_ x: Double) -> Double { Foundation.log10(x) }
    static func exp(_ x: Double) -> Double { Foundation.exp(x) }
}
