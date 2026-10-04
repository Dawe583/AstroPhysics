import Foundation

struct FeedItem: Identifiable, Hashable {
    let id: String
    let sourceID: String
    let sourceName: String
    let category: FeedSource.Category
    let title: String
    let summary: String
    let link: URL
    let published: Date

    func hash(into hasher: inout Hasher) { hasher.combine(id) }
    static func == (a: FeedItem, b: FeedItem) -> Bool { a.id == b.id }
}

final class FeedParser: NSObject, XMLParserDelegate {
    private var items: [FeedItem] = []
    private var source: FeedSource
    private var currentElement = ""
    private var currentText = ""

    private var title = ""
    private var summary = ""
    private var link = ""
    private var date = ""
    private var entryID = ""
    private var isEntry = false
    private var authorName = ""
    private var linkHref: String?
    private var linkRel: String?

    init(source: FeedSource) {
        self.source = source
    }

    static func parse(data: Data, source: FeedSource) -> [FeedItem] {
        let parser = FeedParser(source: source)
        let xml = XMLParser(data: data)
        xml.delegate = parser
        xml.parse()
        return parser.items
    }

    func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attrs: [String: String] = [:]) {
        currentElement = elementName
        currentText = ""
        switch elementName {
        case "item", "entry":
            isEntry = true
            title = ""; summary = ""; link = ""; date = ""; entryID = ""
            authorName = ""; linkHref = nil; linkRel = nil
        case "link":
            if isEntry, attrs["rel"] != nil || attrs["href"] != nil {
                linkRel = attrs["rel"]
                linkHref = attrs["href"]
            }
        default:
            break
        }
    }

    func parser(_ parser: XMLParser, foundCharacters string: String) {
        if isEntry { currentText += string }
    }

    func parser(_ parser: XMLParser, foundCDATA CDATABlock: Data) {
        if isEntry { currentText += String(data: CDATABlock, encoding: .utf8) ?? "" }
    }

    func parser(_ parser: XMLParser, didEndElement elementName: String, namespaceURI: String?, qualifiedName qName: String?) {
        defer {
            if elementName == "item" || elementName == "entry" { finishEntry() }
        }
        guard isEntry else { return }
        switch elementName {
        case "title": title = clean(currentText)
        case "description", "summary", "content":
            if summary.isEmpty { summary = stripTags(clean(currentText)) }
        case "pubDate", "published", "updated", "dc:date":
            if date.isEmpty { date = clean(currentText) }
        case "guid", "id": entryID = clean(currentText)
        case "name":
            if !clean(currentText).isEmpty { authorName = clean(currentText) }
        default:
            break
        }
    }

    private func finishEntry() {
        guard isEntry else { return }
        isEntry = false
        if link.isEmpty, let href = linkHref, !href.isEmpty { link = href }

        guard !title.isEmpty, let url = URL(string: link) else { return }
        let parsedDate = Self.parseDate(date) ?? Date.distantPast
        let stableID = (entryID.isEmpty ? url.absoluteString : entryID)
        items.append(FeedItem(
            id: stableID,
            sourceID: source.id,
            sourceName: source.name,
            category: source.category,
            title: title,
            summary: String(summary.prefix(600)),
            link: url,
            published: parsedDate
        ))
    }

    private func clean(_ s: String) -> String {
        s.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private func stripTags(_ html: String) -> String {
        html.replacingOccurrences(of: "<[^>]+>", with: " ", options: .regularExpression)
            .replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
    }

    static func parseDate(_ raw: String) -> Date? {
        guard !raw.isEmpty else { return nil }
        let formatters: [(String, Locale)] = [
            ("EEE, dd MMM yyyy HH:mm:ss ZZZZ", Locale(identifier: "en_US_POSIX")),
            ("EEE, dd MMM yyyy HH:mm:ss zzz", Locale(identifier: "en_US_POSIX")),
            ("yyyy-MM-dd'T'HH:mm:ssZ", Locale(identifier: "en_US_POSIX")),
            ("yyyy-MM-dd'T'HH:mm:ss.SSSZ", Locale(identifier: "en_US_POSIX")),
            ("yyyy-MM-dd'T'HH:mm:ssZZZZZ", Locale(identifier: "en_US_POSIX"))
        ]
        for (fmt, loc) in formatters {
            let f = DateFormatter()
            f.dateFormat = fmt
            f.locale = loc
            f.timeZone = TimeZone(secondsFromGMT: 0)
            if let d = f.date(from: raw) { return d }
        }
        if let iso = ISO8601DateFormatter().date(from: raw) { return iso }
        return nil
    }
}
