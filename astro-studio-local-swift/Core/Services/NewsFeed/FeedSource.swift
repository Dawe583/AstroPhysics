import Foundation

struct FeedSource: Identifiable, Hashable, Codable {
    enum Category: String, Codable, CaseIterable {
        case theory = "Theory"
        case astrophysics = "Astrophysics"
        case space = "Space"
        case general = "Science"

        var icon: String {
            switch self {
            case .theory: "atom"
            case .astrophysics: "sparkles"
            case .space: "moon.stars"
            case .general: "newspaper"
            }
        }
    }

    let id: String
    let name: String
    let category: Category
    let url: URL
}

enum FeedCatalog {
    static func arxiv(query: String) -> URL {
        var comps = URLComponents(string: "https://export.arxiv.org/api/query")!
        comps.queryItems = [
            URLQueryItem(name: "search_query", value: query),
            URLQueryItem(name: "sortBy", value: "submittedDate"),
            URLQueryItem(name: "sortOrder", value: "descending"),
            URLQueryItem(name: "max_results", value: "15")
        ]
        return comps.url!
    }

    static let all: [FeedSource] = [
        FeedSource(id: "arxiv-hepth", name: "arXiv hep-th", category: .theory, url: arxiv(query: "(cat:hep-th OR cat:gr-qc) AND (abs:%22string%20theory%22 OR abs:%22quantum%20gravity%22)")),
        FeedSource(id: "arxiv-astro", name: "arXiv astro-ph", category: .astrophysics, url: arxiv(query: "(cat:astro-ph.HE OR cat:astro-ph.CO OR cat:gr-qc) AND (abs:%22black%20hole%22 OR abs:%22gravitational%20waves%22 OR abs:%22dark%20matter%22)")),
        FeedSource(id: "quanta", name: "Quanta Magazine", category: .general, url: URL(string: "https://www.quantamagazine.org/feed/")!),
        FeedSource(id: "phys-physics", name: "Phys.org Physics", category: .general, url: URL(string: "https://phys.org/rss-feed/physics-news/")!),
        FeedSource(id: "phys-space", name: "Phys.org Space", category: .space, url: URL(string: "https://phys.org/rss-feed/space-news/")!),
        FeedSource(id: "nasa", name: "NASA News", category: .space, url: URL(string: "https://www.nasa.gov/rss/dyn/breaking_news.rss")!),
        FeedSource(id: "nature", name: "Nature", category: .general, url: URL(string: "https://www.nature.com/nature.rss")!),
        FeedSource(id: "science", name: "Science Magazine", category: .general, url: URL(string: "https://www.science.org/rss/news_current.xml")!),
        FeedSource(id: "sd-bh", name: "ScienceDaily Black Holes", category: .astrophysics, url: URL(string: "https://www.sciencedaily.com/rss/space_time/black_holes.xml")!),
        FeedSource(id: "sd-cosmo", name: "ScienceDaily Cosmology", category: .astrophysics, url: URL(string: "https://www.sciencedaily.com/rss/space_time/cosmology.xml")!),
        FeedSource(id: "sd-quantum", name: "ScienceDaily Quantum", category: .theory, url: URL(string: "https://www.sciencedaily.com/rss/matter_energy/quantum_physics.xml")!),
        FeedSource(id: "newscientist", name: "New Scientist", category: .general, url: URL(string: "https://www.newscientist.com/feed/home/")!),
        FeedSource(id: "spacecom", name: "Space.com", category: .space, url: URL(string: "https://www.space.com/rss")!)
    ]
}
