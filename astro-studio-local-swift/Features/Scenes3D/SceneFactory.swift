#if canImport(UIKit)
import UIKit
typealias PlatformColor = UIColor
#else
import AppKit
typealias PlatformColor = NSColor
#endif

import SwiftUI
import SceneKit
import QuartzCore

enum SceneFactory {
    static let knownIDs: Set<String> = [
        "black-hole", "quasar", "galaxy", "curvature", "grav-waves", "timemachine",
        "wormhole", "warp-bubble", "pulsar", "starship", "transit", "orbital"
    ]

    static func make(_ id: String, params: [String: Double]) -> SCNScene {
        switch id {
        case "black-hole": return blackHole(params)
        case "quasar": return quasar(params)
        case "galaxy": return galaxy(params)
        case "curvature": return curvature(params)
        case "grav-waves": return gravWaves(params)
        case "timemachine": return timeMachine(params)
        case "wormhole": return wormhole(params)
        case "warp-bubble": return warpBubble(params)
        case "pulsar": return pulsar(params)
        case "starship": return starship(params)
        case "transit": return transit(params)
        case "orbital": return orbital(params)
        default: return baseScene(camPos: SIMD3(0, 6, 16), fov: 45).scene
        }
    }

    static func pointOfView(in scene: SCNScene) -> SCNNode? {
        scene.rootNode.childNode(withName: "PointOfView", recursively: true)
    }

    static func orbitNode(in scene: SCNScene) -> SCNNode? {
        scene.rootNode.childNode(withName: "CameraOrbit", recursively: false)
    }

