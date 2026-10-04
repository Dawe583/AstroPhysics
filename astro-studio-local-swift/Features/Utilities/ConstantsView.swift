import SwiftUI
#if canImport(AppKit)
import AppKit
#endif
#if canImport(UIKit)
import UIKit
#endif

struct PhysConstant: Identifiable, Hashable {
    let id: String
    let name: String
    let symbol: String
    let value: Double
    let unit: String
    let uncertainty: Double?
    let category: String
    let exact: Bool
}

struct ConstantsDBView: View {
    @Environment(\.colorScheme) private var scheme
    @State private var query = ""
    @State private var favorites = FavoritesStore.shared
    @State private var copiedSymbol: String?

    private static let categories = ["Universal", "Physico-chemical", "Atomic & nuclear", "Electromagnetic", "Astronomical"]

    private typealias Row = (String, String, String, Double, String, Double?, String, Bool)

    private static let raw: [Row] = [
        ("c", "Speed of light in vacuum", "c", 299_792_458, "m/s", nil, "Universal", true),
        ("G", "Gravitational constant", "G", 6.67430e-11, "m³/(kg·s²)", 1.5e-15, "Universal", false),
        ("h", "Planck constant", "h", 6.62607015e-34, "J·s", nil, "Universal", true),
        ("hbar", "Reduced Planck constant", "ħ", 1.054571817e-34, "J·s", nil, "Universal", true),
        ("evj", "Electron volt–joule relation", "eV–J", 1.602176634e-19, "J", nil, "Universal", true),
        ("sb", "Stefan–Boltzmann constant", "σ_SB", 5.670374419e-8, "W/(m²·K⁴)", nil, "Universal", true),
        ("lp", "Planck length", "ℓ_P", 1.616255e-35, "m", 1.8e-40, "Universal", false),
        ("tp", "Planck time", "t_P", 5.391247e-44, "s", 6.0e-49, "Universal", false),
        ("mpl", "Planck mass", "m_P", 2.176434e-8, "kg", 2.4e-13, "Universal", false),
        ("Tpl", "Planck temperature", "T_P", 1.416784e32, "K", 1.6e27, "Universal", false),
        ("NA", "Avogadro constant", "N_A", 6.02214076e23, "mol⁻¹", nil, "Physico-chemical", true),
        ("kB", "Boltzmann constant", "k_B", 1.380649e-23, "J/K", nil, "Physico-chemical", true),
        ("Rgas", "Molar gas constant", "R", 8.31446261815324, "J/(mol·K)", nil, "Physico-chemical", true),
        ("F", "Faraday constant", "F", 96485.33212331002, "C/mol", nil, "Physico-chemical", true),
        ("atm", "Standard atmosphere", "atm", 101_325, "Pa", nil, "Physico-chemical", true),
        ("Vm", "Molar volume, ideal gas (273.15 K, 100 kPa)", "V_m", 2.2710954641486e-2, "m³/mol", 5.9e-13, "Physico-chemical", false),
        ("Mu", "Molar mass constant", "M_u", 9.999999965e-4, "kg/mol", 3.0e-13, "Physico-chemical", false),
        ("me", "Electron mass", "m_e", 9.1093837139e-31, "kg", 2.8e-40, "Atomic & nuclear", false),
        ("mp", "Proton mass", "m_p", 1.67262192595e-27, "kg", 5.2e-37, "Atomic & nuclear", false),
        ("mn", "Neutron mass", "m_n", 1.67492750056e-27, "kg", 8.5e-37, "Atomic & nuclear", false),
        ("u", "Atomic mass constant", "u", 1.66053906892e-27, "kg", 5.2e-37, "Atomic & nuclear", false),
        ("mpme", "Proton–electron mass ratio", "m_p/m_e", 1836.152673426, "", 3.2e-7, "Atomic & nuclear", false),
        ("a0", "Bohr radius", "a₀", 5.29177210544e-11, "m", 8.2e-21, "Atomic & nuclear", false),
        ("alpha", "Fine-structure constant", "α", 7.2973525643e-3, "", 1.1e-12, "Atomic & nuclear", false),
        ("alphainv", "Inverse fine-structure constant", "α⁻¹", 137.035999177, "", 2.1e-8, "Atomic & nuclear", false),
        ("Rinf", "Rydberg constant", "R∞", 1.0973731568160e7, "m⁻¹", 2.1e-5, "Atomic & nuclear", false),
        ("Eh", "Hartree energy", "E_h", 4.3597447222060e-18, "J", 4.1e-30, "Atomic & nuclear", false),
        ("lamC", "Compton wavelength of electron", "λ_C", 2.42631023867e-12, "m", 7.3e-22, "Atomic & nuclear", false),
        ("re", "Classical electron radius", "r_e", 2.8179403205e-15, "m", 1.3e-25, "Atomic & nuclear", false),
        ("ge", "Electron g-factor", "g_e", -2.00231930436092, "", 3.6e-13, "Atomic & nuclear", false),
        ("mue", "Electron magnetic moment", "μ_e", -9.2847647043e-24, "J/T", 2.8e-33, "Atomic & nuclear", false),
        ("muB", "Bohr magneton", "μ_B", 9.2837643841e-24, "J/T", 3.4e-33, "Atomic & nuclear", false),
        ("muN", "Nuclear magneton", "μ_N", 5.0507837393e-27, "J/T", 1.3e-35, "Atomic & nuclear", false),
        ("sigmaT", "Thomson cross section", "σ_T", 6.6524587321e-29, "m²", 2.1e-38, "Atomic & nuclear", false),
        ("ec", "Elementary charge", "e", 1.602176634e-19, "C", nil, "Electromagnetic", true),
        ("Phi0", "Magnetic flux quantum", "Φ₀", 2.067833848461929e-15, "Wb", nil, "Electromagnetic", true),
        ("G0", "Conductance quantum", "G₀", 7.748091729863649e-5, "S", nil, "Electromagnetic", true),
        ("RK", "Von Klitzing constant", "R_K", 25812.8074593045, "Ω", nil, "Electromagnetic", true),
        ("KJ", "Josephson constant", "K_J", 4.835978484169836e14, "Hz/V", nil, "Electromagnetic", true),
        ("Z0", "Vacuum characteristic impedance", "Z₀", 376.730313668, "Ω", 5.7e-8, "Electromagnetic", false),
        ("eps0", "Vacuum permittivity", "ε₀", 8.8541878188e-12, "F/m", 1.4e-20, "Electromagnetic", false),
        ("mu0", "Vacuum permeability", "μ₀", 1.25663706127e-6, "N/A²", 2.0e-16, "Electromagnetic", false),
        ("Msun", "Solar mass", "M☉", 1.98847e30, "kg", 4.4e25, "Astronomical", false),
        ("Rsun", "Nominal solar radius", "R☉", 6.957e8, "m", nil, "Astronomical", true),
        ("Lsun", "Nominal solar luminosity", "L☉", 3.828e26, "W", nil, "Astronomical", true),
        ("AU", "Astronomical unit", "AU", 1.495978707e11, "m", nil, "Astronomical", true),
        ("pc", "Parsec", "pc", 3.0856775814913673e16, "m", nil, "Astronomical", true),
        ("ly", "Light year (Julian)", "ly", 9.4607304725808e15, "m", nil, "Astronomical", true),
        ("yr", "Julian year", "yr", 3.15576e7, "s", nil, "Astronomical", true),
        ("Mearth", "Earth mass", "M⊕", 5.9722e24, "kg", 1.2e20, "Astronomical", false),
        ("Rearth", "Earth mean radius", "R⊕", 6.371e6, "m", nil, "Astronomical", false),
        ("gn", "Standard gravity", "g_n", 9.80665, "m/s²", nil, "Astronomical", true),
        ("H0", "Hubble constant (Planck 2018)", "H₀", 67.4, "km/(s·Mpc)", 0.5, "Astronomical", false)
    ]

