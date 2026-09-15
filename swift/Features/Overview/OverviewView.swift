// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: / (OverviewPage.tsx)
// Prehled — dashboard, widgety a zkratky.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct OverviewView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "chart.bar")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Prehled")
                    .font(.title2.bold())
                Text("Prehled — dashboard, widgety a zkratky.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: / (OverviewPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Prehled")
        }
    }
}

#Preview {
    OverviewView()
}
