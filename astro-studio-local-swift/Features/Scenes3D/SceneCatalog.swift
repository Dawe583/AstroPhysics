import SwiftUI

enum SceneCatalog {
    static let all: [(id: String, title: String, caption: String, defaultParams: [String: Double])] = [
        ("black-hole", "Black Hole", "Schwarzschild horizon · photon ring at 2.6 r_s · Doppler-boosted disk", ["incl": 78, "massScale": 1]),
        ("quasar", "Quasar", "Accretion disk feeding twin relativistic jets through a dusty torus", ["jetBeta": 0.7, "torusTilt": 55]),
        ("galaxy", "Galaxy", "Log-spiral disk with switchable rotation curve · flat mode = dark halo", ["stars": 6500, "omegaMode": 1, "collision": 0]),
        ("curvature", "Curvature", "Embedding diagram · spacetime dips by z ∝ −k/√(r²+ε)", ["mass": 1, "binary": 0]),
        ("grav-waves", "Grav Waves", "Quadrupole ripples radiating from a compact binary", ["speed": 1, "amp": 1]),
        ("timemachine", "Time Machine", "Light-cone pair on a worldline · Gödel tilt breaks causality", ["mode": 0]),
        ("wormhole", "Wormhole", "Morris-Thorne embedding · flare-out throat r(z) = √(b₀ᶻ + z²)", ["throatR": 1.1, "shapeExp": 1]),
        ("warp-bubble", "Warp Bubble", "York-time lattice · contracted ahead, expanded behind", ["R": 3, "delta": 0.9, "v": 1]),
        ("pulsar", "Pulsar", "Dipole beacon sweeping twin beams every P ms", ["periodMs": 1400, "tilt": 32]),
        ("starship", "Starship", "Constant proper acceleration · relativistic speed lines", ["accelG": 1.5, "distLy": 12]),
        ("transit", "Transit", "Exoplanet crossing its star · flux dips at conjunction", ["aAu": 1.4, "inclDeg": 6]),
        ("orbital", "Orbital", "Elliptical satellite · prograde burn raises apoapsis", ["dvStep": 1])
    ]

    static func meta(for id: String) -> (id: String, title: String, caption: String, defaultParams: [String: Double])? {
        all.first { $0.id == id }
    }
}
