// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /projects (ProjectsPage.tsx)
// Projekty — Project model, status a progress.
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct ProjectsView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "folder")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Projekty")
                    .font(.title2.bold())
                Text("Projekty — Project model, status a progress.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /projects (ProjectsPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Projekty")
        }
    }
}

#Preview {
    ProjectsView()
}
