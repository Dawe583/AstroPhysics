import SwiftUI

struct AstroModuleRouter: View {
    let moduleID: String

    var body: some View {
        switch moduleID {
        case "black-holes": BlackHolesModuleView()
        case "quasars": QuasarsModuleView()
        case "galaxies": GalaxiesModuleView()
        case "grav-waves": GravWavesModuleView()
        case "time-travel": TimeTravelModuleView()
        case "neutron-stars": NeutronStarsModuleView()
        case "interstellar": InterstellarModuleView()
        case "exoplanets": ExoplanetsModuleView()
        case "orbits": OrbitsModuleView()
        case "vacuum-energy": VacuumEnergyModuleView()
        case "holography": HolographyModuleView()
        case "fermi-drake": FermiDrakeModuleView()
        default: AstroComingSoon(title: "Coming soon")
        }
    }
}

struct AstroComingSoon: View {
    let title: String

    var body: some View {
        ZStack {
            DeepSpaceBackground()
            VStack(spacing: 12) {
                Image(systemName: "hammer.circle")
                    .font(.system(size: 44))
                    .foregroundStyle(.tertiary)
                Text(title).font(LabFont.display(22))
            }
            .padding(LabSpacing.l)
        }
        .navigationTitle(title)
    }
}
