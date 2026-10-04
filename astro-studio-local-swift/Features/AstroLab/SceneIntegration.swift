import SwiftUI

struct SceneHero: View {
    let sceneID: String
    var params: [String: Double] = [:]
    var height: CGFloat = 290

    var body: some View {
        Scene3DView(config: Scene3DConfig(sceneID: sceneID, params: params))
            .frame(height: height)
            .frame(maxWidth: .infinity)
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .strokeBorder(Color.white.opacity(0.14), lineWidth: 1)
            )
    }
}