    private let constants: [PhysConstant] = Self.raw.map {
        PhysConstant(id: "cdb." + $0.0, name: $0.1, symbol: $0.2, value: $0.3,
                     unit: $0.4, uncertainty: $0.5, category: $0.6, exact: $0.7)
    }

    private func matches(_ c: PhysConstant) -> Bool {
        guard !query.isEmpty else { return true }
        let q = query.lowercased()
        return c.name.lowercased().contains(q) || c.symbol.lowercased().contains(q)
            || c.category.lowercased().contains(q)
    }

    var body: some View {
        ZStack {
            DeepSpaceBackground()
            List {
                Section {
                    headerBand
                        .listRowBackground(Color.clear)
                        .listRowSeparator(.hidden)
                        .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 8, trailing: 0))
                }
                ForEach(Self.categories, id: \.self) { cat in
                    let items = constants.filter { $0.category == cat && matches($0) }
                    if !items.isEmpty {
                        Section(cat) {
                            ForEach(items) { c in
                                constantRow(c)
                                    .listRowBackground(Color.clear)
                                    .listRowSeparator(.hidden)
                                    .listRowInsets(EdgeInsets(top: 3, leading: 0, bottom: 3, trailing: 0))
                            }
                        }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .searchable(text: $query, prompt: "Search constants")
        }
        .navigationTitle("Constants DB")
        .overlay(alignment: .bottom) { toast }
    }

    private var headerBand: some View {
        HStack(spacing: LabSpacing.s) {
            StatTile(label: "Constants", value: "\(constants.count)")
            StatTile(label: "Edition", value: "CODATA 2022", note: "SI redefinition exact set", tone: .accent)
            StatTile(label: "Source", value: "NIST", note: "tap row to copy", tone: .neutral)
        }
    }

    private func constantRow(_ c: PhysConstant) -> some View {
        Button {
            copy(c)
        } label: {
            HStack(spacing: LabSpacing.s) {
                Text(c.symbol)
                    .font(LabFont.mono(14.5, weight: .semibold))
                    .foregroundStyle(LabPalette.accent(scheme == .dark))
                    .frame(minWidth: 52, alignment: .leading)
                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 6) {
                        Text(c.name)
                            .font(.callout)
                            .foregroundStyle(.primary)
                            .lineLimit(1)
                        if c.exact { exactBadge }
                    }
                    if favorites.isFavorite(c.id) {
                        Text("favorite")
                            .font(LabFont.mono(9))
                            .tracking(0.8)
                            .foregroundStyle(LabPalette.warn(scheme == .dark).opacity(0.8))
                    }
                }
                Spacer(minLength: 8)
                VStack(alignment: .trailing, spacing: 1) {
                    Text(fmtValue(c.value) + (c.unit.isEmpty ? "" : " " + c.unit))
                        .font(LabFont.mono(12.5))
                        .monospacedDigit()
                        .foregroundStyle(.primary)
                    if let u = c.uncertainty {
                        Text("± " + sci(u, 2))
                            .font(LabFont.mono(9.5))
                            .foregroundStyle(.tertiary)
                    } else if !c.exact {
                        Text("conventional")
                            .font(LabFont.mono(9.5))
                            .foregroundStyle(.tertiary)
                    }
                }
                FavoriteButton(id: c.id)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.borderless)
    }

