import SwiftUI

struct SettingsView: View {
    @State private var theme = ThemeStore.shared
    @State private var settings = AssistantSettings.shared
    @State private var apiKey = KeychainStore.apiKey()

    var body: some View {
        NavigationStack {
            ZStack {
                DeepSpaceBackground()
                Form {
                    Section("Appearance") {
                        Picker("Theme", selection: $theme.mode) {
                            ForEach(AppearanceMode.allCases) { mode in
                                Label(mode.label, systemImage: mode.icon).tag(mode)
                            }
                        }
                        .pickerStyle(.inline)
                        .labelsHidden()
                    }

                    Section {
                        Toggle("Use remote AI endpoint", isOn: Binding(
                            get: { settings.useRemote },
                            set: { settings.useRemote = $0; settings.save() }
                        ))
                        if settings.useRemote {
                            TextField("https://api.openai.com/v1/chat/completions", text: Binding(
                                get: { settings.baseURL },
                                set: { settings.baseURL = $0; settings.save() }
                            ))
                            #if canImport(UIKit)
                            .keyboardType(.URL)
                            .autocorrectionDisabled()
                            .textInputAutocapitalization(.never)
                            #else
                            .autocorrectionDisabled()
                            #endif
                            TextField("model (e.g. gpt-4o-mini)", text: Binding(
                                get: { settings.model },
                                set: { settings.model = $0; settings.save() }
                            ))
                            .autocorrectionDisabled()
                            #if canImport(UIKit)
                            .textInputAutocapitalization(.never)
                            #endif
                            SecureField("API key (stored in Keychain)", text: Binding(
                                get: { apiKey },
                                set: { apiKey = $0; KeychainStore.setAPIKey($0) }
                            ))
                            #if canImport(UIKit)
                            .autocorrectionDisabled()
                            .textInputAutocapitalization(.never)
                            #else
                            .autocorrectionDisabled()
                            #endif
                        } else {
                            Text("The built-in knowledge base answers offline from the verified derivation corpus.")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                    } header: {
                        Text("AI Assistant")
                    } footer: {
                        Text("Bring your own key. It is stored in the system Keychain and sent only to your endpoint.")
                    }

                    Section("About") {
                        LabeledContent("App", value: "String Lab 4.0")
                        LabeledContent("Verified checks", value: "264 / 264")
                        LabeledContent("Engine", value: "sympy · mpmath · Swift")
                        LabeledContent("Fonts", value: "Geist + Geist Mono (OFL)")
                        Link("Project source", destination: URL(string: "https://github.com/anomalyco/opencode/issues")!)
                            .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                    }
                }
                .scrollContentBackground(.hidden)
            }
            .navigationTitle("Settings")
            .onChange(of: theme.mode) { _, _ in
                #if canImport(UIKit)
                NotificationCenter.default.post(name: Notification.Name("appearanceChanged"), object: nil)
                #endif
            }
        }
    }
}
