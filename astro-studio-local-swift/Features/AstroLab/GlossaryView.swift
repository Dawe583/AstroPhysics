import SwiftUI

struct GlossaryView: View {
    @State private var query = ""

    private var filtered: [GlossaryTerm] {
        let q = AstroLabFold(query)
        guard !q.isEmpty else { return GlossaryData.terms }
        return GlossaryData.terms.filter { term in
            AstroLabFold(term.termEN).contains(q)
                || AstroLabFold(term.termCS).contains(q)
                || AstroLabFold(term.definitionEN).contains(q)
                || AstroLabFold(term.definitionCS).contains(q)
        }
    }

    var body: some View {
        List(filtered) { term in
            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .firstTextBaseline) {
                    Text(term.termEN)
                        .font(LabFont.ui(15, weight: .bold))
                    Spacer()
                    Text(term.termCS)
                        .font(LabFont.ui(12))
                        .foregroundStyle(.secondary)
                }
                Text(term.definitionEN)
                    .font(.callout)
                Text(term.definitionCS)
                    .font(.callout)
                    .italic()
                    .foregroundStyle(.secondary)
            }
            .padding(.vertical, 4)
        }
        .searchable(text: $query, prompt: "Search EN/CS — try “ISCO”, “obzor”, “pulsar”")
        .navigationTitle("Glossary (\(filtered.count))")
    }
}

private func AstroLabFold(_ s: String) -> String {
    let stripped = s.applyingTransform(.stripDiacritics, reverse: false) ?? s
    return stripped.folding(options: .caseInsensitive, locale: nil)
}
