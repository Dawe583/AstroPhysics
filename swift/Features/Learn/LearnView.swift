// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /learn (LearnPage.tsx)
// Uceni — lekce a kvizy.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct LearnView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "graduationcap")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Uceni")
                    .font(.title2.bold())
                Text("Uceni — lekce a kvizy.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /learn (LearnPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Uceni")
        }
    }
}

#Preview {
    LearnView()
}
