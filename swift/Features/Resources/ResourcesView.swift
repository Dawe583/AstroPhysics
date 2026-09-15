// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /resources (ResourcesPage.tsx)
// Zdroje — papery, knihy, datasety.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct ResourcesView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "link")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Zdroje")
                    .font(.title2.bold())
                Text("Zdroje — papery, knihy, datasety.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /resources (ResourcesPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Zdroje")
        }
    }
}

#Preview {
    ResourcesView()
}
