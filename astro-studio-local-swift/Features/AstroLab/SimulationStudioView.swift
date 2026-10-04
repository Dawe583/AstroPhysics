import SwiftUI
#if canImport(AppKit)
import AppKit
#endif

struct SimulationStudioView: View {
    @State private var selection = StudioPresets.presets[0].id
    @State private var raw: [String: Double] = [:]

    private var preset: StudioPreset { StudioPresets.presets.first { $0.id == selection } ?? StudioPresets.presets[0] }

    private var mappedParams: [String: Double] {
        Dictionary(uniqueKeysWithValues: preset.params.map { ($0.key, $0.map(raw[$0.key] ?? $0.value)) })
    }

    private var rows: [VerifyRow] { preset.verify(mappedParams) }
    private var allOK: Bool { rows.allSatisfy(\.ok) }

    private var jsonString: String {
        let params = mappedParams.mapValues { v -> Double in
            v.isFinite ? Double(String(format: "%.10g", v)) ?? 0 : 0
        }
        let payload = "{\"scene\": \"\(selection)\", \"params\": " + jsonDict(params) + "}"
        return payload
    }

    private func jsonDict(_ dict: [String: Double]) -> String {
        let parts = dict.keys.sorted().map { k -> String in
            "\"\(k)\": \(numf(dict[k] ?? 0, 8))"
        }
        return "{\(parts.joined(separator: ", "))}"
    }

    private var effectiveParams: [String: Double] {
        var merged = Dictionary(uniqueKeysWithValues: preset.params.map { ($0.key, $0.value) })
        for (k, v) in raw { merged[k] = v }
        return merged
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.m) {
                SectionHeader(title: "Simulation Studio", eyebrow: "Twelve presets, live verification")
                GlassCard {
                    Picker("Preset", selection: $selection) {
                        ForEach(StudioPresets.presets) { p in
                            Text(p.title).tag(p.id)
                        }
                    }
                }
                SceneHero(sceneID: selection, params: effectiveParams, height: 270)
                GlassCard {
                    VStack(alignment: .leading, spacing: LabSpacing.s) {
                        Text(preset.title).font(LabFont.ui(17, weight: .semibold))
                        Text(preset.blurb).font(LabFont.prose(13)).lineSpacing(2)
                        AstroCharts.ControlsPanel {
                            ForEach(preset.params.indices, id: \.self) { i in
                                paramControl(preset.params[i])
                            }
                        }
                    }
                }
                GlassCard {
                    VStack(alignment: .leading, spacing: LabSpacing.xs) {
                        Text("LIVE VERIFICATION — PURE MATH, RECOMPUTED ON EVERY MOVE")
                            .font(LabFont.mono(10.5, weight: .semibold))
                            .tracking(0.8)
                            .foregroundStyle(.secondary)
                        ForEach(rows.indices, id: \.self) { i in
                            verifyRow(rows[i])
                        }
                        HStack {
                            VerdictChip(verdict: allOK
                                ? .ok("All identities hold for \(preset.title.lowercased()) at these parameters")
                                : .hot("At least one identity fails at these parameters — read which, above"))
                            Spacer()
                            exportButton
                        }
                    }
                }
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.vertical, LabSpacing.s + 4)
        }
        .background(DeepSpaceBackground().allowsHitTesting(false))
        .navigationTitle("Simulation Studio")
        .onAppear { loadSelection() }
        .onChange(of: selection) { _, _ in loadSelection() }
    }

    @ViewBuilder
    private func paramControl(_ def: StudioParam) -> some View {
        let rawValue = Binding(
            get: { raw[def.key] ?? def.value },
            set: { raw[def.key] = $0 }
        )
        if let choices = def.choices {
            VStack(spacing: 4) {
                HStack {
                    Text(def.label).font(.callout).foregroundStyle(.secondary)
                    Spacer()
                    Text(def.display(rawValue.wrappedValue)).font(LabFont.mono(13, weight: .semibold))
                }
                Picker(def.label, selection: rawValue) {
                    ForEach(choices.indices, id: \.self) { i in
                        Text(choices[i]).tag(Double(i))
                    }
                }
                .pickerStyle(.segmented)
            }
        } else {
            ParamSliderRow(label: def.label, value: rawValue, range: def.min...def.max, step: def.step, format: { def.display($0) })
        }
    }

    private func verifyRow(_ row: VerifyRow) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(alignment: .top) {
                Text(row.name).font(LabFont.ui(13, weight: .semibold))
                Spacer()
                Text(row.ok ? "PASS" : "FAIL")
                    .font(LabFont.mono(9.5, weight: .bold))
                    .tracking(1)
                    .padding(.horizontal, 7)
                    .padding(.vertical, 3)
                    .background(RoundedRectangle(cornerRadius: 5).fill((row.ok ? LabPalette.ok(ThemeStore.shared.effectiveDark) : LabPalette.hot(ThemeStore.shared.effectiveDark)).opacity(0.16)))
                    .foregroundStyle(row.ok ? LabPalette.ok(ThemeStore.shared.effectiveDark) : LabPalette.hot(ThemeStore.shared.effectiveDark))
            }
            HStack(alignment: .top, spacing: 10) {
                Text("expect: \(row.expect)").font(LabFont.mono(11)).foregroundStyle(.secondary)
                Spacer()
            }
            Text(row.actual).font(LabFont.mono(12, weight: .medium))
            if let detail = row.detail {
                Text(detail).font(.caption2).foregroundStyle(.tertiary)
            }
        }
        .padding(.vertical, 4)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Color.primary.opacity(0.06)).frame(height: 1)
        }
    }

    @ViewBuilder
    private var exportButton: some View {
        #if os(iOS)
        ShareLink(item: jsonString) {
            Label("Export JSON", systemImage: "square.and.arrow.up")
                .font(LabFont.mono(12, weight: .semibold))
        }
        #else
        Button {
            #if canImport(AppKit)
            NSPasteboard.general.clearContents()
            NSPasteboard.general.setString(jsonString, forType: .string)
            #endif
        } label: {
            Label("Copy JSON", systemImage: "doc.on.doc")
                .font(LabFont.mono(12, weight: .semibold))
        }
        #endif
    }

    private func loadSelection() {
        raw = Dictionary(uniqueKeysWithValues: preset.params.map { ($0.key, $0.value) })
    }
}

private struct ParamSliderRow: View {
    let label: String
    @Binding var value: Double
    let range: ClosedRange<Double>
    let step: Double
    let format: (Double) -> String

    var body: some View {
        VStack(spacing: 4) {
            HStack {
                Text(label).font(.callout).foregroundStyle(.secondary)
                Spacer()
                Text(format(value)).font(LabFont.mono(13, weight: .semibold)).monospacedDigit()
            }
            Slider(value: steppedBinding, in: range)
        }
    }

    private var steppedBinding: Binding<Double> {
        Binding(
            get: { value },
            set: { value = min(range.upperBound, max(range.lowerBound, ($0 / step).rounded() * step)) }
        )
    }
}
