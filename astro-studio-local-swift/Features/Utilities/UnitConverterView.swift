import SwiftUI

typealias UDef = (name: String, dim: Dimension)

private func dim(_ symbol: String, _ coefficient: Double, _ constant: Double = 0) -> Dimension {
    Dimension(symbol: symbol, converter: UnitConverterLinear(coefficient: coefficient, constant: constant))
}

enum ConvCategory: String, CaseIterable, Identifiable {
    case length, mass, time, energy, temperature, pressure, angle, speed, data
    var id: String { rawValue }

    var label: String {
        switch self {
        case .length: "Length"
        case .mass: "Mass"
        case .time: "Time"
        case .energy: "Energy"
        case .temperature: "Temperature"
        case .pressure: "Pressure"
        case .angle: "Angle"
        case .speed: "Speed"
        case .data: "Data"
        }
    }

    var units: [UDef] {
        switch self {
        case .length:
            [("m", dim("m", 1)), ("km", dim("km", 1e3)), ("ft", dim("ft", 0.3048)), ("mi", dim("mi", 1609.344)),
             ("AU", dim("AU", 1.495978707e11)), ("ly", dim("ly", 9.4607304725808e15)), ("pc", dim("pc", 3.0856775814913673e16))]
        case .mass:
            [("kg", dim("kg", 1)), ("g", dim("g", 1e-3)), ("t", dim("t", 1e3)),
             ("M☉", dim("M☉", 1.98847e30)), ("M⊕", dim("M⊕", 5.9722e24)),
             ("m_p", dim("m_p", 1.67262192595e-27)), ("u", dim("u", 1.66053906892e-27))]
        case .time:
            [("s", dim("s", 1)), ("min", dim("min", 60)), ("h", dim("h", 3600)),
             ("d", dim("d", 86_400)), ("yr", dim("yr", 31_557_600)), ("kyr", dim("kyr", 3.15576e10)),
             ("Myr", dim("Myr", 3.15576e13)), ("Gyr", dim("Gyr", 3.15576e16))]
        case .energy:
            [("J", dim("J", 1)), ("kJ", dim("kJ", 1e3)), ("cal", dim("cal", 4.184)),
             ("kWh", dim("kWh", 3.6e6)), ("erg", dim("erg", 1e-7)),
             ("eV", dim("eV", 1.602176634e-19)), ("keV", dim("keV", 1.602176634e-16)),
             ("MeV", dim("MeV", 1.602176634e-13)), ("GeV", dim("GeV", 1.602176634e-10)),
             ("TeV", dim("TeV", 1.602176634e-7))]
        case .temperature:
            [("K", dim("K", 1)), ("°C", dim("°C", 1, 273.15)), ("°F", dim("°F", 5.0 / 9.0, 255.3722222222222))]
        case .pressure:
            [("Pa", dim("Pa", 1)), ("kPa", dim("kPa", 1e3)), ("bar", dim("bar", 1e5)),
             ("atm", dim("atm", 101_325)), ("mmHg", dim("mmHg", 133.322387415))]
        case .angle:
            [("rad", dim("rad", 1)), ("deg", dim("deg", 0.017453292519943295)), ("′", dim("′", 2.908882086657216e-4)),
             ("″", dim("″", 4.84813681109536e-6)), ("turn", dim("turn", 6.283185307179586))]
        case .speed:
            [("m/s", dim("m/s", 1)), ("km/h", dim("km/h", 0.2777777777777778)),
             ("km/s", dim("km/s", 1_000)), ("c", dim("c", 299_792_458)), ("mach", dim("mach", 340.29))]
        case .data:
            [("B", dim("B", 1)), ("kB", dim("kB", 1e3)), ("MB", dim("MB", 1e6)),
             ("GB", dim("GB", 1e9)), ("TB", dim("TB", 1e12))]
        }
    }
}

#if canImport(UIKit)
extension View {
    func numericKeyboard() -> some View { keyboardType(.decimalPad) }
}
#else
extension View {
    func numericKeyboard() -> some View { self }
}
#endif

struct UnitConverterView: View {
    @State private var category: ConvCategory = .length
    @State private var inputText = "1"
    @State private var fromIndex = 0
    @State private var toIndex = 1

    private var parsedValue: Double? {
        let cleaned = inputText.replacingOccurrences(of: ",", with: ".")
        guard let v = Double(cleaned), v.isFinite else { return nil }
        return v
    }

    private func convert(_ v: Double, _ from: Dimension, _ to: Dimension) -> Double? {
        let out = Measurement(value: v, unit: from).converted(to: to).value
        return out.isFinite ? out : nil
    }

