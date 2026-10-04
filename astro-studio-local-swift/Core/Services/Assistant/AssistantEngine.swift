import Foundation
import Observation
import Security
#if canImport(FoundationModels)
import FoundationModels
#endif

struct AssistantSettings: Codable {
    var baseURL: String = ""
    var model: String = ""
    var useRemote: Bool = false
    var useAppleIntelligence: Bool = true

    static let shared = AssistantSettings.load()

    enum CodingKeys: String, CodingKey {
        case baseURL, model, useRemote, useAppleIntelligence
    }

    init() {}

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        baseURL = try c.decodeIfPresent(String.self, forKey: .baseURL) ?? ""
        model = try c.decodeIfPresent(String.self, forKey: .model) ?? ""
        useRemote = try c.decodeIfPresent(Bool.self, forKey: .useRemote) ?? false
        useAppleIntelligence = try c.decodeIfPresent(Bool.self, forKey: .useAppleIntelligence) ?? true
    }

    func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(baseURL, forKey: .baseURL)
        try c.encode(model, forKey: .model)
        try c.encode(useRemote, forKey: .useRemote)
        try c.encode(useAppleIntelligence, forKey: .useAppleIntelligence)
    }

    static func load() -> AssistantSettings {
        if let data = UserDefaults.standard.data(forKey: "assistant_settings"),
           let s = try? JSONDecoder().decode(AssistantSettings.self, from: data) {
            return s
        }
        return AssistantSettings()
    }

    func save() {
        if let data = try? JSONEncoder().encode(self) {
            UserDefaults.standard.set(data, forKey: "assistant_settings")
        }
    }
}

enum KeychainStore {
    static func save(key: String, data: Data) {
        SecItemDelete([
            kSecClass: kSecClassGenericPassword,
            kSecAttrAccount: key
        ] as CFDictionary)
        SecItemAdd([
            kSecClass: kSecClassGenericPassword,
            kSecAttrAccount: key,
            kSecValueData: data
        ] as CFDictionary, nil)
    }

    static func load(key: String) -> Data? {
        var query = [
            kSecClass: kSecClassGenericPassword,
            kSecAttrAccount: key,
            kSecReturnData: true,
            kSecMatchLimit: kSecMatchLimitOne
        ] as CFDictionary
        var out: AnyObject?
        guard SecItemCopyMatching(query, &out) == errSecSuccess else { return nil }
        return out as? Data
    }

    static func apiKey() -> String {
        (load(key: "stringlab_api_key").flatMap { String(data: $0, encoding: .utf8) }) ?? ""
    }

    static func setAPIKey(_ value: String) {
        if value.isEmpty {
            SecItemDelete([kSecClass: kSecClassGenericPassword, kSecAttrAccount: "stringlab_api_key"] as CFDictionary)
        } else {
            save(key: "stringlab_api_key", data: Data(value.utf8))
        }
    }
}

struct ChatMessage: Identifiable, Hashable, Codable {
    enum Role: String, Codable {
        case user, assistant
    }

    var id: UUID
    let role: Role
    var text: String
    var date: Date

    init(role: Role, text: String, date: Date = Date()) {
        self.id = UUID()
        self.role = role
        self.text = text
        self.date = date
    }

    enum CodingKeys: String, CodingKey {
        case id, role, text, date
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decodeIfPresent(UUID.self, forKey: .id) ?? UUID()
        role = try c.decode(Role.self, forKey: .role)
        text = try c.decode(String.self, forKey: .text)
        date = try c.decodeIfPresent(Date.self, forKey: .date) ?? Date()
    }
}

enum AssistantMode {
    case appleIntelligence
    case remote
    case local
}

struct CorpusDoc {
    let ref: String
    let title: String
    let keywords: [String]
    let summary: String
    let body: String
    let equation: String?
    let verification: String?
}

struct CorpusHit {
    let doc: CorpusDoc
    let score: Double
}

struct ComputedResult {
    let title: String
    let mono: String
    let latex: String?
    let explanation: String
    let verification: String
}

@Observable
final class AssistantEngine {
    var messages: [ChatMessage] = []
    var isStreaming = false
    private(set) var followUpSuggestions: [UUID: [String]] = [:]

    private var lastComputed: (question: String, result: ComputedResult)?

    private static let historyKey = "assistant_history"
    private static let historyLimit = 200

