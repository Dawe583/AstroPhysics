// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /studies (StudiesPage.tsx)
// Studium — 12 tydnu (Study model).
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct StudiesView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "book")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Studium")
                    .font(.title2.bold())
                Text("Studium — 12 tydnu (Study model).")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /studies (StudiesPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Studium")
        }
    }
}

#Preview {
    StudiesView()
}