    private func fmt(_ v: Double) -> String {
        let a = abs(v)
        if a >= 1e6 || (a < 1e-3 && a != 0) { return sci(v, 6) }
        return numf(v, 8)
    }

    var body: some View {
        ZStack {
            DeepSpaceBackground()
            ScrollView {
                VStack(alignment: .leading, spacing: LabSpacing.l) {
                    SectionHeader(title: "Unit Converter", eyebrow: "Instrument")
                    chips
                    inputCard
                    tableCard
                }
                .padding(.horizontal, LabSpacing.m)
                .padding(.vertical, LabSpacing.l)
            }
        }
        .navigationTitle("Unit Converter")
        .onChange(of: category) { _ in
            fromIndex = 0
            toIndex = min(1, category.units.count - 1)
        }
    }

    private var chips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: LabSpacing.xs) {
                ForEach(ConvCategory.allCases) { cat in
                    Button {
                        Haptics.tap()
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.8)) { category = cat }
                    } label: {
                        Text(cat.label)
                            .font(LabFont.mono(11.5, weight: .semibold))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 7)
                            .background(Capsule().fill(category == cat ? LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.18) : Color.primary.opacity(0.05)))
                            .overlay(Capsule().strokeBorder(category == cat ? LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.5) : Color.primary.opacity(0.1), lineWidth: 1))
                            .foregroundStyle(category == cat ? LabPalette.accent(ThemeStore.shared.effectiveDark) : Color.primary.opacity(0.7))
                    }
                    .buttonStyle(.borderless)
                }
            }
        }
    }

    private var units: [UDef] { category.units }

    private var resultText: String {
        let from = units[fromIndex].dim
        let to = units[toIndex].dim
        guard let v = parsedValue, let out = convert(v, from, to) else { return "—" }
        return fmt(out)
    }

    private var inputCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s + 2) {
                TextField("Value", text: $inputText)
                    .font(LabFont.mono(26, weight: .bold))
                    .monospacedDigit()
                    .numericKeyboard()
                    .textFieldStyle(.plain)
                HStack(spacing: LabSpacing.s) {
                    unitPicker(selection: $fromIndex)
                    Button {
                        Haptics.tap()
                        withAnimation(.spring(response: 0.3, dampingFraction: 0.75)) {
                            let f = fromIndex
                            fromIndex = toIndex
                            toIndex = f
                        }
                    } label: {
                        Image(systemName: "arrow.left.arrow.right")
                            .font(.system(size: 13, weight: .bold))
                            .frame(width: 34, height: 34)
                            .background(Circle().fill(Color.primary.opacity(0.06)))
                            .overlay(Circle().strokeBorder(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.35), lineWidth: 1))
                            .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                    }
                    .buttonStyle(.borderless)
                    unitPicker(selection: $toIndex)
                }
                Divider().overlay(Color.primary.opacity(0.08))
                VStack(alignment: .leading, spacing: 2) {
                    Text(resultText)
                        .font(LabFont.mono(32, weight: .bold))
                        .monospacedDigit()
                        .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                        .lineLimit(1)
                        .minimumScaleFactor(0.5)
                    if let v = parsedValue {
                        Text("\(numf(v, 8)) \(units[fromIndex].name) = \(resultText) \(units[toIndex].name)")
                            .font(LabFont.mono(11))
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                            .minimumScaleFactor(0.6)
                    } else {
                        Text("Enter a numeric value")
                            .font(LabFont.mono(11))
                            .foregroundStyle(.tertiary)
                    }
                }
            }
        }
    }

    private func unitPicker(selection: Binding<Int>) -> some View {
        Picker("Unit", selection: selection) {
            ForEach(units.indices, id: \.self) { i in
                Text(units[i].name).tag(i)
            }
        }
        .pickerStyle(.menu)
        .labelsHidden()
    }

    private var tableCard: some View {
        GlassCard(cornerRadius: 16) {
            VStack(alignment: .leading, spacing: 0) {
                Text("ALL UNITS · \(category.label.uppercased())")
                    .font(LabFont.mono(10.5, weight: .semibold))
                    .tracking(1)
                    .foregroundStyle(.secondary)
                    .padding(.bottom, 6)
                ForEach(units.indices, id: \.self) { i in
                    if i != fromIndex {
                        ReadoutRow(
                            name: units[i].name,
                            value: rowValue(i),
                            detail: nil
                        )
                    }
                }
            }
        }
    }

    private func rowValue(_ i: Int) -> String {
        guard let v = parsedValue,
              let out = convert(v, units[fromIndex].dim, units[i].dim) else { return "—" }
        return "\(fmt(out)) \(units[i].name)"
    }
}
