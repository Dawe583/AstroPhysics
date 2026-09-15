// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /ladder (LadderPage.tsx)
// Zebricek — kosmicky zebrik vzdalenosti.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct LadderView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "ruler")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Zebricek")
                    .font(.title2.bold())
                Text("Zebricek — kosmicky zebrik vzdalenosti.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /ladder (LadderPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Zebricek")
        }
    }
}

#Preview {
    LadderView()
}
