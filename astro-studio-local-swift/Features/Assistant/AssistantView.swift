import SwiftUI
#if canImport(AppKit)
import AppKit
#endif
#if canImport(UIKit)
import UIKit
#endif

struct AssistantView: View {
    @State private var engine = AssistantEngine()
    @State private var input = ""
    @State private var settings = AssistantSettings.shared
    @State private var showSettings = false
    @State private var showChainInfo = false
    @State private var pendingSend: Task<Void, Never>?
    @FocusState private var focused: Bool
    @Environment(\.colorScheme) private var scheme

    private let quickActions = [
        "Hawking temp of Sun",
        "Chirp 36+29 M☉",
        "Casimir at 100 nm",
        "Why D = 26?",
        "Age of universe",
        "Hohmann LEO→GEO"
    ]

    private let starters = [
        "Why D = 26?",
        "Hawking temperature of the Sun",
        "How fast can we travel to Proxima?",
        "Explain the Casimir force",
        "Is time travel possible?"
    ]

    var body: some View {
        NavigationStack {
            ZStack {
                DeepSpaceBackground()
                VStack(spacing: 0) {
                    modeChip
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, LabSpacing.m)
                        .padding(.top, LabSpacing.xs)
                    chatScroll
                    quickActionRow
                    composer
                }
            }
            .navigationTitle("Assistant")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    HStack(spacing: 14) {
                        Button {
                            showSettings = true
                        } label: {
                            Image(systemName: "gearshape")
                        }
                        Menu {
                            Button("Clear conversation") { engine.clearHistory() }
                        } label: {
                            Image(systemName: "ellipsis.circle")
                        }
                    }
                }
            }
            .sheet(isPresented: $showSettings) {
                AssistantSettingsSheet(settings: $settings)
            }
            .sheet(isPresented: $showChainInfo) {
                ChainInfoSheet(mode: currentMode)
            }
            .onReceive(NotificationCenter.default.publisher(for: .clearAssistant)) { _ in
                pendingSend?.cancel()
                engine.clearHistory()
                input = ""
            }
        }
    }

    private var currentMode: AssistantMode {
        AssistantEngine.resolveMode(settings: settings)
    }

    private var modeLabel: String {
        switch currentMode {
        case .appleIntelligence: "Apple Intelligence · tools: 3"
        case .remote: "Custom endpoint"
        case .local: "Local knowledge base"
        }
    }

    private var modeDotColor: Color {
        switch currentMode {
        case .appleIntelligence: LabPalette.ok(scheme == .dark)
        case .remote: LabPalette.accent(scheme == .dark)
        case .local: Color.gray
        }
    }

    private var chainDescription: String {
        "Answer chain: ① Apple Intelligence on-device (needs OS 26 with Apple Intelligence enabled) → ② your own OpenAI-compatible endpoint → ③ offline knowledge base plus built-in physics calculators. Each tier takes over automatically when the previous one is unavailable."
    }

    private var modeChip: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(modeDotColor)
                .frame(width: 7, height: 7)
            Text(modeLabel)
                .font(LabFont.mono(10.5))
                .foregroundStyle(.secondary)
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(Capsule().fill(.ultraThinMaterial))
        .help(chainDescription)
        .onTapGesture { showChainInfo = true }
    }

    private var chatScroll: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: LabSpacing.s) {
                if engine.messages.isEmpty {
                    emptyChat
                }
                ForEach(engine.messages) { msg in
                    messageBlock(msg)
                }
                if engine.isStreaming {
                    HStack(spacing: 6) {
                        ProgressView().controlSize(.small)
                        Text("thinking…").font(.caption).foregroundStyle(.tertiary)
                    }
                }
            }
            .padding(LabSpacing.m)
        }
        .defaultScrollAnchor(engine.messages.isEmpty ? .top : .bottom)
    }

    private func messageBlock(_ msg: ChatMessage) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            MessageBubble(message: msg)
            if msg.role == .assistant, isComputedLive(msg.text) {
                computedLiveBadge
            }
            if msg.role == .assistant, !engine.isStreaming {
                let ups = engine.followUps(for: msg.id)
                if !ups.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(ups, id: \.self) { up in
                                Button {
                                    send(up)
                                } label: {
                                    Text(up)
                                        .font(LabFont.ui(12))
                                        .foregroundStyle(.primary)
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 6)
                                        .glassSurface(in: Capsule())
                                }
                                .buttonStyle(.borderless)
                            }
                        }
                    }
                }
            }
        }
    }

    private var computedLiveBadge: some View {
        HStack(spacing: 4) {
            Image(systemName: "checkmark.seal.fill")
            Text("computed live ✓")
        }
        .font(LabFont.mono(9.5))
        .foregroundStyle(LabPalette.ok(ThemeStore.shared.effectiveDark).opacity(0.9))
        .padding(.horizontal, 8)
        .padding(.vertical, 3)
        .background(Capsule().fill(LabPalette.ok(ThemeStore.shared.effectiveDark).opacity(0.12)))
    }

    private func isComputedLive(_ text: String) -> Bool {
        text.contains("provenance") || text.contains("checks/check")
    }

    private var emptyChat: some View {
        VStack(alignment: .leading, spacing: LabSpacing.m) {
            VStack(alignment: .leading, spacing: 6) {
                Text("Ask the lab.")
                    .font(LabFont.display(26))
                Text("Grounded in 264 verified checks. Computes Hawking temperatures, chirp masses, Casimir pressures and more — fully offline. Connect Apple Intelligence or your own endpoint for open-ended research chat.")
                    .font(LabFont.prose(14))
                    .foregroundStyle(.secondary)
            }
            ForEach(starters, id: \.self) { s in
                Button {
                    send(s)
                } label: {
                    HStack {
                        Text(s).font(.callout)
                        Spacer()
                        Image(systemName: "arrow.up.circle")
                    }
                    .padding(LabSpacing.s + 2)
                    .glassSurface(in: RoundedRectangle(cornerRadius: 12))
                }
                .buttonStyle(.borderless)
            }
        }
        .padding(.vertical, LabSpacing.l)
    }

    private var quickActionRow: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(quickActions, id: \.self) { action in
                    Button {
                        send(action)
                    } label: {
                        Text(action)
                            .font(LabFont.mono(11))
                            .foregroundStyle(.secondary)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 7)
                            .glassSurface(in: Capsule())
                    }
                    .buttonStyle(.borderless)
                }
            }
            .padding(.horizontal, LabSpacing.m)
        }
        .padding(.bottom, LabSpacing.xs)
    }

    private var composer: some View {
        HStack(spacing: 10) {
            TextField("Ask about physics…", text: $input, axis: .vertical)
                .lineLimit(1...4)
                .focused($focused)
                .onSubmit { send() }
                .padding(.horizontal, 14)
                .padding(.vertical, 9)
                .background(Capsule().fill(.ultraThinMaterial))
            if engine.isStreaming {
                Button {
                    pendingSend?.cancel()
                } label: {
                    Image(systemName: "stop.circle.fill")
                        .font(.system(size: 24))
                        .foregroundStyle(LabPalette.hot(scheme == .dark))
                        .padding(4)
                }
                .buttonStyle(.borderless)
            } else {
                Button {
                    send()
                } label: {
                    Image(systemName: "paperplane.fill")
                        .font(.system(size: 15))
                        .foregroundStyle(.white)
                        .padding(11)
                        .background(Circle().fill(input.trimmingCharacters(in: .whitespaces).isEmpty ? Color.gray.opacity(0.5) : LabPalette.accent(ThemeStore.shared.effectiveDark)))
                }
                .disabled(input.trimmingCharacters(in: .whitespaces).isEmpty)
                .buttonStyle(.borderless)
            }
        }
        .padding(.horizontal, LabSpacing.m)
        .padding(.vertical, LabSpacing.s)
        .glassSurface(in: RoundedRectangle(cornerRadius: 24))
        .padding(.horizontal, LabSpacing.m)
        .padding(.bottom, LabSpacing.s)
    }

    private func send(_ text: String? = nil) {
        let q = (text ?? input).trimmingCharacters(in: .whitespacesAndNewlines)
        guard !q.isEmpty else { return }
        if text == nil { input = "" }
        focused = false
        pendingSend?.cancel()
        pendingSend = Task { await engine.send(q, settings: settings) }
    }
}

