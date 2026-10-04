import SwiftUI
import SceneKit

public struct Scene3DConfig: Hashable {
    public let sceneID: String
    public var params: [String: Double]
    public var autoRotate: Bool

    public init(sceneID: String, params: [String: Double] = [:], autoRotate: Bool = true) {
        self.sceneID = sceneID
        self.params = params
        self.autoRotate = autoRotate
    }
}

struct BuiltScene3D {
    let scene: SCNScene
    let pointOfView: SCNNode?
}

public struct Scene3DView: View {
    let config: Scene3DConfig
    let built: BuiltScene3D?

    public init(config: Scene3DConfig) {
        self.config = config
        if SceneFactory.knownIDs.contains(config.sceneID) {
            let scene = SceneFactory.make(config.sceneID, params: config.params)
            self.built = BuiltScene3D(scene: scene, pointOfView: SceneFactory.pointOfView(in: scene))
        } else {
            self.built = nil
        }
    }

    @State private var playing = true

    public var body: some View {
        Group {
            if let built, let pov = built.pointOfView {
                sceneBody(built.scene, pov: pov)
            } else {
                Scene3DFallback(sceneID: config.sceneID)
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    @ViewBuilder
    private func sceneBody(_ scene: SCNScene, pov: SCNNode) -> some View {
        ZStack(alignment: .topLeading) {
            SceneView(
                scene: scene,
                pointOfView: pov,
                options: [.allowsCameraControl, .jitteringEnabled]
            )
            .ignoresSafeArea(edges: [])
            VStack(spacing: 8) {
                HStack(alignment: .top, spacing: 8) {
                    captionChip
                    Spacer()
                    playButton
                }
                Spacer()
            }
            .padding(10)
        }
        .onAppear { applyControls(to: scene) }
        .onChange(of: config) { _, _ in applyControls(to: scene) }
        .onChange(of: playing) { _, _ in scene.isPaused = !playing }
    }

    private var captionChip: some View {
        Text(Scene3DCaption.derive(id: config.sceneID, params: config.params))
            .font(.system(size: 10, weight: .semibold, design: .monospaced))
            .foregroundStyle(LabPaletteLocal.accent(true))
            .padding(.horizontal, 9)
            .padding(.vertical, 5)
            .background(
                RoundedRectangle(cornerRadius: 7, style: .continuous)
                    .fill(Color.black.opacity(0.42))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 7, style: .continuous)
                    .strokeBorder(LabPaletteLocal.accent(true).opacity(0.30), lineWidth: 0.7)
            )
            .lineLimit(1)
            .minimumScaleFactor(0.6)
    }

    private var playButton: some View {
        Button {
            playing.toggle()
        } label: {
            Image(systemName: playing ? "pause.fill" : "play.fill")
                .font(.system(size: 10, weight: .bold))
                .foregroundStyle(LabPaletteLocal.accent(true))
                .frame(width: 24, height: 24)
                .background(Circle().fill(Color.black.opacity(0.42)))
                .overlay(Circle().strokeBorder(LabPaletteLocal.accent(true).opacity(0.30), lineWidth: 0.7))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(playing ? "Pause scene" : "Play scene")
    }

    private func applyControls(to scene: SCNScene) {
        guard let orbit = SceneFactory.orbitNode(in: scene) else { return }
        orbit.removeAction(forKey: "spin")
        if config.autoRotate, let spin = SceneFactory.spinAction(for: config.sceneID) {
            orbit.runAction(spin, forKey: "spin")
        }
        scene.isPaused = !playing
    }
}

struct Scene3DFallback: View {
    let sceneID: String

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .fill(Color(red: 0.02, green: 0.03, blue: 0.05))
            VStack(spacing: 8) {
                Image(systemName: "cube.transparent")
                    .font(.system(size: 26, weight: .light))
                    .foregroundStyle(LabPaletteLocal.accent(true).opacity(0.7))
                Text("\(sceneID.uppercased()) · OFFLINE")
                    .font(.system(size: 10, weight: .semibold, design: .monospaced))
                    .foregroundStyle(Color.white.opacity(0.55))
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

enum LabPaletteLocal {
    static func accent(_ dark: Bool) -> Color {
        dark ? Color(red: 0.34, green: 0.90, blue: 1.0) : Color(red: 0.03, green: 0.57, blue: 0.70)
    }
}

enum Scene3DCaption {
    static func derive(id: String, params: [String: Double]) -> String {
        let p = ParamBox(params)
        switch id {
        case "black-hole":
            return "BLACK HOLE · r_ISCO = 3 r_s"
        case "quasar":
            return String(format: "QUASAR · β_JET = %.2f c", p.get("jetBeta", 0.7))
        case "galaxy":
            let flat = p.get("omegaMode", 1) >= 0.5
            let colliding = p.get("collision", 0) >= 0.5
            let law = flat ? "FLAT HALO" : "KEPLERIAN"
            return colliding ? "GALAXY · \(law) · MERGER" : "GALAXY · \(law)"
        case "curvature":
            let bin = p.get("binary", 0) >= 0.5
            return bin ? "CURVATURE · BINARY WELLS" : "CURVATURE · z ∝ −k/r"
        case "grav-waves":
            return String(format: "GRAV-WAVES · QUADRUPOLE · f = %.2f Hz", p.get("speed", 1))
        case "timemachine":
            let tilted = p.get("mode", 0) >= 1
            return tilted ? "TIME MACHINE · GÖDEL TILT" : "TIME MACHINE · FLAT CONE"
        case "wormhole":
            return String(format: "WORMHOLE · THROAT b₀ = %.1f", p.get("throatR", 1.1))
        case "warp-bubble":
            return String(format: "WARP BUBBLE · R = %.1f · v = %.1f c", p.get("R", 3), p.get("v", 1))
        case "pulsar":
            return String(format: "PULSAR · P = %.0f ms", p.get("periodMs", 1400))
        case "starship":
            return String(format: "STARSHIP · a = %.1f g · D = %.0f ly", p.get("accelG", 1.5), p.get("distLy", 12))
        case "transit":
            return String(format: "TRANSIT · a = %.1f AU · i = %.0f°", p.get("aAu", 1.4), p.get("inclDeg", 6))
        case "orbital":
            return String(format: "ORBITAL · Δv STEP %.1f", p.get("dvStep", 1))
        default:
            return id.uppercased()
        }
    }
}

struct ParamBox {
    let raw: [String: Double]

    init(_ raw: [String: Double]) {
        self.raw = raw
    }

    func get(_ key: String, _ def: Double) -> Double { raw[key] ?? def }

    func get(_ key: String, _ def: Double, in range: ClosedRange<Double>) -> Double {
        min(range.upperBound, max(range.lowerBound, raw[key] ?? def))
    }
}