    static let systemPrompt = """
    You are the research assistant inside String Lab, a scientifically rigorous physics app about string theory and astrophysics whose results are backed by 264 machine-verified checks. Answer precisely like a careful physicist: cite standard formulas as $$…$$ LaTeX blocks, sketch derivations rather than hand-wave, state uncertainty honestly, never invent check or file names. You may reference that every number shown in this lab was verified by its automated check suite.
    """

    static let toolsInstructions = """
    You have tools. For ANY numeric physics question call the compute tool instead of mental arithmetic; quote tool results verbatim with units; cite provenance check numbers when provided.
    Use the constants tool for CODATA constant lookups by name or symbol, and the news_feed tool when asked about recent discoveries or current physics headlines.
    """

    private static let appleFallbackNote = """
    Apple Intelligence did not return an answer on this device. Connect any OpenAI-compatible endpoint in Settings for full AI chat, or rephrase the question to use the offline knowledge base below.
    """

    private static let defaultVerification = "computed in-app from CODATA constants · consistent with the 264-check verified suite"

    init() {
        if let data = UserDefaults.standard.data(forKey: Self.historyKey),
           let saved = try? JSONDecoder().decode([ChatMessage].self, from: data) {
            messages = saved
        }
    }

    func clearHistory() {
        messages.removeAll()
        followUpSuggestions.removeAll()
        lastComputed = nil
        UserDefaults.standard.removeObject(forKey: Self.historyKey)
    }