struct MessageBubble: View {
    let message: ChatMessage
    @Environment(\.colorScheme) private var scheme

    private var maxWidth: CGFloat {
        #if os(macOS)
        (NSScreen.main?.frame.width ?? 1200) * 0.85
        #else
        UIScreen.main.bounds.width * 0.85
        #endif
    }

    var body: some View {
        HStack {
            if message.role == .user { Spacer(minLength: 40) }
            VStack(alignment: message.role == .user ? .trailing : .leading, spacing: 4) {
                bubbleCore
                    .frame(maxWidth: maxWidth, alignment: message.role == .user ? .trailing : .leading)
                if message.role == .assistant {
                    CopyButton(text: message.text)
                }
            }
            if message.role == .assistant { Spacer(minLength: 40) }
        }
    }

    @ViewBuilder
    private var bubbleCore: some View {
        if message.role == .user {
            Text(cleaned(message.text))
                .font(.callout)
                .textSelection(.enabled)
                .padding(LabSpacing.s + 2)
                .background(
                    AnyShapeStyle(LabPalette.accent(scheme == .dark).opacity(0.22)),
                    in: RoundedRectangle(cornerRadius: 16)
                )
        } else {
            RichBubbleText(raw: cleaned(message.text))
                .padding(LabSpacing.s + 2)
                .background(AnyShapeStyle(.ultraThinMaterial), in: RoundedRectangle(cornerRadius: 16))
        }
    }

