import SwiftUI

struct ReferencesView: View {
    enum Tag: String, CaseIterable, Identifiable {
        case textbook = "Textbook"
        case paper = "Paper"
        case observation = "Observation"

        var id: String { rawValue }
    }

    struct LitItem: Identifiable {
        let authors: String
        let title: String
        let venue: String
        let year: Int
        let tag: Tag
        let url: String
        let relatedChecks: [String]

        var id: String { title }
        var shortName: String { authors.split(separator: ",").first.map(String.init) ?? authors }
    }

    @State private var filter: Tag?

    private let dark = ThemeStore.shared.effectiveDark
    private var accent: Color { LabPalette.accent(dark) }

    private static let all: [LitItem] = [
        LitItem(authors: "M. B. Green, J. H. Schwarz, E. Witten", title: "Superstring Theory, Vols. I & II", venue: "Cambridge Univ. Press", year: 1987, tag: .textbook, url: "https://search.worldcat.org/search?q=Superstring+Theory+Green+Schwarz+Witten", relatedChecks: ["checks 01–08"]),
        LitItem(authors: "J. Polchinski", title: "Dirichlet-Branes and Ramond-Ramond Charges", venue: "Phys. Rev. Lett. 75, 4724 · hep-th/9510017", year: 1995, tag: .paper, url: "https://arxiv.org/abs/hep-th/9510017", relatedChecks: ["checks 09–12"]),
        LitItem(authors: "J. Polchinski", title: "String Theory, Vols. 1 & 2", venue: "Cambridge Monographs Math. Phys.", year: 1998, tag: .textbook, url: "https://search.worldcat.org/search?q=String+Theory+Polchinski+Cambridge", relatedChecks: ["checks 09–12"]),
        LitItem(authors: "K. Becker, M. Becker, J. H. Schwarz", title: "String Theory and M-Theory: A Modern Introduction", venue: "Cambridge Univ. Press", year: 2007, tag: .textbook, url: "https://search.worldcat.org/search?q=String+Theory+and+M-Theory+Becker+Schwarz", relatedChecks: ["checks 13–16"]),
        LitItem(authors: "P. Di Francesco, P. Mathieu, D. Sénéchal", title: "Conformal Field Theory", venue: "Springer GTM", year: 1997, tag: .textbook, url: "https://search.worldcat.org/search?q=Conformal+Field+Theory+Di+Francesco+Mathieu+Senechal", relatedChecks: ["check 17"]),
        LitItem(authors: "J. H. Conway, N. J. A. Sloane", title: "Sphere Packings, Lattices and Groups (3rd ed.)", venue: "Springer GMW 290", year: 1999, tag: .textbook, url: "https://search.worldcat.org/search?q=Sphere+Packings+Lattices+and+Groups+Conway+Sloane", relatedChecks: ["check 18"]),
        LitItem(authors: "G. Veneziano", title: "Construction of a crossing-symmetric, Regge-behaved amplitude for linearly rising trajectories", venue: "Il Nuovo Cimento A 57, 190", year: 1968, tag: .paper, url: "https://doi.org/10.1007/BF02824491", relatedChecks: ["check 19"]),
        LitItem(authors: "P. Ramond", title: "Dual Theory for Free Fermions", venue: "Phys. Rev. D 3, 2415", year: 1971, tag: .paper, url: "https://doi.org/10.1103/PhysRevD.3.2415", relatedChecks: ["check 20"]),
        LitItem(authors: "M. B. Green, J. H. Schwarz", title: "Anomaly Cancellations in Supersymmetric D=10 Gauge Theory", venue: "Phys. Lett. B 149, 117", year: 1984, tag: .paper, url: "https://doi.org/10.1016/0370-2693(84)91573-X", relatedChecks: ["checks 21–22"]),
        LitItem(authors: "J. Maldacena", title: "The Large N Limit of Superconformal Field Theories and Supergravity", venue: "Adv. Theor. Math. Phys. 2, 231 · hep-th/9711200", year: 1997, tag: .paper, url: "https://arxiv.org/abs/hep-th/9711200", relatedChecks: ["check 23"]),
        LitItem(authors: "A. Strominger, C. Vafa", title: "Microscopic Origin of the Bekenstein-Hawking Entropy", venue: "Phys. Lett. B 379, 99 · hep-th/9602114", year: 1996, tag: .paper, url: "https://arxiv.org/abs/hep-th/9602114", relatedChecks: ["check 24"]),
        LitItem(authors: "R. A. Hulse, J. H. Taylor", title: "Discovery of a Pulsar in a Binary System", venue: "ApJ 195, L51", year: 1975, tag: .observation, url: "https://doi.org/10.1086/181708", relatedChecks: ["check 25"]),
        LitItem(authors: "B. P. Abbott et al. (LIGO/Virgo)", title: "Observation of Gravitational Waves from a Binary Black Hole Merger", venue: "Phys. Rev. Lett. 116, 061102", year: 2016, tag: .observation, url: "https://arxiv.org/abs/1602.03837", relatedChecks: ["check 26"]),
        LitItem(authors: "G. Kopp, J. L. Lean", title: "A new, lower value of total solar irradiance: Evidence and climate significance", venue: "Geophys. Res. Lett. 38, L01706", year: 2011, tag: .observation, url: "https://doi.org/10.1029/2010GL045777", relatedChecks: ["check 27"]),
        LitItem(authors: "R. K. Kopparapu et al.", title: "Habitable Zones Around Main-Sequence Stars: Dependence on Planetary Mass", venue: "ApJ · arXiv:1301.6674", year: 2013, tag: .paper, url: "https://arxiv.org/abs/1301.6674", relatedChecks: ["check 28"])
    ]

