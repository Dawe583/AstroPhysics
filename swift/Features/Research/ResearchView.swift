// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /research (ResearchPage.tsx)
// Vyzkum — denik, knihovna, ObsLog.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct ResearchView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "pencil.and.list.clipboard")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Vyzkum")
                    .font(.title2.bold())
                Text("Vyzkum — denik, knihovna, ObsLog.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /research (ResearchPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Vyzkum")
        }
    }
}

#Preview {
    ResearchView()
}
