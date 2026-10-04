import Foundation
import Observation

@Observable
final class NewsStore {
    struct State {
        var items: [FeedItem] = []
        var isLoading = false
        var lastUpdated: Date?
        var failedSources: [String] = []
        var query = ""
        var category: FeedSource.Category?

        func matches(_ item: FeedItem) -> Bool {
            let catOK = category == nil || item.category == category!
            guard !query.isEmpty else { return catOK }
            let q = query.lowercased()
            return item.title.lowercased().contains(q) || item.summary.lowercased().contains(q)
        }
    }

    var state = State()
    static let breakthroughKeywords = ["breakthrough", "first time", "first-ever", "discovery", "new evidence", "unexpected", "anomaly", "confirms", "detects", "reveals", "milestone"]
    static let shared = NewsStore()

    var bookmarks: [FeedItem] = [] {
        didSet { saveBookmarks() }
    }

    private static let bookmarksKey = "news_bookmarks"

    private var cacheURL: URL? {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?
            .appendingPathComponent("news_cache.json")
    }

    init() {
        loadCache()
        loadBookmarks()
    }

    var breakthroughs: [FeedItem] {
        state.items.filter { Self.isBreakthrough($0) }
    }

    static func isBreakthrough(_ item: FeedItem) -> Bool {
        let t = (item.title + " " + item.summary).lowercased()
        return breakthroughKeywords.contains { t.contains($0) }
    }

    func isBookmarked(_ item: FeedItem) -> Bool {
        bookmarks.contains { $0.link == item.link || $0.id == item.id }
    }

    func toggleBookmark(_ item: FeedItem) {
        if let index = bookmarks.firstIndex(where: { $0.link == item.link || $0.id == item.id }) {
            bookmarks.remove(at: index)
        } else {
            bookmarks.insert(item, at: 0)
        }
        Haptics.tap()
    }

    private func saveBookmarks() {
        let payload = bookmarks.map(CachedItem.init)
        if let data = try? JSONEncoder().encode(payload) {
            UserDefaults.standard.set(data, forKey: Self.bookmarksKey)
        }
    }

    private func loadBookmarks() {
        guard let data = UserDefaults.standard.data(forKey: Self.bookmarksKey),
              let payload = try? JSONDecoder().decode([CachedItem].self, from: data) else { return }
        bookmarks = payload.compactMap(\.asFeedItem)
    }

    @MainActor
    func refresh() async {
        state.isLoading = true
        state.failedSources = []
        await withTaskGroup(of: (FeedSource, [FeedItem]?).self) { group in
            for src in FeedCatalog.all where SourcePreferences.shared.isEnabled(src.id) {
                group.addTask { (src, await Self.fetch(source: src)) }
            }
            var collected: [FeedItem] = []
            for await (src, items) in group {
                if let items {
                    collected.append(contentsOf: items)
                } else {
                    state.failedSources.append(src.name)
                }
            }
            collected.sort { $0.published > $1.published }
            if !collected.isEmpty || state.items.isEmpty {
                state.items = collected
                state.lastUpdated = Date()
                saveCache(collected)
            } else if !collected.isEmpty {
                state.items = collected
                state.lastUpdated = Date()
                saveCache(collected)
            }
        }
        state.isLoading = false
    }

    nonisolated private static func fetch(source: FeedSource) async -> [FeedItem]? {
        var req = URLRequest(url: source.url, timeoutInterval: 12)
        req.setValue("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 StringLab/4.0", forHTTPHeaderField: "User-Agent")
        do {
            let (data, resp) = try await URLSession.shared.data(for: req)
            guard let http = resp as? HTTPURLResponse, (200..<300).contains(http.statusCode), !data.isEmpty else { return nil }
            let items = FeedParser.parse(data: data, source: source)
            return items.isEmpty ? nil : items
        } catch {
            return nil
        }
    }

    private func saveCache(_ items: [FeedItem]) {
        guard let url = cacheURL else { return }
        let payload = CachedFeed(lastUpdated: Date(), items: items.map(CachedItem.init))
        if let data = try? JSONEncoder().encode(payload) {
            try? data.write(to: url, options: .atomic)
        }
    }

    private func loadCache() {
        guard let url = cacheURL, let data = try? Data(contentsOf: url),
              let payload = try? JSONDecoder().decode(CachedFeed.self, from: data) else { return }
        state.items = payload.items.compactMap(\.asFeedItem)
        state.lastUpdated = payload.lastUpdated
    }
}

private struct CachedFeed: Codable {
    let lastUpdated: Date
    let items: [CachedItem]
}

struct CachedItem: Codable {
    let id, sourceID, sourceName, categoryRaw, title, summary, link: String
    let published: Date

    init(item: FeedItem) {
        id = item.id; sourceID = item.sourceID; sourceName = item.sourceName
        categoryRaw = item.category.rawValue; title = item.title
        summary = item.summary; link = item.link.absoluteString
        published = item.published
    }

    var asFeedItem: FeedItem? {
        guard let cat = FeedSource.Category(rawValue: categoryRaw), let url = URL(string: link) else { return nil }
        return FeedItem(id: id, sourceID: sourceID, sourceName: sourceName, category: cat,
                        title: title, summary: summary, link: url, published: published)
    }
}
