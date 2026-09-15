// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import SwiftUI

// Route parita s webem: /tasks (TasksPage.tsx)
// Ukoly — TaskItem kanban (todo/doing/done).
// TODO: napojit na SwiftData @Query + DesignSystem tokeny.
struct TasksView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Image(systemName: "checkmark.circle")
                    .font(.largeTitle)
                    .foregroundStyle(AppTokens.teal, AppTokens.violet)
                Text("Ukoly")
                    .font(.title2.bold())
                Text("Ukoly — TaskItem kanban (todo/doing/done).")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                Text("Web route: /tasks (TasksPage.tsx)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
            .padding()
            .navigationTitle("Ukoly")
        }
    }
}

#Preview {
    TasksView()
}