    private var items: [LitItem] {
        guard let filter else { return Self.all }
        return Self.all.filter { $0.tag == filter }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Reading Room", eyebrow: "Primary literature behind the lab checks")
                filterChips
                libraryCard
                mappingCard
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("References")
    }

    private var filterChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                chipButton(nil, label: "All")
                ForEach(Tag.allCases) { t in
                    chipButton(t, label: t.rawValue)
                }
            }
        }
    }

    private func chipButton(_ tag: Tag?, label: String) -> some View {
        let active = filter == tag
        return Button {
            filter = active ? nil : tag
        } label: {
            HStack(spacing: 5) {
                Circle().fill(tintColor(tag)).frame(width: 7, height: 7)
                Text(label).font(LabFont.mono(11)).foregroundStyle(.primary)
            }
            .padding(.horizontal, 10).padding(.vertical, 6)
            .background(Capsule().fill(tintColor(tag).opacity(active ? 0.30 : 0.12)))
            .overlay(Capsule().strokeBorder(tintColor(tag).opacity(active ? 0.65 : 0.25), lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    private func tintColor(_ tag: Tag?) -> Color {
        switch tag {
        case .none: LabPalette.accent(dark)
        case .textbook: accent
        case .paper: LabPalette.ok(dark)
        case .observation: LabPalette.warn(dark)
        }
    }

    private var libraryCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 0) {
                ForEach(items) { item in
                    row(item)
                }
            }
        }
    }

    private func row(_ item: LitItem) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .firstTextBaseline) {
                Text(item.title)
                    .font(LabFont.display(15))
                Spacer(minLength: 12)
                Text("\(item.year)")
                    .font(LabFont.mono(13, weight: .bold))
                    .foregroundStyle(accent)
            }
            Text(item.authors + " · " + item.venue)
                .font(.caption)
                .foregroundStyle(.secondary)
                .lineLimit(2)
            HStack(alignment: .center) {
                Text(item.tag.rawValue.uppercased())
                    .font(LabFont.mono(9.5, weight: .bold))
                    .tracking(1)
                    .padding(.horizontal, 7).padding(.vertical, 3)
                    .background(RoundedRectangle(cornerRadius: 5).fill(tintColor(item.tag).opacity(0.16)))
                    .foregroundStyle(tintColor(item.tag))
                Spacer()
                if let url = URL(string: item.url) {
                    Link(destination: url) {
                        HStack(spacing: 4) {
                            Image(systemName: "arrow.up.right.square").font(.system(size: 11, weight: .semibold))
                            Text("Open").font(LabFont.mono(11, weight: .semibold))
                        }
                        .padding(.horizontal, 11).padding(.vertical, 6)
                        .background(Capsule().fill(accent.opacity(0.14)))
                        .overlay(Capsule().strokeBorder(accent.opacity(0.35), lineWidth: 1))
                        .foregroundStyle(accent)
                    }
                }
            }
            Text(item.relatedChecks.joined(separator: " · "))
                .font(LabFont.mono(10.5))
                .foregroundStyle(.tertiary)
        }
        .padding(.vertical, 10)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Color.primary.opacity(0.06)).frame(height: 1)
        }
    }

    private var mappingCard: some View {
        GlassCard(cornerRadius: 14) {
            VStack(alignment: .leading, spacing: LabSpacing.xs) {
                HStack(alignment: .top, spacing: 8) {
                    Image(systemName: "checkmark.shield")
                        .foregroundStyle(LabPalette.warn(dark))
                    Text("Every verification module cites its sources here; check numbers follow the Checks browser index.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                VStack(alignment: .leading, spacing: 3) {
                    Text("Textbooks ground formal checks 01–18.")
                    Text("Founding papers anchor checks 19–24.")
                    Text("Observations close the loop at 25–28.")
                }
                .font(LabFont.mono(10.5))
                .foregroundStyle(.tertiary)
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(Self.all) { item in
                            Text("\(item.relatedChecks.joined(separator: ",")) ← \(item.shortName) \(String(item.year))")
                                .font(LabFont.mono(10))
                                .padding(.horizontal, 8).padding(.vertical, 4)
                                .background(Capsule().fill(Color.primary.opacity(0.05)))
                                .foregroundStyle(.secondary)
                        }
                    }
                }
            }
        }
    }
}
