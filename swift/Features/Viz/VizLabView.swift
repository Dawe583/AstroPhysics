// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /viz (VizPage.tsx)
// Viz lab — grafy, HR diagram, orbity.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct VizLabView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "chart.scatter")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Viz lab")
                    .font(.title2.bold())
                Text("Viz lab — grafy, HR diagram, orbity.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /viz (VizPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Viz lab")
        }
    }
}

#Preview {
    VizLabView()
}
