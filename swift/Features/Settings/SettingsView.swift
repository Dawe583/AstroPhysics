// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /settings (SettingsPage.tsx)
// Nastaveni — tema, export, ucet.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct SettingsView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "gear")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Nastaveni")
                    .font(.title2.bold())
                Text("Nastaveni — tema, export, ucet.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /settings (SettingsPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Nastaveni")
        }
    }
}

#Preview {
    SettingsView()
}