    private var exactBadge: some View {
        Text("EXACT")
            .font(LabFont.mono(8.5, weight: .bold))
            .tracking(0.8)
            .padding(.horizontal, 5)
            .padding(.vertical, 2)
            .background(Capsule().fill(LabPalette.ok(scheme == .dark).opacity(0.14)))
            .overlay(Capsule().strokeBorder(LabPalette.ok(scheme == .dark).opacity(0.35), lineWidth: 1))
            .foregroundStyle(LabPalette.ok(scheme == .dark))
    }

    @ViewBuilder
    private var toast: some View {
        if let s = copiedSymbol {
            HStack(spacing: 6) {
                Image(systemName: "doc.on.doc.fill").font(.system(size: 11, weight: .bold))
                Text("Copied \(s)").font(LabFont.mono(12, weight: .semibold))
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 9)
            .background(Capsule().fill(.ultraThinMaterial))
            .overlay(Capsule().strokeBorder(Color.primary.opacity(0.12), lineWidth: 1))
            .transition(.move(edge: .bottom).combined(with: .opacity))
            .padding(.bottom, 24)
            .task {
                try? await Task.sleep(nanoseconds: 1_300_000_000)
                withAnimation(.easeOut(duration: 0.25)) { copiedSymbol = nil }
            }
        }
    }

    private func fmtValue(_ v: Double) -> String {
        let a = abs(v)
        if a >= 1e6 || (a < 1e-3 && a != 0) { return sci(v, 8) }
        return numf(v, 9)
    }

    private func copy(_ c: PhysConstant) {
        let payload = fmtValue(c.value) + (c.unit.isEmpty ? "" : " " + c.unit)
        #if os(macOS)
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(payload, forType: .string)
        #else
        UIPasteboard.general.string = payload
        #endif
        Haptics.tap()
        withAnimation(.spring(response: 0.3, dampingFraction: 0.8)) { copiedSymbol = c.symbol }
    }
}
