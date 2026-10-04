import SwiftUI
import WidgetKit

struct AnchorEntry: TimelineEntry {
    let date: Date
}

struct AnchorProvider: TimelineProvider {
    func placeholder(in context: Context) -> AnchorEntry { .init(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (AnchorEntry) -> Void) {
        completion(.init(date: Date()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<AnchorEntry>) -> Void) {
        let next = Calendar.current.date(byAdding: .hour, value: 6, to: Date()) ?? Date().addingTimeInterval(21600)
        completion(Timeline(entries: [.init(date: Date())], policy: .after(next)))
    }
}

struct AnchorNumbersView: View {
    let entry: AnchorEntry

    private static let anchors: [(String, String)] = [
        ("D = 26", "bosonic string"),
        ("D = 10", "superstring"),
        ("dim 496", "SO(32) · E₈×E₈"),
        ("13.80 Gyr", "ΛCDM age")
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("ANCHOR NUMBERS")
                .font(.system(size: 10, weight: .bold, design: .monospaced))
                .foregroundStyle(Color(red: 0.34, green: 0.90, blue: 1.0))
            ForEach(Self.anchors, id: \.0) { anchor in
                HStack(alignment: .firstTextBaseline) {
                    Text(anchor.0)
                        .font(.system(size: 15, weight: .bold, design: .monospaced))
                        .foregroundStyle(.white)
                    Spacer(minLength: 8)
                    Text(anchor.1)
                        .font(.system(size: 9, design: .monospaced))
                        .foregroundStyle(.white.opacity(0.55))
                        .lineLimit(1)
                }
            }
        }
        .padding(2)
        .containerBackground(for: .widget) {
            LinearGradient(
                colors: [Color(red: 0.02, green: 0.04, blue: 0.09), Color(red: 0.05, green: 0.09, blue: 0.15)],
                startPoint: .top, endPoint: .bottom
            )
        }
    }
}

struct AnchorNumbersWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "AnchorNumbers", provider: AnchorProvider()) { entry in
            AnchorNumbersView(entry: entry)
        }
        .configurationDisplayName("Anchor Numbers")
        .description("The numbers every physicist memorizes — 264 checks behind them.")
        .supportedFamilies([.systemMedium])
    }
}
