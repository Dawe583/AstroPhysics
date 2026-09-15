// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /roadmap (RoadmapPage.tsx)
// Roadmapa — etapy a mesicni cile.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct RoadmapView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "map")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Roadmapa")
                    .font(.title2.bold())
                Text("Roadmapa — etapy a mesicni cile.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /roadmap (RoadmapPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Roadmapa")
        }
    }
}

#Preview {
    RoadmapView()
}
