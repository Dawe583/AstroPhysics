// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /lab (LabPage.tsx)
// Laborator — kalkulacky (Units/Orbital/Photometry).
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct LabView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "flask")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Laborator")
                    .font(.title2.bold())
                Text("Laborator — kalkulacky (Units/Orbital/Photometry).")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /lab (LabPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Laborator")
        }
    }
}

#Preview {
    LabView()
}
