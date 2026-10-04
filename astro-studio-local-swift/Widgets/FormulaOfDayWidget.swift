import SwiftUI
import WidgetKit

struct FormulaOfDayEntry: TimelineEntry {
    let date: Date
    let formula: WidgetFormula
}

struct FormulaOfDayProvider: TimelineProvider {
    func placeholder(in context: Context) -> FormulaOfDayEntry {
        .init(date: Date(), formula: WidgetCatalog.formulas[0])
    }

    func getSnapshot(in context: Context, completion: @escaping (FormulaOfDayEntry) -> Void) {
        completion(.init(date: Date(), formula: WidgetCatalog.formulaOfTheDay(on: Date())))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<FormulaOfDayEntry>) -> Void) {
        let start = Calendar.current.startOfDay(for: Date())
        let next = Calendar.current.date(byAdding: .day, value: 1, to: start) ?? start.addingTimeInterval(86400)
        completion(Timeline(entries: [.init(date: start, formula: WidgetCatalog.formulaOfTheDay(on: start))], policy: .after(next)))
    }
}

struct FormulaOfDayView: View {
    @Environment(\.widgetFamily) private var family
    let entry: FormulaOfDayEntry

    var body: some View {
        content
            .containerBackground(for: .widget) {
                LinearGradient(
                    colors: [Color(red: 0.03, green: 0.06, blue: 0.11), Color(red: 0.05, green: 0.10, blue: 0.16)],
                    startPoint: .topLeading, endPoint: .bottomTrailing
                )
            }
    }

    @ViewBuilder
    private var content: some View {
        switch family {
        case .systemSmall:
            VStack(alignment: .leading, spacing: 6) {
                Text("FORMULA OF THE DAY")
                    .font(.system(size: 9, weight: .bold, design: .monospaced))
                    .foregroundStyle(Color(red: 0.34, green: 0.90, blue: 1.0))
                Text(entry.formula.formula)
                    .font(.system(size: 15, weight: .semibold, design: .monospaced))
                    .foregroundStyle(.white)
                    .lineLimit(3)
                    .minimumScaleFactor(0.55)
                Spacer(minLength: 0)
                Text(entry.formula.title)
                    .font(.system(size: 10))
                    .foregroundStyle(.white.opacity(0.6))
                    .lineLimit(1)
            }
        default:
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text("FORMULA OF THE DAY")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundStyle(Color(red: 0.34, green: 0.90, blue: 1.0))
                    Spacer()
                    Text(entry.formula.status.uppercased())
                        .font(.system(size: 8, weight: .bold, design: .monospaced))
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Capsule().fill(Color.white.opacity(0.10)))
                        .foregroundStyle(.white.opacity(0.75))
                }
                Text(entry.formula.formula)
                    .font(.system(size: 22, weight: .semibold, design: .monospaced))
                    .foregroundStyle(.white)
                    .lineLimit(2)
                    .minimumScaleFactor(0.5)
                Spacer(minLength: 0)
                HStack {
                    Text(entry.formula.title)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(.white)
                    Spacer()
                    Text(entry.formula.note)
                        .font(.system(size: 10, design: .monospaced))
                        .foregroundStyle(.white.opacity(0.55))
                }
            }
        }
    }
}

struct FormulaOfDayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FormulaOfDay", provider: FormulaOfDayProvider()) { entry in
            FormulaOfDayView(entry: entry)
        }
        .configurationDisplayName("Formula of the Day")
        .description("A machine-verified formula, refreshed daily.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
