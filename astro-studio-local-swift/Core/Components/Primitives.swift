import SwiftUI

struct GlassCard<Content: View>: View {
    var cornerRadius: CGFloat = 20
    @ViewBuilder let content: () -> Content

    var body: some View {
        content()
            .padding(LabSpacing.m)
            .frame(maxWidth: .infinity, alignment: .leading)
            .glassSurface(in: RoundedRectangle(cornerRadius: cornerRadius))
    }
}

struct StatTile: View {
    let label: String
    let value: String
    var note: String?
    var tone: Tone = .neutral

    enum Tone { case neutral, accent, ok, warn, hot }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(label.uppercased())
                .font(LabFont.mono(10.5, weight: .semibold))
                .tracking(0.8)
                .foregroundStyle(.secondary)
            Text(value)
                .font(LabFont.mono(21, weight: .bold))
                .foregroundStyle(toneColor)
                .lineLimit(1)
                .minimumScaleFactor(0.6)
            if let note {
                Text(note)
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                    .lineLimit(2)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LabSpacing.s + 4)
        .background(
            RoundedRectangle(cornerRadius: 14)
                .fill(toneColor.opacity(0.10))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 14)
                .strokeBorder(toneColor.opacity(0.22), lineWidth: 1)
        )
    }

    private var toneColor: Color {
        switch tone {
        case .neutral: .primary
        case .accent: LabPalette.accent(ThemeStore.shared.effectiveDark)
        case .ok: LabPalette.ok(ThemeStore.shared.effectiveDark)
        case .warn: LabPalette.warn(ThemeStore.shared.effectiveDark)
        case .hot: LabPalette.hot(ThemeStore.shared.effectiveDark)
        }
    }
}

struct VerdictChip: View {
    enum Verdict { case ok(String), warn(String), hot(String) }

    let verdict: Verdict

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: iconName)
                .font(.system(size: 11, weight: .bold))
            Text(text)
                .font(LabFont.mono(12, weight: .semibold))
                .lineLimit(3)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(Capsule().fill(color.opacity(0.14)))
        .overlay(Capsule().strokeBorder(color.opacity(0.35), lineWidth: 1))
        .foregroundStyle(color)
    }

    private var color: Color {
        switch verdict {
        case .ok: LabPalette.ok(ThemeStore.shared.effectiveDark)
        case .warn: LabPalette.warn(ThemeStore.shared.effectiveDark)
        case .hot: LabPalette.hot(ThemeStore.shared.effectiveDark)
        }
    }

    private var iconName: String {
        switch verdict {
        case .ok: "checkmark.circle.fill"
        case .warn: "exclamationmark.triangle.fill"
        case .hot: "xmark.octagon.fill"
        }
    }

    private var text: String {
        switch verdict {
        case .ok(let t): t
        case .warn(let t): t
        case .hot(let t): t
        }
    }
}

struct StatusBadge: View {
    let status: FormulaStatus

    var body: some View {
        Text(status.label.uppercased())
            .font(LabFont.mono(9.5, weight: .bold))
            .tracking(1)
            .padding(.horizontal, 7)
            .padding(.vertical, 3)
            .background(RoundedRectangle(cornerRadius: 5).fill(status.color.opacity(0.16)))
            .foregroundStyle(status.color)
    }
}

struct ReadoutRow: View {
    let name: String
    let value: String
    var detail: String?

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(name)
                .font(.callout)
                .foregroundStyle(.secondary)
            Spacer(minLength: 8)
            VStack(alignment: .trailing, spacing: 2) {
                Text(value)
                    .font(LabFont.mono(15, weight: .semibold))
                    .monospacedDigit()
                    .foregroundStyle(.primary)
                if let detail {
                    Text(detail)
                        .font(.caption2)
                        .foregroundStyle(.tertiary)
                }
            }
        }
        .padding(.vertical, 5)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Color.primary.opacity(0.06)).frame(height: 1)
        }
    }
}