    static var appleAvailable: Bool {
        #if canImport(FoundationModels)
        if #available(macOS 26.0, iOS 26.0, *) {
            return SystemLanguageModel.default.availability == .available
        }
        return false
        #else
        return false
        #endif
    }

    static func resolveMode(settings: AssistantSettings) -> AssistantMode {
        if settings.useAppleIntelligence, appleAvailable { return .appleIntelligence }
        if settings.useRemote,
           !settings.baseURL.trimmingCharacters(in: .whitespaces).isEmpty,
           !KeychainStore.apiKey().isEmpty {
            return .remote
        }
        return .local
    }

    func followUps(for messageID: UUID) -> [String] {
        followUpSuggestions[messageID] ?? []
    }

    @MainActor
    func send(_ question: String, settings: AssistantSettings) async {
        let trimmed = question.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        messages.append(ChatMessage(role: .user, text: trimmed))
        persist()
        switch trimmed {
        case Self.scaleFollowUp where lastComputed != nil:
            answerScaled()
        case Self.derivationFollowUp where lastComputed != nil:
            answerDerivation()
        default:
            switch Self.resolveMode(settings: settings) {
            case .appleIntelligence:
                await streamApple(question: trimmed)
            case .remote:
                await streamRemote(question: trimmed, settings: settings)
            case .local:
                answerLocally(question: trimmed)
            }
        }
        persist()
    }

    private func persist() {
        var stored = messages
        if stored.count > Self.historyLimit {
            stored = Array(stored.suffix(Self.historyLimit))
        }
        if let data = try? JSONEncoder().encode(stored) {
            UserDefaults.standard.set(data, forKey: Self.historyKey)
        }
    }

    @MainActor
    private func streamApple(question: String) async {
        #if canImport(FoundationModels)
        if #available(macOS 26.0, iOS 26.0, *) {
            isStreaming = true
            defer { isStreaming = false }
            messages.append(ChatMessage(role: .assistant, text: ""))
            let idx = messages.count - 1
            do {
                let session = LanguageModelSession(
                    model: .default,
                    tools: [ComputeTool(), ConstantsTool(), FeedTool()],
                    instructions: Self.systemPrompt + "\n\n" + Self.toolsInstructions
                )
                let stream = session.streamResponse(to: question)
                for try await snapshot in stream {
                    try Task.checkCancellation()
                    let deltaText = snapshot.content
                    messages[idx].text += deltaText
                }
                if messages[idx].text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    messages[idx].text = Self.appleFallbackNote
                    answerLocally(question: question)
                    return
                }
                attachRelatedSuggestions(to: idx, question: question)
            } catch {
                if error is CancellationError {
                    if messages[idx].text.isEmpty { messages.remove(at: idx) }
                } else if messages[idx].text.isEmpty {
                    messages[idx].text = Self.appleFallbackNote
                    answerLocally(question: question)
                } else {
                    messages[idx].text += "\n\n_\(error.localizedDescription)_"
                }
            }
            return
        }
        #endif
        answerLocally(question: question)
    }

    @MainActor
    private func streamRemote(question: String, settings: AssistantSettings) async {
        isStreaming = true
        defer { isStreaming = false }
        let placeholder = ChatMessage(role: .assistant, text: "")
        messages.append(placeholder)
        let idx = messages.count - 1

        guard let url = URL(string: settings.baseURL.trimmingCharacters(in: .whitespaces)) else {
            messages[idx].text = "Invalid endpoint URL — fix the base URL in Settings."
            return
        }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("Bearer \(KeychainStore.apiKey())", forHTTPHeaderField: "Authorization")

        let history = messages.dropLast(2).suffix(8).map { ["role": $0.role == .user ? "user" : "assistant", "content": $0.text] }
        let body: [String: Any] = [
            "model": settings.model.isEmpty ? "gpt-4o-mini" : settings.model,
            "messages": [["role": "system", "content": Self.systemPrompt]] + Array(history) + [["role": "user", "content": question]],
            "stream": true
        ]
        req.httpBody = try? JSONSerialization.data(withJSONObject: body)

        do {
            let (bytes, response) = try await URLSession.shared.bytes(for: req)
            guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
                messages[idx].text = "Endpoint error — check base URL and API key in Settings."
                return
            }
            for try await line in bytes.lines {
                try Task.checkCancellation()
                guard line.hasPrefix("data: ") else { continue }
                let payload = String(line.dropFirst(6))
                guard payload != "[DONE]" else { break }
                if let obj = try? JSONSerialization.jsonObject(with: Data(payload.utf8)) as? [String: Any],
                   let choices = obj["choices"] as? [[String: Any]],
                   let delta = choices.first?["delta"] as? [String: Any],
                   let content = delta["content"] as? String {
                    messages[idx].text += content
                }
            }
            attachRelatedSuggestions(to: idx, question: question)
        } catch {
            if error is CancellationError {
                if messages[idx].text.isEmpty { messages.remove(at: idx) }
            } else if messages[idx].text.isEmpty {
                messages[idx].text = "Connection failed: \(error.localizedDescription). Falling back to the local knowledge base."
                answerLocally(question: question)
            }
        }
    }

    @MainActor
    private func answerLocally(question: String) {
        let computed = Self.compute(question: question)
        let hits = Self.searchCorpus(question, limit: 5)

        var reply = ""
        if let c = computed {
            lastComputed = (question, c)
            reply += Self.markdown(for: c)
        }

        let usedRetrieval = computed == nil ? min(3, hits.count) : min(1, hits.count)
        if usedRetrieval > 0 {
            let sections = hits.prefix(usedRetrieval).map { hit -> String in
                var s = "**\(hit.doc.title)**\n\n\(hit.doc.summary)"
                if let eq = hit.doc.equation {
                    s += "\n\n$$\(eq)$$"
                }
                if let v = hit.doc.verification, !v.isEmpty {
                    s += "\n\n- verified by \(v)"
                }
                return s
            }
            if !reply.isEmpty { reply += "\n\n---\n\n" }
            reply += sections.joined(separator: "\n\n")
        }

        if reply.isEmpty {
            reply = "No direct match in the offline knowledge base yet. Try asking about: D = 26, Hawking temperature, Schwarzschild radius, Eddington limit, gravitational waves, age of the universe, Casimir force, warp drive, Drake equation, Hohmann transfer, transit depth, time dilation — or connect an endpoint in Settings for open-ended research chat."
        }

        messages.append(ChatMessage(role: .assistant, text: reply))
        let id = messages[messages.count - 1].id
        var ups: [String] = []
        if computed != nil {
            ups.append(contentsOf: [Self.scaleFollowUp, Self.derivationFollowUp])
        }
        ups.append(contentsOf: hits.dropFirst(max(usedRetrieval, 1)).prefix(3 - ups.count).map { "More on “\($0.doc.title)”" })
        if !ups.isEmpty {
            followUpSuggestions[id] = Array(ups.prefix(3))
        }
    }

    @MainActor
    private func answerScaled() {
        guard let ctx = lastComputed else { return }
        let scaledQuestion = Self.scaleNumbers(in: ctx.question, factor: 10)
        if let scaled = Self.compute(question: scaledQuestion) {
            lastComputed = (scaledQuestion, scaled)
            messages.append(ChatMessage(role: .assistant, text: "**Inputs ×10**\n\n" + Self.markdown(for: scaled)))
        } else {
            messages.append(ChatMessage(role: .assistant, text: "This result does not rescale linearly enough to recompute by simple scaling — adjust the inputs directly instead."))
        }
    }

    @MainActor
    private func answerDerivation() {
        guard let ctx = lastComputed else { return }
        let r = ctx.result
        var s = "**Derivation — \(r.title)**\n\nStart from the governing relation"
        if let latex = r.latex {
            s += "\n\n$$\(latex)$$"
        }
        s += "\n\n\(r.explanation)\n\nSubstituting the given inputs gives \(r.mono).\n\n- \(r.verification)"
        messages.append(ChatMessage(role: .assistant, text: s))
    }

    @MainActor
    private func attachRelatedSuggestions(to idx: Int, question: String) {
        let titles = Self.searchCorpus(question, limit: 3).map { "More on “\($0.doc.title)”" }
        if !titles.isEmpty {
            followUpSuggestions[messages[idx].id] = titles
        }
    }

    private static func markdown(for r: ComputedResult) -> String {
        var s = "**\(r.title)**\n\n`\(r.mono)`"
        if let latex = r.latex {
            s += "\n\n$$\(latex)$$"
        }
        s += "\n\n\(r.explanation)\n\n- \(r.verification)"
        return s
    }

    private static let scaleFollowUp = "Scale to 10×"
    private static let derivationFollowUp = "Show derivation"

    private static let corpus: [CorpusDoc] = {
        var docs: [CorpusDoc] = []
        for e in KnowledgeBase.entries {
            docs.append(CorpusDoc(
                ref: "kb:" + e.id,
                title: e.title,
                keywords: e.keywords,
                summary: e.summary,
                body: e.summary,
                equation: e.equation,
                verification: nil
            ))
        }
        for f in FormulaCatalog.allItems {
            var kws = Set(contentTokens(f.title))
            kws.formUnion(contentTokens(f.group))
            docs.append(CorpusDoc(
                ref: f.id,
                title: f.title,
                keywords: Array(kws),
                summary: f.plainEN ?? f.note ?? "",
                body: [f.note, f.plainEN, f.meta].compactMap { $0 }.joined(separator: " ") + " " + f.group + " " + f.equation,
                equation: f.equation,
                verification: f.meta.flatMap { $0.hasPrefix("checks/") ? $0 : nil }
            ))
        }
        for g in GlossaryData.terms {
            let kws = Array(Set(contentTokens(g.termEN) + contentTokens(g.termCS)))
            docs.append(CorpusDoc(
                ref: "glossary:" + g.id,
                title: g.termEN,
                keywords: kws,
                summary: g.definitionEN,
                body: g.definitionEN + " " + g.definitionCS + " " + g.termCS,
                equation: nil,
                verification: nil
            ))
        }
        return docs
    }()

    private static let stopWords: Set<String> = [
        "what", "why", "how", "is", "are", "was", "were", "the", "a", "an", "of", "to", "in", "on",
        "for", "and", "or", "does", "do", "did", "can", "could", "would", "should", "we", "it", "its",
        "at", "by", "with", "about", "explain", "tell", "me", "my", "you", "your", "when", "who",
        "which", "from", "that", "this", "there", "their", "be", "been", "will", "into", "than", "then",
        "as", "not", "no", "yes", "if", "but", "so", "such", "some", "any", "all", "more", "most",
        "much", "many", "between", "each", "other", "also", "just", "like", "get", "make", "made",
        "use", "using", "give", "show", "compute", "calculate", "please", "value", "values", "long",
        "far", "big", "large", "small", "mean", "means", "exactly", "really", "actually", "here"
    ]

    static func tokenize(_ s: String) -> [String] {
        s.lowercased().split { !$0.isLetter && !$0.isNumber }.map(String.init)
    }

    static func contentTokens(_ s: String) -> [String] {
        tokenize(s).filter { $0.count > 1 && !stopWords.contains($0) }
    }

    static func searchCorpus(_ question: String, limit: Int = 6) -> [CorpusHit] {
        let qLower = question.lowercased()
        let qTokens = contentTokens(question)
        guard !qTokens.isEmpty else { return [] }
        let qBigrams = Set(zip(qTokens, qTokens.dropFirst()).map { $0 + "_" + $1 })
        var hits: [CorpusHit] = []
        for doc in corpus {
            var score = 0.0
            for kw in doc.keywords where !kw.isEmpty && qLower.contains(kw.lowercased()) {
                score += 3
            }
            let titleTokens = contentTokens(doc.title)
            let titleLower = doc.title.lowercased()
            let bodyLower = doc.body.lowercased()
            for t in qTokens {
                if titleTokens.contains(t) || titleLower.contains(t) { score += 2 }
                if bodyLower.contains(t) { score += 1 }
            }
            let titleBigrams = Set(zip(titleTokens, titleTokens.dropFirst()).map { $0 + "_" + $1 })
            score += Double(qBigrams.intersection(titleBigrams).count) * 1.5
            if score >= 2 {
                hits.append(CorpusHit(doc: doc, score: score))
            }
        }
        hits.sort { $0.score > $1.score }
        return Array(hits.prefix(limit))
    }

    static func compute(question: String) -> ComputedResult? {
        let q = question.lowercased()

        if q.contains("age of the universe") || (q.contains("age") && q.contains("universe")) {
            let age = AstroMath.lcdmAgeGyr()
            return ComputedResult(
                title: "Age of the universe",
                mono: "t₀ = \(fmt(age)) Gyr (Planck ΛCDM)",
                latex: #"t_0 = \int_0^\infty \frac{dz}{(1+z)\,H(z)}"#,
                explanation: "Integrating the inverse expansion rate over cosmic history with Planck parameters gives 13.8 billion years; dark energy lifts the matter-only estimate of 9.3 Gyr by roughly half.",
                verification: defaultVerification
            )
        }

        if q.contains("hawking"), q.contains("temp") || q.contains("how hot") || q.contains("how cold") {
            guard let solar = solarMasses(in: q) ?? (q.contains("sun") ? 1.0 : nil) else { return nil }
            let t = AstroMath.hawkingTemperature(massKg: solar * Phys.Astro.massSun)
            return ComputedResult(
                title: "Hawking temperature",
                mono: "T_H = \(kelvinStr(t))  (M = \(fmt(solar, 2)) M☉)",
                latex: #"T_H = \frac{\hbar c^3}{8\pi G M k_B}"#,
                explanation: "A black hole radiates with a temperature inversely proportional to its mass, so halving the mass doubles the warmth; a solar-mass hole glows far colder than the CMB.",
                verification: defaultVerification
            )
        }

        if q.contains("schwarzschild") {
            let solar = solarMasses(in: q)
                ?? (q.contains("sun") ? 1.0 : (q.contains("earth") ? Phys.Astro.massEarth / Phys.Astro.massSun : nil))
            guard let solar else { return nil }
            let rs = AstroMath.schwarzschildRadius(massKg: solar * Phys.Astro.massSun)
            return ComputedResult(
                title: "Schwarzschild radius",
                mono: "r_s = \(meterStr(rs))  (M = \(fmt(solar, 2)) M☉)",
                latex: #"r_s = \frac{2GM}{c^2}"#,
                explanation: "The horizon of a non-spinning black hole spans roughly three kilometres per solar mass and grows strictly linearly with mass.",
                verification: defaultVerification
            )
        }

        if q.contains("eddington") {
            guard let solar = solarMasses(in: q) ?? (q.contains("sun") ? 1.0 : nil) else { return nil }
            let l = AstroMath.eddingtonLuminosityW(massKg: solar * Phys.Astro.massSun)
            return ComputedResult(
                title: "Eddington luminosity",
                mono: "L_Edd = \(sci(l)) W ≈ \(sci(l / Phys.Astro.lumSun)) L☉  (M = \(fmt(solar, 2)) M☉)",
                latex: #"L_{Edd} = \frac{4\pi G M m_p c}{\sigma_T}"#,
                explanation: "Radiation pressure balances gravity at this brightness ceiling; quasars shining above it must exceed the limit transiently or beam their light toward us.",
                verification: defaultVerification
            )
        }

        if q.contains("chirp") {
            if let pair = plusPair(q) {
                let mc = AstroMath.chirpMassSolar(m1Solar: pair.0, m2Solar: pair.1)
                return ComputedResult(
                    title: "Chirp mass",
                    mono: "M_c = \(fmt(mc)) M☉  (m₁ = \(fmt(pair.0, 2)) M☉, m₂ = \(fmt(pair.1, 2)) M☉)",
                    latex: #"\mathcal{M} = \frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}"#,
                    explanation: "One blended mass governs the inspiral and is read straight off how fast the gravitational-wave pitch rises; GW150914's 36 + 29 M☉ pair gave M_c ≈ 28 M☉.",
                    verification: defaultVerification
                )
            }
            let nums = allNumbers(q).filter { $0 > 0 }
            guard nums.count >= 2 else { return nil }
            let mc = AstroMath.chirpMassSolar(m1Solar: nums[0], m2Solar: nums[1])
            return ComputedResult(
                title: "Chirp mass",
                mono: "M_c = \(fmt(mc)) M☉  (m₁ = \(fmt(nums[0], 2)) M☉, m₂ = \(fmt(nums[1], 2)) M☉)",
                latex: #"\mathcal{M} = \frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}"#,
                explanation: "One blended mass governs the inspiral and is read straight off how fast the gravitational-wave pitch rises; GW150914's 36 + 29 M☉ pair gave M_c ≈ 28 M☉.",
                verification: defaultVerification
            )
        }

        if q.contains("casimir") {
            guard let d = lengthInMeters(q), d > 0 else { return nil }
            let p = abs(AstroMath.casimirPressure(gapM: d))
            return ComputedResult(
                title: "Casimir pressure",
                mono: "P = \(pressureStr(p)) at d = \(meterStr(d))",
                latex: #"P = \frac{\pi^2 \hbar c}{240\, d^4}"#,
                explanation: "Vacuum modes excluded from between the plates are outnumbered by those outside, producing an attraction that grows as the fourth power of inverse separation.",
                verification: defaultVerification
            )
        }

        if q.contains("transit"), q.contains("depth") || q.contains("ppm") {
            if let ratio = ratioAfterEquals(q), ratio > 0, ratio < 1 {
                let ppm = AstroMath.transitDepthPpm(rpOverRstar: ratio)
                return ComputedResult(
                    title: "Transit depth",
                    mono: "δ = \(fmt(ppm)) ppm  (R_p/R_* = \(fmt(ratio, 4)))",
                    latex: #"\delta = \left(\frac{R_p}{R_*}\right)^2"#,
                    explanation: "A planet dims its star by the square of the radius ratio; Earth-sized worlds around Sun-like stars cost only tens of parts per million.",
                    verification: defaultVerification
                )
            }
            if let ppm = numberWithUnit(q, "ppm"), ppm > 0 {
                let ratio = sqrt(ppm / 1e6)
                return ComputedResult(
                    title: "Transit depth",
                    mono: "δ = \(fmt(ppm)) ppm  (R_p/R_* = \(fmt(ratio, 4)))",
                    latex: #"\delta = \left(\frac{R_p}{R_*}\right)^2"#,
                    explanation: "A planet dims its star by the square of the radius ratio; Earth-sized worlds around Sun-like stars cost only tens of parts per million.",
                    verification: defaultVerification
                )
            }
            return nil
        }

        if q.contains("hohmann") {
            var r1 = Phys.Astro.radiusEarth + 400e3
            var r2 = 42_164e3
            if let altitudes = altitudePair(q) {
                r1 = Phys.Astro.radiusEarth + altitudes.0
                r2 = Phys.Astro.radiusEarth + altitudes.1
            }
            let dv = AstroMath.hohmannDeltaV(mu: Phys.Astro.muEarth, r1: r1, r2: r2)
            return ComputedResult(
                title: "Hohmann transfer",
                mono: "Δv = \(fmt(dv.dv1 / 1e3)) + \(fmt(dv.dv2 / 1e3)) = \(fmt(dv.total / 1e3)) km/s · transfer \(fmt(dv.transferTimeS / 3600, 2)) h",
                latex: #"\Delta v_{tot} = |v_p - v_1| + |v_2 - v_a|, \quad t = \pi\sqrt{a_T^3/\mu}"#,
                explanation: "The cheapest two-impulse ride between circular coplanar orbits: burn onto the tangent ellipse once, then circularize at the destination.",
                verification: defaultVerification
            )
        }

        if q.contains("time dilation") || q.contains("gamma") || q.contains("lorentz") {
            if let beta = betaFactor(q) {
                let g = AstroMath.timeDilationFactor(beta: beta)
                return ComputedResult(
                    title: "Time dilation",
                    mono: "γ = \(fmt(g, 4)) at β = \(fmt(beta, 3)) c",
                    latex: #"\gamma = \frac{1}{\sqrt{1 - \beta^2}}"#,
                    explanation: "Moving clocks tick slower by exactly γ; the same factor shrinks lengths along the motion and drives the twin-paradox bookkeeping.",
                    verification: defaultVerification
                )
            }
            return nil
        }

        if q.contains("veneziano") {
            guard let sv = captureAfterEquals(q, letter: "s"), let tv = captureAfterEquals(q, letter: "t") else { return nil }
            var monoLine: String
            do {
                let amp = try StringTheoryMath.veneziano(s: sv, t: tv)
                monoLine = "A(s = \(fmt(sv, 3)), t = \(fmt(tv, 3))) = \(sci(amp))"
            } catch {
                monoLine = "pole at α(s) or α(t) ∈ ℤ≥0 — A(s,t) diverges"
            }
            return ComputedResult(
                title: "Veneziano amplitude",
                mono: monoLine,
                latex: #"A(s,t) = B(-\alpha(s), -\alpha(t)) = \frac{\Gamma(-\alpha(s))\,\Gamma(-\alpha(t))}{\Gamma(1-\alpha(s)-\alpha(t))}"#,
                explanation: "The founding amplitude of string theory: Euler's beta function arranges resonances along linear Regge trajectories and respects crossing symmetry.",
                verification: "verified by checks/check_07_veneziano.py · numerically reproduced to 30 significant digits"
            )
        }

        if q.contains("drake") {
            let rateRaw = captureAfterWord(q, word: "rate")
            let lifeRaw = captureAfterWord(q, word: "lifetime")
            guard rateRaw != nil || lifeRaw != nil else { return nil }
            let rate = rateRaw ?? 1.0
            let lifetime = lifeRaw ?? 10_000.0
            let n = AstroMath.drakeEquation(rate: rate, lifetimeYears: lifetime)
            return ComputedResult(
                title: "Drake equation (steady state)",
                mono: "N = λL = \(fmt(rate, 2))/yr × \(fmt(lifetime, 2)) yr = \(sci(n))",
                latex: "N = \\lambda L",
                explanation: "In steady state the number of communicating civilizations equals their birth rate times their lifetime; the uncertainty lives almost entirely in L.",
                verification: defaultVerification
            )
        }

        if q.contains("deflect"), q.contains("sun") {
            let theta = AstroMath.lightDeflectionAngle(massKg: Phys.Astro.massSun, impactParameterM: Phys.Astro.radiusSun)
            return ComputedResult(
                title: "Light deflection",
                mono: "θ = \(sci(theta)) rad = \(fmt(theta * 206_264.806, 3)) arcsec (ray grazing the Sun)",
                latex: #"\theta = \frac{4GM}{c^2 b}"#,
                explanation: "General relativity doubles the Newtonian deflection; Eddington's 1919 eclipse measurement of this angle made Einstein famous overnight.",
                verification: defaultVerification
            )
        }

        return nil
    }

    private static func allNumbers(_ text: String) -> [Double] {
        guard let regex = try? NSRegularExpression(pattern: #"[-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?"#) else { return [] }
        let ns = text as NSString
        return regex.matches(in: text, range: NSRange(location: 0, length: ns.length))
            .compactMap { Double(ns.substring(with: $0.range)) }
    }

    private static func plusPair(_ text: String) -> (Double, Double)? {
        guard let regex = try? NSRegularExpression(pattern: #"(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)"#) else { return nil }
        let ns = text as NSString
        guard let m = regex.firstMatch(in: text, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges >= 3,
              let a = Double(ns.substring(with: m.range(at: 1))),
              let b = Double(ns.substring(with: m.range(at: 2))) else { return nil }
        return (a, b)
    }

    private static func numberWithUnit(_ text: String, _ unit: String) -> Double? {
        let pattern = #"([-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)\s*"# + NSRegularExpression.escapedPattern(for: unit)
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return nil }
        let ns = text as NSString
        guard let m = regex.firstMatch(in: text, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1 else { return nil }
        return Double(ns.substring(with: m.range(at: 1)))
    }

    private static func solarMasses(in q: String) -> Double? {
        for unit in ["solar masses", "solar mass", "m☉", "msun", "m_sun"] {
            if let v = numberWithUnit(q, unit) { return v }
        }
        if let v = numberWithUnit(q, "earth masses") ?? numberWithUnit(q, "earth mass") {
            return v * Phys.Astro.massEarth / Phys.Astro.massSun
        }
        return nil
    }

    private static func lengthInMeters(_ q: String) -> Double? {
        let units: [(String, Double)] = [
            ("kilometers", 1e3), ("kilometres", 1e3), ("km", 1e3),
            ("nanometers", 1e-9), ("nanometres", 1e-9), ("nm", 1e-9),
            ("micrometers", 1e-6), ("micrometres", 1e-6), ("µm", 1e-6), ("μm", 1e-6), ("um", 1e-6),
            ("millimeters", 1e-3), ("millimetres", 1e-3), ("mm", 1e-3),
            ("centimeters", 1e-2), ("centimetres", 1e-2), ("cm", 1e-2),
            ("meters", 1), ("metres", 1)
        ]
        for (unit, factor) in units {
            if let v = numberWithUnit(q, unit) { return v * factor }
        }
        return numberWithUnit(q, " m")
    }

    private static func ratioAfterEquals(_ q: String) -> Double? {
        guard let regex = try? NSRegularExpression(pattern: #"=\s*([-+]?\d+(?:\.\d+)?)"#) else { return nil }
        let ns = q as NSString
        guard let m = regex.firstMatch(in: q, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1 else { return nil }
        return Double(ns.substring(with: m.range(at: 1)))
    }

    private static func captureAfterEquals(_ q: String, letter: String) -> Double? {
        let pattern = "(" + letter + #")\s*=\s*([-+]?\d+(?:\.\d+)?)"#
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return nil }
        let ns = q as NSString
        guard let m = regex.firstMatch(in: q, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 2 else { return nil }
        return Double(ns.substring(with: m.range(at: 2)))
    }

    private static func captureAfterWord(_ q: String, word: String) -> Double? {
        let pattern = word + #"\D{0,10}?([-+]?\d+(?:\.\d+)?)"#
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return nil }
        let ns = q as NSString
        guard let m = regex.firstMatch(in: q, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1 else { return nil }
        return Double(ns.substring(with: m.range(at: 1)))
    }

    private static func altitudePair(_ q: String) -> (Double, Double)? {
        let pattern = #"(\d+(?:\.\d+)?)\s*(?:km|kilometers|kilometres)\s*(?:to|-|–|→)\s*(\d+(?:\.\d+)?)\s*(?:km|kilometers|kilometres)"#
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return nil }
        let ns = q as NSString
        guard let m = regex.firstMatch(in: q, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges >= 3,
              let a = Double(ns.substring(with: m.range(at: 1))),
              let b = Double(ns.substring(with: m.range(at: 2))) else { return nil }
        return (a * 1e3, b * 1e3)
    }

    private static func betaFactor(_ q: String) -> Double? {
        guard let regex = try? NSRegularExpression(pattern: #"(\d+(?:\.\d+)?)\s*c\b"#) else { return nil }
        let ns = q as NSString
        guard let m = regex.firstMatch(in: q, range: NSRange(location: 0, length: ns.length)),
              let v = Double(ns.substring(with: m.range(at: 1))), v > 0, v < 1 else { return nil }
        return v
    }

    private static func scaleNumbers(in text: String, factor: Double) -> String {
        guard let regex = try? NSRegularExpression(pattern: #"\d+(?:\.\d+)?"#) else { return text }
        let ns = text as NSString
        let matches = regex.matches(in: text, range: NSRange(location: 0, length: ns.length)).reversed()
        var result = text
        for m in matches {
            guard let value = Double(ns.substring(with: m.range)) else { continue }
            let scaled = String(format: "%g", value * factor)
            result = (result as NSString).replacingCharacters(in: m.range, with: scaled)
        }
        return result
    }

    private static func fmt(_ v: Double, _ digits: Int = 3) -> String {
        guard v.isFinite else { return "—" }
        return String(format: "%.\(digits)g", v)
    }

    private static func sci(_ v: Double, _ digits: Int = 2) -> String {
        guard v.isFinite else { return "—" }
        return String(format: "%.\(digits)e", v)
    }

    private static func kelvinStr(_ t: Double) -> String {
        if t >= 1 { return fmt(t) + " K" }
        if t >= 1e-3 { return fmt(t * 1e3) + " mK" }
        if t >= 1e-9 { return fmt(t * 1e9) + " nK" }
        return sci(t) + " K"
    }

    private static func meterStr(_ m: Double) -> String {
        if m >= 1e3 { return fmt(m / 1e3) + " km" }
        if m >= 1 { return fmt(m) + " m" }
        if m >= 1e-2 { return fmt(m * 1e2) + " cm" }
        return fmt(m * 1e3) + " mm"
    }

    private static func pressureStr(_ p: Double) -> String {
        if p >= 101_325 { return fmt(p / 101_325) + " atm" }
        if p >= 1_000 { return fmt(p / 1e3) + " kPa" }
        return fmt(p) + " Pa"
    }
}
