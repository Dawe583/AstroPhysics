import SwiftUI

struct EmptyStateView: View {
    let icon: String
    let title: String
    var message: String?
    var actionTitle: String?
    var action: (() -> Void)?

    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 38))
                .foregroundStyle(.tertiary)
            Text(title)
                .font(LabFont.display(19))
            if let message {
                Text(message)
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            if let actionTitle, let action {
                Button(actionTitle, action: action)
                    .buttonStyle(.glassLabProminent)
                    .padding(.top, 4)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(LabSpacing.xl)
    }
}

struct LoadingCard: View {
    var lines: Int = 3

    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                ForEach(0..<max(lines, 1), id: \.self) { i in
                    RoundedRectangle(cornerRadius: 6)
                        .fill(Color.primary.opacity(0.08))
                        .frame(height: 12)
                        .frame(maxWidth: i == 0 ? 220 : .infinity)
                        .redacted(reason: .placeholder)
                }
                ProgressView()
                    .controlSize(.small)
            }
        }
    }
}

struct ErrorStateView: View {
    let title: String
    var detail: String?
    var retry: (() -> Void)?

    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: "exclamationmark.bubble")
                .font(.system(size: 30))
                .foregroundStyle(LabPalette.warn(ThemeStore.shared.effectiveDark))
            Text(title)
                .font(.headline)
            if let detail {
                Text(detail)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            if let retry {
                Button("Try again", action: retry)
                    .buttonStyle(.glassLab)
                    .padding(.top, 2)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(LabSpacing.l)
    }
}