    private func cleaned(_ raw: String) -> String {
        raw.components(separatedBy: "\n").map { line in
            line.hasPrefix("- ") ? "• " + line.dropFirst(2) : line
        }.joined(separator: "\n")
    }
}

struct RichBubbleText: View {
    let raw: String

    private struct Segment {
        let isTex: Bool
        let text: String
    }

    private var segments: [Segment] {
        let parts = raw.components(separatedBy: "$$")
        var out: [Segment] = []
        for (index, part) in parts.enumerated() {
            let isTex = index % 2 == 1
            if !isTex && part.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { continue }
            out.append(Segment(isTex: isTex, text: part))
        }
        return out
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            ForEach(Array(segments.enumerated()), id: \.offset) { item in
                let seg = item.element
                if seg.isTex {
                    LaTeXView(
                        tex: seg.text.trimmingCharacters(in: .whitespacesAndNewlines),
                        displayMode: true,
                        fontSize: 14
                    )
                    .frame(maxWidth: .infinity)
                } else {
                    Text(render(seg.text))
                        .font(.callout)
                        .textSelection(.enabled)
                }
            }
        }
    }

    private func render(_ text: String) -> AttributedString {
        (try? AttributedString(
            markdown: text,
            options: AttributedString.MarkdownParsingOptions(interpretedSyntax: .inlineOnlyPreservingWhitespace)
        )) ?? AttributedString(text)
    }
}

struct CopyButton: View {
    let text: String
    @State private var copied = false

    var body: some View {
        Button {
            copy()
            copied = true
            Task {
                try? await Task.sleep(nanoseconds: 1_400_000_000)
                copied = false
            }
        } label: {
            Label(copied ? "Copied" : "Copy", systemImage: copied ? "checkmark" : "doc.on.doc")
                .font(.caption2)
                .foregroundStyle(.secondary)
        }
        .buttonStyle(.borderless)
    }

    private func copy() {
        #if canImport(AppKit) && !targetEnvironment(macCatalyst) && os(macOS)
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(text, forType: .string)
        #elseif canImport(UIKit)
        UIPasteboard.general.string = text
        #endif
    }
}