    static func spinAction(for id: String) -> SCNAction? {
        let duration: TimeInterval
        switch id {
        case "galaxy": duration = 110
        case "black-hole", "quasar": duration = 70
        default: duration = 60
        }
        return .repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: duration))
    }

    // MARK: - Shared plumbing

    private static func baseScene(camPos: SIMD3<Double>, fov: Double) -> (scene: SCNScene, orbit: SCNNode) {
        let scene = SCNScene()
        scene.background.contents = PlatformColor(red: 0.012, green: 0.02, blue: 0.035, alpha: 1)

        let target = SCNNode()
        target.name = "LookTarget"
        scene.rootNode.addChildNode(target)

        let camera = SCNCamera()
        camera.fieldOfView = CGFloat(fov)
        camera.zFar = 900
        let camNode = SCNNode()
        camNode.name = "PointOfView"
        camNode.camera = camera
        camNode.position = SCNVector3(camPos.x, camPos.y, camPos.z)
        let constraint = SCNLookAtConstraint(target: target)
        constraint.isGimbalLockEnabled = true
        camNode.constraints = [constraint]

        let orbit = SCNNode()
        orbit.name = "CameraOrbit"
        orbit.addChildNode(camNode)
        scene.rootNode.addChildNode(orbit)
        return (scene, orbit)
    }


    private static func vec(_ x: Double, _ y: Double, _ z: Double) -> SCNVector3 {
        #if os(macOS)
        return SCNVector3(CGFloat(x), CGFloat(y), CGFloat(z))
        #else
        return SCNVector3(Float(x), Float(y), Float(z))
        #endif
    }

    private static func eul(_ dx: Double = 0, _ dy: Double = 0, _ dz: Double = 0) -> SCNVector3 {
        vec(dx * .pi / 180, dy * .pi / 180, dz * .pi / 180)
    }

    private static func emissive(_ color: PlatformColor, opacity: CGFloat = 1, additive: Bool = false) -> SCNMaterial {
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = color
        m.emission.contents = color
        m.isDoubleSided = true
        if additive { m.blendMode = .add; m.writesToDepthBuffer = false } else { m.blendMode = .alpha }
        m.transparencyMode = .aOne
        var rr: CGFloat = 0, gg: CGFloat = 0, bb: CGFloat = 0, aa: CGFloat = 0
        color.getRed(&rr, green: &gg, blue: &bb, alpha: &aa)
        let tinted = PlatformColor(red: min(rr * opacity, 1), green: min(gg * opacity, 1), blue: min(bb * opacity, 1), alpha: aa * opacity)
        m.diffuse.contents = tinted
        m.emission.contents = tinted
        return m
    }

    private static func starField(count: Int, radius: Double, seed: UInt64) -> SCNNode {
        var rng = SeededRandom(seed: seed)
        var pts: [SIMD3<Float>] = []
        var cols: [SIMD3<Float>] = []
        pts.reserveCapacity(count)
        cols.reserveCapacity(count)
        for _ in 0..<count {
            let u = rng.range(-1, 1), v = rng.range(-1, 1), w = rng.next()
            let s2 = u * u + v * v
            guard s2 < 1 else { continue }
            let r = radius * (0.55 + 0.45 * w)
            let sq = sqrt(1 - s2)
            let phi = rng.range(0, .pi * 2)
            let dir = SIMD3(Float(u * sq), Float(cos(phi) * sq), Float(v * sq))
            pts.append(dir * Float(r))
            let t = rng.next()
            let base: SIMD3<Float> = t > 0.85 ? SIMD3(0.75, 0.85, 1.0) : (t > 0.7 ? SIMD3(1.0, 0.9, 0.78) : SIMD3(0.9, 0.94, 1.0))
            cols.append(base * Float(0.25 + 0.65 * pow(rng.next(), 2.4)))
        }
        return pointCloud(points: pts, colors: cols, size: 1.8)
    }

    private static func pointCloud(points: [SIMD3<Float>], colors: [SIMD3<Float>], size: CGFloat, additive: Bool = true) -> SCNNode {
        var pos = points
        var col = colors
        let posData = pos.withUnsafeBufferPointer { Data(buffer: $0) }
        let colData = col.withUnsafeBufferPointer { Data(buffer: $0) }
        let posSource = SCNGeometrySource(
            data: posData, semantic: .vertex, vectorCount: pos.count,
            usesFloatComponents: true, componentsPerVector: 3,
            bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0,
            dataStride: MemoryLayout<Float>.size * 3
        )
        let colSource = SCNGeometrySource(
            data: colData, semantic: .color, vectorCount: col.count,
            usesFloatComponents: true, componentsPerVector: 3,
            bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0,
            dataStride: MemoryLayout<Float>.size * 3
        )
        let element = SCNGeometryElement(data: nil as Data?, primitiveType: .point, primitiveCount: max(pos.count, 1), bytesPerIndex: 0)
        element.pointSize = size
        element.minimumPointScreenSpaceRadius = 0.5
        element.maximumPointScreenSpaceRadius = size * 2
        let geo = SCNGeometry(sources: [posSource, colSource], elements: [element])
        let mat = emissive(.white, opacity: 1, additive: additive)
        mat.lightingModel = .constant
        geo.materials = [mat]
        let node = SCNNode(geometry: geo)
        return node
    }

    static func makeRevolveGeometry(profile: [(r: Double, z: Double)], segments: Int) -> SCNGeometry {
        let rings = profile.count
        let stride = segments + 1
        var verts: [SIMD3<Float>] = []
        var norms: [SIMD3<Float>] = []
        var uv: [SIMD2<Float>] = []
        verts.reserveCapacity(rings * stride)
        norms.reserveCapacity(rings * stride)
        uv.reserveCapacity(rings * stride)
        for i in 0..<rings {
            let r = profile[i].r
            let z = profile[i].z
            let rp = profile[max(i - 1, 0)].r
            let zp = profile[max(i - 1, 0)].z
            let drdz: Double = i == 0 ? 0 : (r - rp) / max(z - zp, 1e-6)
            for j in 0...segments {
                let theta = Double(j) / Double(segments) * .pi * 2
                let c = cos(theta), s = sin(theta)
                verts.append(SIMD3(Float(r * c), Float(z), Float(r * s)))
                let n = SIMD3(Float(c), Float(-drdz), Float(s))
                let len = max(simd_length(n), 1e-5)
                norms.append(n / len)
                uv.append(SIMD2(Float(j) / Float(segments), Float(i) / Float(max(rings - 1, 1))))
            }
        }
        var idx: [UInt16] = []
        idx.reserveCapacity((rings - 1) * segments * 6)
        if rings > 1 {
            for i in 0..<(rings - 1) {
                for j in 0..<segments {
                    let a = UInt16(i * stride + j)
                    let b = a + UInt16(stride)
                    let c = a + 1
                    let d = b + 1
                    idx.append(contentsOf: [a, b, c, b, d, c])
                }
            }
        }
        let vertData = verts.withUnsafeBufferPointer { Data(buffer: $0) }
        let normData = norms.withUnsafeBufferPointer { Data(buffer: $0) }
        let uvData = uv.withUnsafeBufferPointer { Data(buffer: $0) }
        let sources = [
            SCNGeometrySource(data: vertData, semantic: .vertex, vectorCount: verts.count, usesFloatComponents: true, componentsPerVector: 3, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 3),
            SCNGeometrySource(data: normData, semantic: .normal, vectorCount: norms.count, usesFloatComponents: true, componentsPerVector: 3, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 3),
            SCNGeometrySource(data: uvData, semantic: .texcoord, vectorCount: uv.count, usesFloatComponents: true, componentsPerVector: 2, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 2)
        ]
        let triElement = SCNGeometryElement(indices: idx, primitiveType: .triangles)
        return SCNGeometry(sources: sources, elements: [triElement])
    }

    private struct SeededRandom {
        private var state: UInt64

        init(seed: UInt64) {
            state = seed == 0 ? 0x9E3779B97F4A7C15 : seed
        }

        mutating func next() -> Double {
            state = state &* 6364136223846793005 &+ 1442695040888963407
            return Double((state >> 11) & 0x1FFFFFFFFFFFFF) / Double(0x20000000000000)
        }

        mutating func range(_ lo: Double, _ hi: Double) -> Double {
            lo + (hi - lo) * next()
        }

        mutating func gauss() -> Double {
            let u = max(next(), 1e-9), v = next()
            return sqrt(-2 * log(u)) * cos(2 * .pi * v)
        }
    }

    private struct GridField {
        let nx: Int
        let nz: Int
        let width: Double
        let depth: Double
        let height: (Double, Double, Double) -> Double

        func geometry(t: Double) -> SCNGeometry {
            let vc = (nx + 1) * (nz + 1)
            var verts: [SIMD3<Float>] = []
            var norms: [SIMD3<Float>] = []
            verts.reserveCapacity(vc)
            norms.reserveCapacity(vc)
            let ex = width / Double(nx) * 0.5
            let ez = depth / Double(nz) * 0.5
            for i in 0...nx {
                let x = -width / 2 + width * Double(i) / Double(nx)
                for j in 0...nz {
                    let z = -depth / 2 + depth * Double(j) / Double(nz)
                    let y = height(x, z, t)
                    verts.append(SIMD3(Float(x), Float(y), Float(z)))
                    let hx = (height(x + ex, z, t) - height(x - ex, z, t)) / (2 * ex)
                    let hz = (height(x, z + ez, t) - height(x, z - ez, t)) / (2 * ez)
                    let n = simd_normalize(SIMD3(Float(-hx), 1, Float(-hz)))
                    norms.append(n)
                }
            }
            var tris: [UInt16] = []
            var lines: [UInt16] = []
            tris.reserveCapacity(nx * nz * 6)
            lines.reserveCapacity((nx + 1) * nz * 2 + (nz + 1) * nx * 2)
            func idx(_ i: Int, _ j: Int) -> UInt16 { UInt16(i * (nz + 1) + j) }
            for i in 0...nx {
                for j in 0...nz {
                    if i < nx && j < nz {
                        let a = idx(i, j), b = idx(i + 1, j), c = idx(i, j + 1), d = idx(i + 1, j + 1)
                        tris.append(contentsOf: [a, b, c, b, d, c])
                    }
                    if i < nx { lines.append(idx(i, j)); lines.append(idx(i + 1, j)) }
                    if j < nz { lines.append(idx(i, j)); lines.append(idx(i, j + 1)) }
                }
            }
            let vertData = verts.withUnsafeBufferPointer { Data(buffer: $0) }
            let normData = norms.withUnsafeBufferPointer { Data(buffer: $0) }
            let sources = [
                SCNGeometrySource(data: vertData, semantic: .vertex, vectorCount: verts.count, usesFloatComponents: true, componentsPerVector: 3, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 3),
                SCNGeometrySource(data: normData, semantic: .normal, vectorCount: norms.count, usesFloatComponents: true, componentsPerVector: 3, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 3)
            ]
            let triEl = SCNGeometryElement(indices: tris, primitiveType: .triangles)
            let lineEl = SCNGeometryElement(indices: lines, primitiveType: .line)
            let geo = SCNGeometry(sources: sources, elements: [triEl, lineEl])
            let fill = SCNMaterial()
            fill.lightingModel = .constant
            fill.diffuse.contents = PlatformColor(red: 0.06, green: 0.10, blue: 0.15, alpha: 0.5)
            fill.isDoubleSided = true
            fill.blendMode = .alpha
            fill.transparencyMode = .aOne
            let wire = emissive(LabColor.accent, opacity: 0.32, additive: true)
            geo.materials = [fill, wire]
            return geo
        }
    }

    private enum LabColor {
        static let accent = PlatformColor(red: 0.34, green: 0.90, blue: 1.0, alpha: 1)
        static let warmWhite = PlatformColor(red: 1.0, green: 0.95, blue: 0.86, alpha: 1)
        static let orange = PlatformColor(red: 1.0, green: 0.42, blue: 0.08, alpha: 1)
        static let deepOrange = PlatformColor(red: 0.70, green: 0.20, blue: 0.05, alpha: 1)
        static let pink = PlatformColor(red: 1.0, green: 0.62, blue: 0.81, alpha: 1)
        static let paleBlue = PlatformColor(red: 0.86, green: 0.92, blue: 1.0, alpha: 1)
    }

    private static func attachGridAnimator(node: SCNNode, field: GridField) {
        var clock: Double = 0
        var last: Double = CACurrentMediaTime()
        node.geometry = field.geometry(t: 0)
        let tick = SCNAction.customAction(duration: 100_000) { node, _ in
            let now = CACurrentMediaTime()
            clock += min(now - last, 0.05)
            last = now
            node.geometry = field.geometry(t: clock)
        }
        node.runAction(.repeatForever(tick))
    }

    // MARK: - black-hole

    private static func blackHole(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let r = p.get("massScale", 1, in: 0.6...1.6)
        let incl = p.get("incl", 78, in: 10...90)
        let count = Int(p.get("diskParticles", 1500, in: 400...2500))
        let (scene, _) = baseScene(camPos: SIMD3(0, 4.6 * r, 14 * r), fov: 44)

        scene.rootNode.addChildNode(starField(count: 1400, radius: 170, seed: 0xB10001A))

        let horizon = SCNNode(geometry: SCNSphere(radius: CGFloat(r)))
        horizon.geometry?.materials = [emissive(.black)]
        scene.rootNode.addChildNode(horizon)

        let shellGeo = SCNSphere(radius: CGFloat(r * 1.04))
        let shell = SCNNode(geometry: shellGeo)
        shell.geometry?.materials = [emissive(LabColor.accent, opacity: 0.10, additive: true)]
        scene.rootNode.addChildNode(shell)

        let ring = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(2.6 * r), pipeRadius: CGFloat(max(0.03 * r, 0.02))))
        ring.eulerAngles = eul(90)
        ring.geometry?.materials = [emissive(PlatformColor(red: 1.0, green: 0.85, blue: 0.64, alpha: 1), opacity: 0.5, additive: true)]
        scene.rootNode.addChildNode(ring)
        let shimmer = SCNAction.repeatForever(.sequence([
            .fadeOpacity(to: 0.34, duration: 1.6),
            .fadeOpacity(to: 0.52, duration: 1.6)
        ]))
        ring.runAction(shimmer)

        var rng = SeededRandom(seed: 0xD15C)
        var pts: [SIMD3<Float>] = []
        var cols: [SIMD3<Float>] = []
        pts.reserveCapacity(count)
        cols.reserveCapacity(count)
        let rIn = 3.0 * r, rOut = 11.0 * r
        for _ in 0..<count {
            let rr = rIn + (rOut - rIn) * pow(rng.next(), 0.62)
            let phi = rng.range(0, .pi * 2)
            let yJit = rng.gauss() * 0.09 * r * (1 + 0.6 * (rr - rIn) / (rOut - rIn))
            pts.append(SIMD3(Float(cos(phi) * rr), Float(yJit), Float(sin(phi) * rr)))
            let tN = pow(3.0 * r / rr, 0.75)
            let hot = min(max((tN - 0.45) / 0.55, 0), 1)
            var cR = 1.0 + (1.0 - 1.0) * hot
            var cG = 0.38 + (0.95 - 0.38) * hot
            var cB = 0.06 + (0.86 - 0.06) * hot
            let fade = 1.0 - min(max((rr / r - 8.5) / 2.5, 0), 1)
            let doppler = 1.0 + 0.85 * sin(phi)
            cR *= fade * doppler
            cG *= fade * doppler
            cB *= fade * doppler
            cols.append(SIMD3(Float(min(cR, 1.6)), Float(min(cG, 1.6)), Float(min(cB, 1.6))))
        }
        let disk = pointCloud(points: pts, colors: cols, size: 2.6)
        disk.eulerAngles = eul(incl)
        scene.rootNode.addChildNode(disk)
        disk.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: 26)))

        let sparks = starField(count: 220, radius: 12 * r, seed: 0x5FAB)
        sparks.scale = vec(0.32, 0.32, 0.32)
        sparks.position = vec(0, -0.2 * r, 0)
        sparks.eulerAngles = eul(incl)
        scene.rootNode.addChildNode(sparks)
        return scene
    }

    // MARK: - quasar

    private static func quasar(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let jetBeta = p.get("jetBeta", 0.7, in: 0.1...1)
        let torusTilt = p.get("torusTilt", 55, in: 0...90)
        let (scene, _) = baseScene(camPos: SIMD3(0, 6, 17), fov: 46)

        scene.rootNode.addChildNode(starField(count: 1200, radius: 160, seed: 0x0A5A))

        let core = SCNNode(geometry: SCNSphere(radius: 1.0))
        core.geometry?.materials = [emissive(.black)]
        scene.rootNode.addChildNode(core)
        let glow = SCNNode(geometry: SCNSphere(radius: 1.18))
        glow.geometry?.materials = [emissive(LabColor.paleBlue, opacity: 0.14, additive: true)]
        scene.rootNode.addChildNode(glow)

        let diskTilt = SCNNode()
        diskTilt.eulerAngles = eul(-14)
        scene.rootNode.addChildNode(diskTilt)
        let inner = SCNNode(geometry: SCNTorus(ringRadius: 2.4, pipeRadius: 0.42))
        inner.geometry?.materials = [emissive(LabColor.warmWhite, opacity: 0.85, additive: true)]
        let outer = SCNNode(geometry: SCNTorus(ringRadius: 3.6, pipeRadius: 0.72))
        outer.geometry?.materials = [emissive(LabColor.orange, opacity: 0.55, additive: true)]
        diskTilt.addChildNode(inner)
        diskTilt.addChildNode(outer)
        diskTilt.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: 22)))

        var rng = SeededRandom(seed: 0x00705)
        var pts: [SIMD3<Float>] = []
        var cols: [SIMD3<Float>] = []
        for _ in 0..<900 {
            let th = rng.range(0, .pi * 2)
            let ph = rng.range(0, .pi * 2)
            let pipe = sqrt(rng.next()) * 1.7
            let rr = 6.0 + pipe * cos(ph)
            let yy = pipe * sin(ph) * 0.55
            pts.append(SIMD3(Float(cos(th) * rr), Float(yy), Float(sin(th) * rr)))
            let dim = 0.28 + 0.5 * rng.next()
            cols.append(SIMD3(Float(0.62 * dim), Float(0.33 * dim), Float(0.14 * dim)))
        }
        let dust = pointCloud(points: pts, colors: cols, size: 2.2)
        dust.eulerAngles = eul(torusTilt)
        scene.rootNode.addChildNode(dust)
        dust.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: 90)))

        let jetLen = 6.0 + jetBeta * 12.0
        for side in [1.0, -1.0] {
            let jetGeo = SCNCone(topRadius: 1.5, bottomRadius: 0.14, height: CGFloat(jetLen))
            let jet = SCNNode(geometry: jetGeo)
            jet.geometry?.materials = [emissive(LabColor.accent, opacity: 0.20, additive: true)]
            let holder = SCNNode()
            jet.position = vec(0, side * Double(jetLen) / 2, 0)
            jet.eulerAngles = side > 0 ? eul(180) : eul()
            holder.addChildNode(jet)
            let knot = SCNNode(geometry: SCNSphere(radius: 0.24))
            knot.geometry?.materials = [emissive(LabColor.accent, opacity: 0.8, additive: true)]
            knot.position = vec(0, side * 0.6, 0)
            holder.addChildNode(knot)
            holder.runAction(.repeatForever(.sequence([
                .fadeOpacity(to: 0.7, duration: 1.4),
                .fadeOpacity(to: 1.0, duration: 1.4)
            ])))
            scene.rootNode.addChildNode(holder)
        }
        return scene
    }

    // MARK: - galaxy

    private static func galaxy(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let stars = Int(p.get("stars", 6500, in: 4000...9000))
        let flat = p.get("omegaMode", 1) >= 0.5
        let collision = p.get("collision", 0) >= 0.5
        let (scene, _) = baseScene(camPos: SIMD3(0, 66, 92), fov: 48)

        var bands: [[SIMD3<Float>]] = [[], [], [], []]
        var bandCols: [[SIMD3<Float>]] = [[], [], [], []]
        var bulge: [SIMD3<Float>] = []
        var bulgeCols: [SIMD3<Float>] = []

        var rng = SeededRandom(seed: 0xCA1A7)
        let tanPitch = tan(13.0 * .pi / 180.0)
        let armPalette: [SIMD3<Float>] = [
            SIMD3(0.92, 0.96, 1.0), SIMD3(1.0, 1.0, 1.0),
            SIMD3(0.84, 0.90, 1.0), SIMD3(1.0, 0.93, 0.87)
        ]
        let diskPalette: [SIMD3<Float>] = [
            SIMD3(1.0, 1.0, 1.0), SIMD3(0.86, 0.92, 1.0),
            SIMD3(1.0, 0.95, 0.86), SIMD3(0.79, 0.86, 0.96)
        ]

        for i in 0..<stars {
            let frac = Double(i) / Double(stars)
            if frac < 0.18 {
                let r = min(abs(rng.gauss()) * 4.5 + 0.4, 14)
                let dir = rng.range(0, .pi * 2)
                let y = rng.gauss() * 1.9 * exp(-r / 9) * 0.55
                bulge.append(SIMD3(Float(cos(dir) * r), Float(y), Float(sin(dir) * r)))
                let warm: SIMD3<Float> = [1.0, 0.85, 0.66]
                bulgeCols.append(warm * Float(0.4 + 0.4 * rng.next()))
                continue
            }
            let r: Double
            let th: Double
            let y: Double
            var tint = diskPalette[Int(rng.next() * 4) % 4]
            if frac < 0.70 {
                r = min(-22 * log(1 - rng.next() * 0.965) + 2, 80)
                th = rng.range(0, .pi * 2)
                y = rng.gauss() * 1.15
            } else {
                r = 12 + 58 * pow(rng.next(), 0.72)
                let arm = rng.next() > 0.5 ? 1 : 0
                th = log(r / 12) / tanPitch + Double(arm) * .pi + rng.gauss() * 0.17
                y = rng.gauss() * 0.85
                if rng.next() > 0.86 {
                    tint = SIMD3(1.0, 0.62, 0.81)
                } else {
                    tint = armPalette[Int(rng.next() * 4) % 4]
                }
            }
            let b: Int
            switch r {
            case ..<6: b = 0
            case ..<14: b = 1
            case ..<30: b = 2
            default: b = 3
            }
            bands[b].append(SIMD3(Float(cos(th) * r), Float(y), Float(sin(th) * r)))
            bandCols[b].append(tint * Float(0.42 + 0.45 * rng.next()))
        }

        let galaxyGroup = SCNNode()
        scene.rootNode.addChildNode(galaxyGroup)

        let bulgeCloud = pointCloud(points: bulge, colors: bulgeCols, size: 2.4)
        galaxyGroup.addChildNode(bulgeCloud)
        bulgeCloud.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: 14)))

        let mids = [3.0, 10.0, 21.0, 50.0]
        for (b, pts) in bands.enumerated() where !pts.isEmpty {
            let cloud = pointCloud(points: pts, colors: bandCols[b], size: 2.0)
            galaxyGroup.addChildNode(cloud)
            let omKep = 8.0 * pow(max(mids[b], 4), -1.5)
            let omFlat = 46.0 / max(mids[b], 8)
            let om = flat ? omFlat : omKep
            let dur = min(max(9.0 / om, 6), 420)
            cloud.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: dur)))
        }

        let coreGlow = SCNNode(geometry: SCNSphere(radius: 3.4))
        coreGlow.geometry?.materials = [emissive(LabColor.warmWhite, opacity: 0.30, additive: true)]
        galaxyGroup.addChildNode(coreGlow)

        if collision {
            let pivot = SCNNode()
            pivot.position = vec(0, 4, 0)
            scene.rootNode.addChildNode(pivot)
            let comp = SCNNode()
            comp.position = vec(30, 0, -20)
            comp.scale = vec(0.42, 0.42, 0.42)
            var crng = SeededRandom(seed: 0xC0FFEE)
            var cp: [SIMD3<Float>] = []
            var cc: [SIMD3<Float>] = []
            for _ in 0..<1600 {
                let r = min(abs(crng.gauss()) * 7 + 1, 26)
                let dir = crng.range(0, .pi * 2)
                let y = crng.gauss() * 2.4
                cp.append(SIMD3(Float(cos(dir) * r), Float(y), Float(sin(dir) * r)))
                cc.append(SIMD3(0.9, 0.93, 1.0) * Float(0.35 + 0.4 * crng.next()))
            }
            let compCloud = pointCloud(points: cp, colors: cc, size: 2.2)
            comp.addChildNode(compCloud)
            let compCore = SCNNode(geometry: SCNSphere(radius: 2.2))
            compCore.geometry?.materials = [emissive(LabColor.warmWhite, opacity: 0.3, additive: true)]
            comp.addChildNode(compCore)
            comp.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: 30)))
            pivot.addChildNode(comp)
            pivot.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: 80)))
            let approach = SCNAction.move(by: vec(-16, -2.4, 11), duration: 34)
            approach.timingMode = .easeInEaseOut
            comp.runAction(.repeatForever(.sequence([approach, approach.reversed()])))
        }
        return scene
    }

    // MARK: - curvature & grav-waves shared grid

    private static func gridScene(span: Double, res: Int, camPos: SIMD3<Double>) -> (SCNScene, GridFieldHolder) {
        let (scene, _) = baseScene(camPos: camPos, fov: 46)
        let holder = GridFieldHolder(nx: res, nz: res, width: span, depth: span)
        let gridNode = SCNNode()
        scene.rootNode.addChildNode(gridNode)
        scene.rootNode.addChildNode(starField(count: 700, radius: 130, seed: 0x921D))
        return (scene, holder)
    }

    private final class GridFieldHolder {
        var field: ((Double, Double, Double) -> Double)?
        var nx: Int
        var nz: Int
        var width: Double
        var depth: Double

        init(nx: Int, nz: Int, width: Double, depth: Double) {
            self.nx = nx
            self.nz = nz
            self.width = width
            self.depth = depth
        }

        func makeNode() -> SCNNode {
            guard let f = field else { return SCNNode() }
            let gf = GridField(nx: nx, nz: nz, width: width, depth: depth, height: f)
            let node = SCNNode()
            attachGridAnimator(node: node, field: gf)
            return node
        }
    }

    private static func curvature(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let k = p.get("mass", 1, in: 0.2...2)
        let binary = p.get("binary", 0) >= 0.5
        let (scene, holder) = gridScene(span: 22, res: 40, camPos: SIMD3(0, 13, 19))

        let wellDepth = 3.0 * k
        if binary {
            holder.field = { x, z, t in
                let th = t * 0.55
                let cx = cos(th) * 5.5
                let cz = sin(th) * 5.5
                let d1 = (x - cx) * (x - cx) + (z - cz) * (z - cz)
                let d2 = (x + cx) * (x + cx) + (z + cz) * (z + cz)
                return -(wellDepth * 0.62) / sqrt(d1 + 0.8) - (wellDepth * 0.62) / sqrt(d2 + 0.8)
            }
        } else {
            holder.field = { x, z, _ in
                let r2 = x * x + z * z
                return -wellDepth / sqrt(r2 + 0.8)
            }
        }

        let gridNode = holder.makeNode()
        scene.rootNode.addChildNode(gridNode)

        func massSphere(color: PlatformColor, scale: Double) -> SCNNode {
            let n = SCNNode(geometry: SCNSphere(radius: CGFloat(0.42 * scale)))
            n.geometry?.materials = [emissive(color)]
            let halo = SCNNode(geometry: SCNSphere(radius: CGFloat(0.58 * scale)))
            halo.geometry?.materials = [emissive(color, opacity: 0.22, additive: true)]
            n.addChildNode(halo)
            return n
        }

        if binary {
            let pivot = SCNNode()
            pivot.position = vec(0, -0.6, 0)
            scene.rootNode.addChildNode(pivot)
            let a = massSphere(color: LabColor.accent, scale: 1.0)
            let b = massSphere(color: LabColor.orange, scale: 0.8)
            let arm = SCNNode()
            arm.addChildNode(a)
            let armB = SCNNode()
            b.eulerAngles = eul(0, 180, 0)
            b.position = vec(-5.5, 0, 0)
            armB.addChildNode(b)
            a.position = vec(5.5, 0, 0)
            pivot.addChildNode(arm)
            pivot.addChildNode(armB)
            pivot.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: 12)))
            let track = SCNAction.customAction(duration: 100_000) { _, elapsed in
                let th = elapsed * 0.55
                a.position = vec(cos(th) * 5.5, 0, sin(th) * 5.5)
                b.position = vec(-cos(th) * 5.5, 0, -sin(th) * 5.5)
            }
            pivot.runAction(.repeatForever(track))
        } else {
            let mass = massSphere(color: LabColor.accent, scale: 1.15)
            mass.position = vec(0, -wellDepth + 0.35, 0)
            scene.rootNode.addChildNode(mass)
        }
        return scene
    }

    private static func gravWaves(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let speed = p.get("speed", 1, in: 0.2...3)
        let amp = p.get("amp", 1, in: 0.3...2)
        let (scene, holder) = gridScene(span: 26, res: 44, camPos: SIMD3(0, 14, 20))

        let omega = speed * 2.1
        let kk = 1.35
        holder.field = { x, z, t in
            let r = sqrt(x * x + z * z)
            let phi = atan2(z, x)
            return amp * 0.62 * sin(kk * r - omega * t) * cos(2 * phi) * exp(-r / 9)
        }
        let gridNode = holder.makeNode()
        scene.rootNode.addChildNode(gridNode)

        let pivot = SCNNode()
        scene.rootNode.addChildNode(pivot)
        func body(_ color: PlatformColor) -> SCNNode {
            let n = SCNNode(geometry: SCNSphere(radius: 0.38))
            n.geometry?.materials = [emissive(color)]
            return n
        }
        let a = body(LabColor.accent)
        let b = body(LabColor.orange)
        a.position = vec(3, 0.3, 0)
        b.position = vec(-3, 0.3, 0)
        pivot.addChildNode(a)
        pivot.addChildNode(b)
        pivot.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: 9)))
        let bob = SCNAction.customAction(duration: 100_000) { node, elapsed in
            let s = sin(elapsed * omega)
            a.position = vec(3, 0.3 + 0.35 * s, 0)
            b.position = vec(-3, 0.3 - 0.35 * s, 0)
        }
        pivot.runAction(.repeatForever(bob))
        return scene
    }

    // MARK: - timemachine

    private static func timeMachine(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let tilted = p.get("mode", 0) >= 1
        let (scene, _) = baseScene(camPos: SIMD3(4.5, 4.2, 11.5), fov: 46)

        scene.rootNode.addChildNode(starField(count: 800, radius: 120, seed: 0x71CE))

        let rootTilt = SCNNode()
        if tilted {
            rootTilt.eulerAngles = eul(24, 0, 9)
        }
        scene.rootNode.addChildNode(rootTilt)

        let worldline = SCNNode(geometry: SCNCylinder(radius: 0.022, height: 7.4))
        worldline.geometry?.materials = [emissive(LabColor.accent, opacity: 0.55, additive: true)]
        rootTilt.addChildNode(worldline)

        let apex = SCNNode(geometry: SCNSphere(radius: 0.12))
        apex.geometry?.materials = [emissive(.white)]
        rootTilt.addChildNode(apex)

        func conePair(topUp: Bool) -> SCNNode {
            let group = SCNNode()
            let coneGeo = SCNCone(topRadius: 2.3, bottomRadius: 0, height: 3.4)
            coneGeo.radialSegmentCount = 40
            let cone = SCNNode(geometry: coneGeo)
            cone.geometry?.materials = [emissive(LabColor.accent, opacity: 0.14, additive: true)]
            cone.position = vec(0, topUp ? 1.7 : -1.7, 0)
            cone.eulerAngles = topUp ? eul() : eul(180)
            group.addChildNode(cone)
            for f in [0.35, 0.68, 1.0] {
                let h = 3.4 * f
                let rr = 2.3 * f
                let ring = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(rr), pipeRadius: 0.012))
                ring.position = vec(0, (topUp ? 1 : -1) * h, 0)
                ring.geometry?.materials = [emissive(LabColor.accent, opacity: CGFloat(0.42 - 0.1 * f), additive: true)]
                group.addChildNode(ring)
            }
            return group
        }

        let future = conePair(topUp: true)
        let past = conePair(topUp: false)
        rootTilt.addChildNode(future)
        rootTilt.addChildNode(past)
        future.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: tilted ? 21 : 26)))
        past.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: tilted ? 34 : 33)))
        return scene
    }

    // MARK: - wormhole

    private static func wormhole(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let throat = p.get("throatR", 1.1, in: 0.5...2.5)
        let shapeExp = p.get("shapeExp", 1, in: 0.6...1.5)
        let pp = 2.0 * shapeExp
        let zMax = 4.2
        let steps = 64

        let (scene, _) = baseScene(camPos: SIMD3(0, 2.5, 13), fov: 46)
        scene.rootNode.addChildNode(starField(count: 1100, radius: 130, seed: 0x0BE47))

        var profile: [(r: Double, z: Double)] = []
        profile.reserveCapacity(steps + 1)
        for i in 0...steps {
            let z = -zMax + 2 * zMax * Double(i) / Double(steps)
            let az = abs(z)
            let r = pow(pow(throat, pp) + pow(az, pp), 1.0 / pp)
            profile.append((r: r, z: z))
        }
        let surface = SCNNode(geometry: makeRevolveGeometry(profile: profile, segments: 56))
        let surfMat = SCNMaterial()
        surfMat.lightingModel = .constant
        surfMat.diffuse.contents = PlatformColor(red: 0.10, green: 0.20, blue: 0.27, alpha: 0.42)
        surfMat.emission.contents = PlatformColor(red: 0.05, green: 0.12, blue: 0.18, alpha: 1)
        surfMat.isDoubleSided = true
        surfMat.transparencyMode = .aOne
        surface.geometry?.materials = [surfMat]
        scene.rootNode.addChildNode(surface)

        for zf in [-3.5, -2.2, -1.1, 0, 1.1, 2.2, 3.5] {
            let z = Double(zf)
            let az = abs(z)
            let r = pow(pow(throat, pp) + pow(az, pp), 1.0 / pp)
            let ring = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(r), pipeRadius: 0.014))
            ring.position = vec(0, z, 0)
            ring.geometry?.materials = [emissive(LabColor.accent, opacity: 0.5, additive: true)]
            scene.rootNode.addChildNode(ring)
        }

        let throatRing = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(throat * 1.02), pipeRadius: CGFloat(0.03 + 0.02 * throat)))
                throatRing.geometry?.materials = [emissive(LabColor.accent, opacity: 0.75, additive: true)]
        scene.rootNode.addChildNode(throatRing)

        let probe = SCNNode()
        let hull = SCNNode(geometry: SCNCylinder(radius: 0.075, height: 0.3))
        hull.geometry?.materials = [emissive(LabColor.paleBlue)]
        let nose = SCNNode(geometry: SCNCone(topRadius: 0.001, bottomRadius: 0.075, height: 0.2))
        nose.geometry?.materials = [emissive(LabColor.accent)]
        nose.position = vec(0, 0.25, 0)
        probe.addChildNode(hull)
        probe.addChildNode(nose)
        let trail = SCNNode(geometry: SCNSphere(radius: 0.16))
        trail.geometry?.materials = [emissive(LabColor.accent, opacity: 0.25, additive: true)]
        probe.addChildNode(trail)
        scene.rootNode.addChildNode(probe)
        let down = SCNAction.moveBy(x: 0, y: CGFloat(-(zMax + 0.6)), z: 0, duration: 4.2)
        down.timingMode = .easeInEaseOut
        let up = SCNAction.moveBy(x: 0, y: CGFloat(2 * (zMax + 0.6)), z: 0, duration: 8.4)
        up.timingMode = .easeInEaseOut
        let backDown = SCNAction.moveBy(x: 0, y: CGFloat(-(zMax + 0.6)), z: 0, duration: 4.2)
        backDown.timingMode = .easeInEaseOut
        probe.position = vec(0, zMax + 0.6, 0)
        probe.runAction(.repeatForever(.sequence([down, up, backDown])))
        return scene
    }

    // MARK: - warp-bubble

    private static func warpBubble(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let R = p.get("R", 3, in: 1.5...6)
        let delta = p.get("delta", 0.9, in: 0.3...2.5)
        let v = p.get("v", 1, in: 0...2)
        let (scene, _) = baseScene(camPos: SIMD3(3, 6, 14), fov: 46)

        scene.rootNode.addChildNode(starField(count: 900, radius: 110, seed: 0xAABE))

        let spacing = 0.8
        let halfX = 7.2, halfY = 3.4, halfZ = 7.2
        var pts: [SIMD3<Float>] = []
        var cols: [SIMD3<Float>] = []
        let nxL = Int(2 * halfX / spacing), nyL = Int(2 * halfY / spacing), nzL = Int(2 * halfZ / spacing)
        for ix in 0...nxL {
            let x0 = -halfX + spacing * Double(ix)
            for iy in 0...nyL {
                let y0 = -halfY + spacing * Double(iy)
                for iz in 0...nzL {
                    let z0 = -halfZ + spacing * Double(iz)
                    var x = x0, y = y0, z = z0
                    let ahead = x0 > R ? 1.0 : 0.0
                    let behind = x0 < -R ? 1.0 : 0.0
                    let d = abs(x0) - R
                    let f = exp(-pow(d / max(delta, 0.3), 2))
                    let squeeze = 1 - f * (0.38 * ahead + 0.16 * behind)
                    y *= squeeze
                    z *= squeeze
                    x += v * delta * (ahead == 1 ? -0.55 * f : behind == 1 ? 0.4 * f : 0)
                    pts.append(SIMD3(Float(x), Float(y), Float(z)))
                    let dim = 0.16 + 0.3 * f
                    cols.append(SIMD3(Float(dim * 0.75), Float(dim * 0.95), Float(dim * 1.15)))
                }
            }
        }
        let lattice = pointCloud(points: pts, colors: cols, size: 2.4)
        scene.rootNode.addChildNode(lattice)

        let bubble = SCNNode(geometry: SCNSphere(radius: CGFloat(R)))
        bubble.geometry?.materials = [emissive(LabColor.accent, opacity: 0.06, additive: true)]
        scene.rootNode.addChildNode(bubble)
        let rim = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(R), pipeRadius: 0.02))
        rim.eulerAngles = eul(90)
        rim.geometry?.materials = [emissive(LabColor.accent, opacity: 0.35, additive: true)]
        scene.rootNode.addChildNode(rim)
        let pulse = SCNAction.repeatForever(.sequence([
            .scale(to: 1.045, duration: 2.6),
            .scale(to: 0.96, duration: 2.6)
        ]))
        bubble.runAction(pulse)

        let ship = SCNNode(geometry: SCNCone(topRadius: 0.001, bottomRadius: 0.16, height: 0.62))
        ship.geometry?.materials = [emissive(LabColor.warmWhite)]
        ship.eulerAngles = eul(0, 0, -90)
        let shipGlow = SCNNode(geometry: SCNSphere(radius: 0.24))
        shipGlow.geometry?.materials = [emissive(LabColor.accent, opacity: 0.3, additive: true)]
        scene.rootNode.addChildNode(ship)
        scene.rootNode.addChildNode(shipGlow)
        ship.runAction(.repeatForever(.moveBy(x: CGFloat(0.35 * v), y: 0, z: 0, duration: 1.4)))
        return scene
    }

    // MARK: - pulsar

    private static func pulsar(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let periodMs = p.get("periodMs", 1400, in: 200...5000)
        let tiltDeg = p.get("tilt", 32, in: 0...70)
        let duration = periodMs / 1000
        let (scene, _) = baseScene(camPos: SIMD3(0, 3, 10), fov: 46)

        scene.rootNode.addChildNode(starField(count: 900, radius: 110, seed: 0xF0A1))

        let tiltNode = SCNNode()
        tiltNode.eulerAngles = eul(0, 0, tiltDeg)
        scene.rootNode.addChildNode(tiltNode)

        let beacon = SCNNode()
        tiltNode.addChildNode(beacon)

        let surface = SCNNode(geometry: SCNSphere(radius: 0.45))
        surface.geometry?.materials = [emissive(LabColor.paleBlue)]
        beacon.addChildNode(surface)
        let halo = SCNNode(geometry: SCNSphere(radius: 0.58))
        halo.geometry?.materials = [emissive(LabColor.accent, opacity: 0.25, additive: true)]
        beacon.addChildNode(halo)

        let beamLen: CGFloat = 7.2
        for side in [1.0, -1.0] {
            let beam = SCNNode(geometry: SCNCone(topRadius: 0.5, bottomRadius: 0.05, height: beamLen))
            beam.geometry?.materials = [emissive(LabColor.accent, opacity: 0.20, additive: true)]
            beam.position = vec(0, side * Double(beamLen) / 2, 0)
            beam.eulerAngles = side > 0 ? eul() : eul(180)
            beacon.addChildNode(beam)
            let pulse = SCNAction.repeatForever(.sequence([
                .fadeOpacity(to: 0.10, duration: duration / 2),
                .fadeOpacity(to: 0.26, duration: duration / 2)
            ]))
            beam.runAction(pulse)
        }

        for (i, rr) in [1.5, 2.0].enumerated() {
            let loop = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(rr), pipeRadius: 0.016))
            loop.geometry?.materials = [emissive(LabColor.accent, opacity: 0.30, additive: true)]
            loop.eulerAngles = eul(64)
            loop.position = vec(0, i == 0 ? 0.25 : -0.25, 0)
            beacon.addChildNode(loop)
        }
        let equatorRing = SCNNode(geometry: SCNTorus(ringRadius: 1.15, pipeRadius: 0.012))
        equatorRing.geometry?.materials = [emissive(LabColor.accent, opacity: 0.22, additive: true)]
        beacon.addChildNode(equatorRing)

        beacon.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: duration)))
        return scene
    }

    // MARK: - starship

    private static func starship(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let accelG = p.get("accelG", 1.5, in: 0.2...4)
        let distLy = p.get("distLy", 12, in: 0.5...50)
        let (scene, _) = baseScene(camPos: SIMD3(-1.5, 2.2, 7.5), fov: 48)

        scene.rootNode.addChildNode(starField(count: 1100, radius: 90, seed: 0x5712))

        let shipGroup = SCNNode()
        scene.rootNode.addChildNode(shipGroup)

        let hull = SCNNode(geometry: SCNCone(topRadius: 0.001, bottomRadius: 0.2, height: 0.85))
        hull.geometry?.materials = [emissive(LabColor.paleBlue)]
        hull.eulerAngles = eul(0, 0, -90)
        let finTop = SCNNode(geometry: SCNCylinder(radius: 0.015, height: 0.34))
        finTop.geometry?.materials = [emissive(LabColor.accent)]
        finTop.position = vec(0, 0.16, 0)
        finTop.eulerAngles = eul(90)
        let finBottom = SCNNode(geometry: SCNCylinder(radius: 0.015, height: 0.34))
        finBottom.geometry?.materials = [emissive(LabColor.accent)]
        finBottom.position = vec(0, -0.16, 0)
        finBottom.eulerAngles = eul(90)
        let drive = SCNNode(geometry: SCNSphere(radius: 0.14))
        drive.geometry?.materials = [emissive(LabColor.accent, opacity: 0.85, additive: true)]
        drive.position = vec(-0.45, 0, 0)
        shipGroup.addChildNode(hull)
        shipGroup.addChildNode(finTop)
        shipGroup.addChildNode(finBottom)
        shipGroup.addChildNode(drive)

        let streakLenBase = 1.2 + accelG * 1.6 + distLy / 50 * 1.2
        var rng = SeededRandom(seed: 0x51EA)
        var linePts: [SIMD3<Float>] = []
        var lineCols: [SIMD3<Float>] = []
        var lineIdx: [UInt16] = []
        for i in 0..<80 {
            let sx = -rng.range(0.5, streakLenBase)
            let sy = rng.gauss() * 0.9
            let sz = rng.gauss() * 0.9
            let len = streakLenBase * (0.4 + 0.6 * rng.next())
            linePts.append(SIMD3(Float(sx), Float(sy), Float(sz)))
            linePts.append(SIMD3(Float(sx - len), Float(sy), Float(sz)))
            lineCols.append(SIMD3(0.75, 0.95, 1.0))
            lineCols.append(SIMD3(0.1, 0.25, 0.35))
            lineIdx.append(UInt16(i * 2))
            lineIdx.append(UInt16(i * 2 + 1))
        }
        let posData = linePts.withUnsafeBufferPointer { Data(buffer: $0) }
        let colData = lineCols.withUnsafeBufferPointer { Data(buffer: $0) }
        let sources = [
            SCNGeometrySource(data: posData, semantic: .vertex, vectorCount: linePts.count, usesFloatComponents: true, componentsPerVector: 3, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 3),
            SCNGeometrySource(data: colData, semantic: .color, vectorCount: lineCols.count, usesFloatComponents: true, componentsPerVector: 3, bytesPerComponent: MemoryLayout<Float>.size, dataOffset: 0, dataStride: MemoryLayout<Float>.size * 3)
        ]
        let lineEl = SCNGeometryElement(indices: lineIdx, primitiveType: .line)
        let streakGeo = SCNGeometry(sources: sources, elements: [lineEl])
        streakGeo.materials = [emissive(.white, opacity: 0.8, additive: true)]
        let streaks = SCNNode(geometry: streakGeo)
        shipGroup.addChildNode(streaks)

        let glowBoost = 0.6 + distLy / 50
        drive.scale = vec(glowBoost, glowBoost, glowBoost)
        let drift = SCNAction.moveBy(x: 2.4, y: 0.15, z: 0, duration: 5)
        drift.timingMode = .easeIn
        let flicker = SCNAction.repeatForever(.sequence([
            .fadeOpacity(to: 0.45, duration: 0.5),
            .fadeOpacity(to: 0.9, duration: 0.5)
        ]))
        streaks.runAction(flicker)
        shipGroup.runAction(.repeatForever(.sequence([drift, drift.reversed()])))
        return scene
    }

    // MARK: - transit

    private static func transit(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let aAu = p.get("aAu", 1.4, in: 0.4...3)
        let inclDeg = p.get("inclDeg", 6, in: 0...80)
        let a = aAu * 4
        let (scene, _) = baseScene(camPos: SIMD3(0, 1.6, 13), fov: 44)

        scene.rootNode.addChildNode(starField(count: 900, radius: 130, seed: 0x7A21))

        let star = SCNNode(geometry: SCNSphere(radius: 1.6))
        star.geometry?.materials = [emissive(PlatformColor(red: 1.0, green: 0.83, blue: 0.55, alpha: 1))]
        scene.rootNode.addChildNode(star)
        let corona = SCNNode(geometry: SCNSphere(radius: 1.78))
        corona.geometry?.materials = [emissive(PlatformColor(red: 1.0, green: 0.72, blue: 0.35, alpha: 1), opacity: 0.16, additive: true)]
        scene.rootNode.addChildNode(corona)

        let inclination = SCNNode()
        inclination.eulerAngles = eul(inclDeg)
        scene.rootNode.addChildNode(inclination)

        let orbitLine = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(a), pipeRadius: 0.012))
        orbitLine.geometry?.materials = [emissive(LabColor.accent, opacity: 0.30, additive: true)]
        inclination.addChildNode(orbitLine)

        let spin = SCNNode()
        inclination.addChildNode(spin)
        let planet = SCNNode(geometry: SCNSphere(radius: 0.22))
        let pm = SCNMaterial()
        pm.lightingModel = .constant
        pm.diffuse.contents = PlatformColor(red: 0.30, green: 0.42, blue: 0.58, alpha: 1)
        pm.emission.contents = PlatformColor(red: 0.10, green: 0.16, blue: 0.24, alpha: 1)
        planet.geometry?.materials = [pm]
        planet.position = vec(a, 0, 0)
        spin.addChildNode(planet)
        let T: TimeInterval = 14
        spin.runAction(.repeatForever(.rotateBy(x: 0, y: -CGFloat.pi * 2, z: 0, duration: T)))

        let dim = CAKeyframeAnimation(keyPath: "material.emission.intensity")
        dim.values = [1.0, 1.0, 0.45, 1.0, 1.0] as [NSNumber]
        dim.keyTimes = [0, 0.68, 0.75, 0.82, 1] as [NSNumber]
        dim.duration = T
        dim.repeatCount = Float.infinity
        star.addAnimation(dim, forKey: "transitDim")
        return scene
    }

    // MARK: - orbital

    private static func orbital(_ raw: [String: Double]) -> SCNScene {
        let p = ParamBox(raw)
        let dvStep = p.get("dvStep", 1, in: 0...2)
        let (scene, _) = baseScene(camPos: SIMD3(0, 7, 13), fov: 46)

        scene.rootNode.addChildNode(starField(count: 800, radius: 120, seed: 0x0BB17))

        let earth = SCNNode(geometry: SCNSphere(radius: 1))
        let em = SCNMaterial()
        em.lightingModel = .constant
        em.diffuse.contents = PlatformColor(red: 0.10, green: 0.30, blue: 0.52, alpha: 1)
        em.emission.contents = PlatformColor(red: 0.03, green: 0.11, blue: 0.19, alpha: 1)
        earth.geometry?.materials = [em]
        scene.rootNode.addChildNode(earth)
        let atmo = SCNNode(geometry: SCNSphere(radius: 1.07))
        atmo.geometry?.materials = [emissive(LabColor.accent, opacity: 0.12, additive: true)]
        scene.rootNode.addChildNode(atmo)
        earth.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: 40)))

        let raiseFactor: CGFloat = 1 + 0.32 * CGFloat(dvStep)
        let ellipse = SCNNode()
        ellipse.scale = vec(1.5, 1, 1)
        scene.rootNode.addChildNode(ellipse)

        let baseR: CGFloat = 2.6
        let orbitLine = SCNNode(geometry: SCNTorus(ringRadius: baseR, pipeRadius: 0.010))
        orbitLine.geometry?.materials = [emissive(LabColor.accent, opacity: 0.26, additive: true)]
        ellipse.addChildNode(orbitLine)

        func marker(_ x: CGFloat, _ color: PlatformColor) {
            let m = SCNNode(geometry: SCNTorus(ringRadius: 0.13, pipeRadius: 0.012))
            m.eulerAngles = eul(90)
            m.geometry?.materials = [emissive(color, opacity: 0.7, additive: true)]
            m.position = vec(Double(x), 0, 0)
            ellipse.addChildNode(m)
        }
        marker(baseR, LabColor.orange)
        marker(-baseR, LabColor.accent)

        let satPivot = SCNNode()
        ellipse.addChildNode(satPivot)
        let satellite = SCNNode()
        satellite.position = vec(Double(baseR), 0, 0)
        satPivot.addChildNode(satellite)

        let body = SCNNode(geometry: SCNSphere(radius: 0.09))
        body.geometry?.materials = [emissive(LabColor.paleBlue)]
        let beaconDot = SCNNode(geometry: SCNSphere(radius: 0.045))
        beaconDot.geometry?.materials = [emissive(LabColor.accent)]
        beaconDot.position = vec(0, 0.1, 0)
        let arrowCyl = SCNNode(geometry: SCNCylinder(radius: 0.014, height: 0.5))
        arrowCyl.geometry?.materials = [emissive(LabColor.accent, opacity: 0.85, additive: true)]
        arrowCyl.eulerAngles = eul(-90)
        arrowCyl.position = vec(0, 0, -0.25)
        let arrowTip = SCNNode(geometry: SCNCone(topRadius: 0.001, bottomRadius: 0.055, height: 0.16))
        arrowTip.geometry?.materials = [emissive(LabColor.accent, opacity: 0.85, additive: true)]
        arrowTip.eulerAngles = eul(-90)
        arrowTip.position = vec(0, 0, -0.58)
        satellite.addChildNode(body)
        satellite.addChildNode(beaconDot)
        satellite.addChildNode(arrowCyl)
        satellite.addChildNode(arrowTip)
        satPivot.runAction(.repeatForever(.rotateBy(x: 0, y: CGFloat.pi * 2, z: 0, duration: 12)))

        let grow = SCNAction.scale(to: raiseFactor, duration: 3)
        grow.timingMode = .easeInEaseOut
        let shrink = SCNAction.scale(to: 1, duration: 3)
        shrink.timingMode = .easeInEaseOut
        ellipse.runAction(.repeatForever(.sequence([
            .wait(duration: 2.5), grow, .wait(duration: 3.5), shrink
        ])))
        return scene
    }
}