struct ChainInfoSheet: View {
    let mode: AssistantMode
    @Environment(\.dismiss) private var dismiss

    private let tiers: [(String, String)] = [
        ("Apple Intelligence · on-device", "System language model via FoundationModels. Needs macOS/iOS 26 with Apple Intelligence enabled."),
        ("Custom endpoint", "Your OpenAI-compatible server with a bring-your-own key stored in the system Keychain."),
        ("Local knowledge base", "Offline retrieval over ~150 verified documents plus regex-triggered physics calculators.")
    ]

    private var activeIndex: Int {
        switch mode {
        case .appleIntelligence: 0
        case .remote: 1
        case .local: 2
        }
    }

    var body: some View {
        NavigationStack {
            ZStack {
                DeepSpaceBackground()
                VStack(alignment: .leading, spacing: LabSpacing.m) {
                    ForEach(Array(tiers.enumerated()), id: \.offset) { pair in
                        let index = pair.offset
                        let tier = pair.element
                        HStack(alignment: .top, spacing: 10) {
                            Text("\(index + 1)")
                                .font(LabFont.mono(12, weight: .semibold))
                                .frame(width: 24, height: 24)
                                .background(Circle().fill(index == activeIndex ? LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.35) : Color.gray.opacity(0.18)))
                            VStack(alignment: .leading, spacing: 2) {
                                Text(tier.0)
                                    .font(LabFont.ui(14, weight: .semibold))
                                Text(tier.1)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        .padding(LabSpacing.s)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .glassSurface(in: RoundedRectangle(cornerRadius: 14))
                    }
                    Text("Each tier takes over automatically when the previous one is unavailable, so the assistant always answers.")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Spacer()
                }
                .padding(LabSpacing.m)
            }
            .navigationTitle("How answering works")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium])
    }
}

struct AssistantSettingsSheet: View {
    @Binding var settings: AssistantSettings
    @State private var apiKey = KeychainStore.apiKey()
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ZStack {
                DeepSpaceBackground()
                Form {
                    Section {
                        Toggle("Apple Intelligence (on-device)", isOn: bind(\.useAppleIntelligence))
                        Toggle("Custom AI endpoint", isOn: bind(\.useRemote))
                    } header: {
                        Text("Engine chain")
                    } footer: {
                        Text("Answers prefer Apple Intelligence, then your endpoint, then the offline knowledge base with built-in physics calculators.")
                    }
                    if settings.useRemote {
                        Section {
                            TextField("https://api.openai.com/v1/chat/completions", text: bind(\.baseURL))
                                #if canImport(UIKit)
                                .keyboardType(.URL)
                                .autocorrectionDisabled()
                                .textInputAutocapitalization(.never)
                                #else
                                .autocorrectionDisabled()
                                #endif
                            TextField("model (e.g. gpt-4o-mini)", text: bind(\.model))
                                .autocorrectionDisabled()
                                #if canImport(UIKit)
                                .textInputAutocapitalization(.never)
                                #endif
                            SecureField("API key (stored in Keychain)", text: $apiKey)
                                #if canImport(UIKit)
                                .autocorrectionDisabled()
                                .textInputAutocapitalization(.never)
                                #else
                                .autocorrectionDisabled()
                                #endif
                        } header: {
                            Text("Endpoint")
                        } footer: {
                            Text("Bring your own key. It is stored in the system Keychain and sent only to your endpoint.")
                        }
                        .onChange(of: apiKey) { _, newValue in
                            KeychainStore.setAPIKey(newValue)
                        }
                    }
                }
                .scrollContentBackground(.hidden)
            }
            .navigationTitle("Assistant settings")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }

    private func bind<T>(_ keyPath: WritableKeyPath<AssistantSettings, T>) -> Binding<T> {
        Binding(
            get: { settings[keyPath: keyPath] },
            set: { settings[keyPath: keyPath] = $0; settings.save() }
        )
    }
}
