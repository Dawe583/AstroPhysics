/**
 * Casova osa fyziky — TIMELINE konstanta nize (historicky port SLSeedData.milestones).
 */
export interface TimelineEntry {
  id: string;
  year: number;
  decade: number;
  /** quantum | relativity | cosmology | astro | strings | bh | gw | warp */
  track: string;
  title: string;
  text: string;
  equation?: string;
  link?: string | null;
}

export const TRACK_LABELS: Record<string, string> = {
  quantum: "Kvanty",
  relativity: "Relativita",
  cosmology: "Kosmologie",
  astro: "Astro",
  strings: "Struny",
  bh: "Černé díry",
  gw: "Gravitační vlny",
  warp: "Warp",
};

export const TIMELINE: TimelineEntry[] = [
  {
    "id": "planck-1900",
    "year": 1900,
    "decade": 1900,
    "track": "quantum",
    "title": "Planck's quantum of action",
    "text": "Max Planck: Fitting the black-body spectrum forces energy to come in packets $E = h\\nu$.",
    "equation": "E = h\\nu",
    "link": "constants"
  },
  {
    "id": "einstein-1905",
    "year": 1905,
    "decade": 1900,
    "track": "relativity",
    "title": "Special relativity",
    "text": "Albert Einstein: One postulate about light speed, and simultaneity stops being absolute.",
    "equation": "E = mc^2",
    "link": "tt"
  },
  {
    "id": "einstein-1915",
    "year": 1915,
    "decade": 1910,
    "track": "relativity",
    "title": "General relativity",
    "text": "Albert Einstein: Gravity is curvature. The field equations still pass every test thrown at them.",
    "equation": "G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}",
    "link": "galaxies"
  },
  {
    "id": "schwarzschild-1916",
    "year": 1916,
    "decade": 1910,
    "track": "relativity",
    "title": "Schwarzschild solution",
    "text": "Karl Schwarzschild: The first exact solution of GR, found in a trench within weeks of the field equations.",
    "equation": "r_s = \\frac{2GM}{c^2}",
    "link": "bh"
  },
  {
    "id": "hubble-1929",
    "year": 1929,
    "decade": 1920,
    "track": "cosmology",
    "title": "The expanding universe",
    "text": "Edwin Hubble: Recession velocity grows with distance. The universe has a history.",
    "link": "galaxies"
  },
  {
    "id": "chandrasekhar-1931",
    "year": 1931,
    "decade": 1930,
    "track": "astro",
    "title": "Chandrasekhar limit",
    "text": "Subrahmanyan Chandrasekhar: Electron degeneracy fails above ~1.4 solar masses. Eddington publicly ridiculed it; Chandrasekhar was right.",
    "link": "ns"
  },
  {
    "id": "casimir-1948",
    "year": 1948,
    "decade": 1940,
    "track": "quantum",
    "title": "Casimir effect predicted",
    "text": "Hendrik Casimir: Two neutral plates attract because the vacuum between them has fewer modes than outside.",
    "link": "vacuum"
  },
  {
    "id": "godel-1949",
    "year": 1949,
    "decade": 1940,
    "track": "relativity",
    "title": "Godel's rotating universe",
    "text": "Kurt Godel: An exact GR solution containing closed timelike curves — a birthday present for Einstein.",
    "link": "tt"
  },
  {
    "id": "veneziano-1968",
    "year": 1968,
    "decade": 1960,
    "track": "strings",
    "title": "The Veneziano amplitude",
    "text": "Gabriele Veneziano: A Beta function written down to fit hadron scattering. Nobody knew yet it described a string.",
    "link": "st-formulas"
  },
  {
    "id": "string-1970",
    "year": 1970,
    "decade": 1970,
    "track": "strings",
    "title": "It is a string",
    "text": "Nambu, Nielsen, Susskind: Three people independently realise the Veneziano formula is the amplitude for a vibrating relativistic string.",
    "link": null
  },
  {
    "id": "d10-1971",
    "year": 1971,
    "decade": 1970,
    "track": "strings",
    "title": "Fermions on the worldsheet",
    "text": "Ramond; Neveu and Schwarz: Adding worldsheet fermions drops the critical dimension from 26 to 10.",
    "link": "st-formulas"
  },
  {
    "id": "bekenstein-1972",
    "year": 1972,
    "decade": 1970,
    "track": "bh",
    "title": "Black-hole entropy",
    "text": "Jacob Bekenstein: Horizon area behaves like entropy. Almost everyone thought this was wrong.",
    "link": "bh"
  },
  {
    "id": "hulse-taylor-1974",
    "year": 1974,
    "decade": 1970,
    "track": "gw",
    "title": "Binary pulsar PSR B1913+16",
    "text": "Hulse and Taylor: Its orbit decays exactly as GR's quadrupole formula predicts — indirect proof gravitational waves are real.",
    "link": "gw"
  },
  {
    "id": "hawking-1974",
    "year": 1974,
    "decade": 1970,
    "track": "bh",
    "title": "Hawking radiation",
    "text": "Stephen Hawking: Black holes are not black. $T_H = \\hbar c^3/(8\\pi G M k_B)$, and a solar-mass hole sits at 61 nanokelvin.",
    "link": "bh"
  },
  {
    "id": "gso-1976",
    "year": 1976,
    "decade": 1970,
    "track": "strings",
    "title": "GSO projection",
    "text": "Gliozzi, Scherk, Olive: Throw away half the spectrum and spacetime supersymmetry appears — and the tachyon disappears.",
    "link": null
  },
  {
    "id": "green-schwarz-1984",
    "year": 1984,
    "decade": 1980,
    "track": "strings",
    "title": "Anomaly cancellation",
    "text": "Green and Schwarz: Anomalies cancel only for gauge groups of dimension 496: SO(32) and E8xE8. The first superstring revolution.",
    "link": "st-formulas"
  },
  {
    "id": "heterotic-1985",
    "year": 1985,
    "decade": 1980,
    "track": "strings",
    "title": "Heterotic string",
    "text": "Gross, Harvey, Martinec, Rohm: Left-movers in 26 dimensions, right-movers in 10. It should not work, and it does.",
    "link": null
  },
  {
    "id": "alcubierre-1994",
    "year": 1994,
    "decade": 1990,
    "track": "warp",
    "title": "The warp drive metric",
    "text": "Miguel Alcubierre: A GR solution that moves a bubble faster than light — at the cost of negative energy density.",
    "link": "st-hyperdrive"
  },
  {
    "id": "mtheory-1995",
    "year": 1995,
    "decade": 1990,
    "track": "strings",
    "title": "M-theory and D-branes",
    "text": "Witten; Polchinski: Five string theories turn out to be limits of one eleven-dimensional thing, and open strings end on dynamical branes.",
    "link": null
  },
  {
    "id": "strominger-vafa-1996",
    "year": 1996,
    "decade": 1990,
    "track": "strings",
    "title": "Counting the microstates",
    "text": "Strominger and Vafa: String theory reproduces the Bekenstein-Hawking entropy of extremal black holes exactly, factor of 1/4 included.",
    "link": "holography"
  },
  {
    "id": "adscft-1997",
    "year": 1997,
    "decade": 1990,
    "track": "strings",
    "title": "AdS/CFT",
    "text": "Juan Maldacena: A gravitational theory in the bulk equals a gauge theory on the boundary. The most-cited paper in the field.",
    "link": "holography"
  },
  {
    "id": "acceleration-1998",
    "year": 1998,
    "decade": 1990,
    "track": "cosmology",
    "title": "Accelerating expansion",
    "text": "Riess et al.; Perlmutter et al.: Distant supernovae are too faint. Dark energy is ~68% of the universe and nobody knows what it is.",
    "link": "galaxies"
  },
  {
    "id": "higgs-2012",
    "year": 2012,
    "decade": 2010,
    "track": "quantum",
    "title": "Higgs boson observed",
    "text": "ATLAS and CMS: 125.2 GeV. The Standard Model's last missing piece — and no superpartners alongside it.",
    "link": null
  },
  {
    "id": "gw150914-2015",
    "year": 2015,
    "decade": 2010,
    "track": "gw",
    "title": "GW150914",
    "text": "LIGO Scientific Collaboration: Two black holes merge 1.3 billion light years away and stretch a 4 km arm by less than a proton width.",
    "link": "gw"
  },
  {
    "id": "gw170817-2017",
    "year": 2017,
    "decade": 2010,
    "track": "gw",
    "title": "GW170817 with light",
    "text": "LIGO/Virgo and 70 observatories: A neutron-star merger seen in gravitational waves and gamma rays 1.7 s apart — $c_{gw} = c$ to 1 part in 10^15.",
    "link": "ns"
  },
  {
    "id": "eht-2019",
    "year": 2019,
    "decade": 2010,
    "track": "bh",
    "title": "First image of a shadow",
    "text": "Event Horizon Telescope: M87*'s photon ring, 55 million light years away, at the resolution the formulas said it would be.",
    "link": "bh"
  },
  {
    "id": "planck-2018",
    "year": 2020,
    "decade": 2020,
    "track": "cosmology",
    "title": "Planck final parameters",
    "text": "Planck Collaboration: \\(H_0 = 67{,}36 \\pm 0{,}54\\), \\(\\Omega_m = 0{,}3153\\), \\(t_0 = 13{,}80\\,\\mathrm{Gyr}\\) — the numbers this app integrates. Under base ΛCDM this sits \\(\\sim 4{,}9\\sigma\\) below the local SH0ES 2022 ladder value (\\(73{,}04 \\pm 1{,}04\\)): the Hubble tension.",
    "link": "galaxies"
  },
  {
    "id": "jwst-2022",
    "year": 2022,
    "decade": 2020,
    "track": "astro",
    "title": "JWST first light",
    "text": "NASA/ESA/CSA: Galaxies at z > 13 turn up brighter and earlier than models expected.",
    "link": "exoplanets"
  },
  { id: "leavitt-1912", year: 1912, decade: 1910, track: "astro", title: "The period-luminosity law",
    text: "Henrietta Leavitt: Cepheids in the Small Magellanic Cloud with longer pulsation periods are brighter, giving astronomy its first reliable cosmic distance candle." },
  { id: "b2fh-1957", year: 1957, decade: 1950, track: "astro", title: "How stars forge the elements",
    text: "Burbidge, Burbidge, Fowler and Hoyle: A comprehensive account of how stars build the elements, turning \"where do the elements come from\" into a calculable problem." },
  { id: "quasar-1963", year: 1963, decade: 1960, track: "astro", title: "Quasars at cosmological distance",
    text: "Maarten Schmidt: The \"radio star\" 3C 273 has a redshift of 0.158, so it is a compact object far outside the Milky Way and far brighter than any galaxy.", equation: "z = \\frac{\\Delta\\lambda}{\\lambda_0}" },
  { id: "exoplanet-51peg-1995", year: 1995, decade: 1990, track: "astro", title: "First planet around a Sun-like star",
    text: "Michel Mayor and Didier Queloz: A Jupiter-mass companion orbits 51 Pegasi in 4.2 days, the first exoplanet found around a main-sequence star.", equation: "P^2 = \\frac{4\\pi^2 a^3}{G(M_* + m_p)}" },
  { id: "bohr-1913", year: 1913, decade: 1910, track: "quantum", title: "The Bohr atom",
    text: "Niels Bohr: Electrons occupy quantised orbits, and the resulting energy levels explain the hydrogen spectral lines.", equation: "E_n = -\\frac{13.6\\ \\mathrm{eV}}{n^2}" },
  { id: "dirac-1928", year: 1928, decade: 1920, track: "quantum", title: "The Dirac equation",
    text: "Paul Dirac: A relativistic wave equation for the electron that also predicts antimatter and explains its spin.", equation: "(i\\gamma^\\mu\\partial_\\mu - m)\\psi = 0" },
  { id: "epr-1935", year: 1935, decade: 1930, track: "quantum", title: "EPR: is quantum mechanics complete?",
    text: "Einstein, Podolsky and Rosen: Entangled particles seem to possess definite values for incompatible observables, so either quantum mechanics is incomplete or local realism fails." },
  { id: "bell-test-2015", year: 2015, decade: 2010, track: "quantum", title: "Loophole-free Bell violation",
    text: "Hensen et al.: Entangled electron spins 1.3 km apart violate the CHSH inequality with $S = 2.42 \\pm 0.20$, closing the detection and locality loopholes at once.", equation: "|S| = |E(a,b) - E(a,b') + E(a',b) + E(a',b')| \\le 2" },
  { id: "eddington-1919", year: 1919, decade: 1910, track: "relativity", title: "Light bends at the Sun",
    text: "Dyson, Eddington and Davidson: Starlight measured near the Sun during the 1919 eclipse is deflected by roughly the general-relativistic amount, not the Newtonian half.", equation: "\\delta = \\frac{4GM_\\odot}{c^2 R_\\odot} \\approx 1.75''" },
  { id: "pound-rebka-1960", year: 1960, decade: 1960, track: "relativity", title: "Gravitational redshift measured",
    text: "Pound and Rebka: Gamma rays climbing 22.5 m in a tower lose energy exactly as the equivalence principle demands.", equation: "\\frac{\\Delta f}{f} = \\frac{g h}{c^2}" },
  { id: "gravity-probe-b-2011", year: 2011, decade: 2010, track: "relativity", title: "Gravity Probe B: frame dragging",
    text: "Everitt et al.: Four gyroscopes in orbit measure geodetic precession and the Lense-Thirring frame-dragging effect predicted by general relativity." },
  { id: "friedmann-1922", year: 1922, decade: 1920, track: "cosmology", title: "The universe has a scale factor",
    text: "Alexander Friedmann: Einstein's field equations admit non-static homogeneous universes, expanding or contracting with time.", equation: "\\left(\\frac{\\dot a}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho - \\frac{k c^2}{a^2} + \\frac{\\Lambda c^2}{3}" },
  { id: "abg-1948", year: 1948, decade: 1940, track: "cosmology", title: "Hot Big Bang nucleosynthesis",
    text: "Alpher, Bethe and Gamow: In a hot, dense early universe the light elements are built by neutron capture, giving the Big Bang a testable nuclear history." },
  { id: "cmb-1965", year: 1965, decade: 1960, track: "cosmology", title: "The cosmic microwave background",
    text: "Penzias and Wilson: An antenna excess of about 3 K, after every other explanation fails, turns out to be the relic radiation of the hot early universe." },
  { id: "desi-2024", year: 2024, decade: 2020, track: "cosmology", title: "DESI hints at evolving dark energy",
    text: "DESI Collaboration: Baryon acoustic oscillations from the first year of data tighten the expansion history and, combined with CMB data, prefer a dark-energy equation of state that changes with time over a pure cosmological constant." },
  { id: "polyakov-1981", year: 1981, decade: 1980, track: "strings", title: "The string path integral",
    text: "Alexander Polyakov: Quantising the string as a two-dimensional quantum field theory puts string theory on the worldsheet path-integral footing it still uses." },
  { id: "kklt-2003", year: 2003, decade: 2000, track: "strings", title: "de Sitter vacua from flux compactifications",
    text: "Kachru, Kallosh, Linde and Trivedi: Stabilising all moduli in a warped flux compactification can produce metastable de Sitter vacua, seeding the string landscape.", equation: "W = W_0 + A e^{-aT}" },
  { id: "oppenheimer-snyder-1939", year: 1939, decade: 1930, track: "bh", title: "Collapse to a singularity",
    text: "Oppenheimer and Snyder: A pressureless star collapses through its horizon and reaches a singularity in finite proper time, the first relativistic model of black-hole formation." },
  { id: "kerr-1963", year: 1963, decade: 1960, track: "bh", title: "The Kerr metric",
    text: "Roy Kerr: The exact spacetime of a rotating black hole, fixed by its mass and angular momentum and still the workhorse for disk, jet and shadow calculations.", equation: "a = \\frac{J}{Mc}" },
  { id: "penrose-1965", year: 1965, decade: 1960, track: "bh", title: "Singularities are generic",
    text: "Roger Penrose: Gravitational collapse generically produces a singularity under reasonable energy conditions, with no symmetry assumptions needed; black holes become a theorem, not a curiosity." },
  { id: "gaia-bh3-2024", year: 2024, decade: 2020, track: "bh", title: "Gaia BH3: a dormant 33-solar-mass black hole",
    text: "Gaia Collaboration: A metal-poor halo giant wobbles around a dark companion of \\(32{,}70 \\pm 0{,}82\\) solar masses (period \\(11{,}6\\,\\mathrm{yr}\\), \\(590\\,\\mathrm{pc}\\)) — the most massive stellar-origin black hole known in the Galaxy.", link: "bh" },
  { id: "numrel-2005", year: 2005, decade: 2000, track: "gw", title: "Binary black holes finally simulated",
    text: "Frans Pretorius: A stable numerical evolution of two orbiting black holes through merger, the breakthrough that made binary-black-hole waveforms a computational tool." },
  { id: "nanograv-2023", year: 2023, decade: 2020, track: "gw", title: "Nanohertz gravitational-wave background",
    text: "NANOGrav Collaboration: Fifteen years of pulsar timing reveal correlated red noise with the Hellings-Downs pattern, evidence for a gravitational-wave background at nanohertz frequencies.", equation: "h_c(f) \\propto f^{-2/3}" },
  { id: "warp-vandenbroeck-1999", year: 1999, decade: 1990, track: "warp", title: "A cheaper warp bubble",
    text: "Chris Van Den Broeck: A warp bubble with a much larger interior but a thinner wall sharply reduces the total energy requirement, though it remains negative." },
  { id: "warp-natario-2002", year: 2002, decade: 2000, track: "warp", title: "Zero-expansion warp drive",
    text: "José Natário: A warp metric whose moving observers have zero spatial expansion, showing that superluminal travel in general relativity does not require space to be expanded behind the ship." },
  { id: "warp-lobo-visser-2004", year: 2004, decade: 2000, track: "warp", title: "Warp drives need exotic matter",
    text: "Francisco Lobo and Matt Visser: Warp-drive spacetimes unavoidably violate the energy conditions, and quantum inequalities then limit how much negative energy can be sustained." },
  { id: "warp-bobrick-martire-2021", year: 2021, decade: 2020, track: "warp", title: "Physical warp drives",
    text: "Alexey Bobrick and Gianni Martire: A general classification of warp-drive spacetimes that separates physically realisable metrics from those that require exotic matter." },
  {"id": "einstein-rosen-1935", "year": 1935, "decade": 1930, "track": "relativity", "title": "The Einstein-Rosen bridge", "text": "Albert Einstein and Nathan Rosen: The maximally extended Schwarzschild geometry contains a bridge between black-hole interiors — a wormhole, but a non-traversable one.", "link": "bh"},
  {"id": "zwicky-1937", "year": 1937, "decade": 1930, "track": "cosmology", "title": "Missing mass in Coma", "text": "Fritz Zwicky: Applying the virial theorem to the Coma cluster, the galaxies move too fast for the mass seen in light — most of the cluster's mass is missing from view."},
  {"id": "guth-1981", "year": 1981, "decade": 1980, "track": "cosmology", "title": "Inflation proposed", "text": "Alan Guth: A brief exponential expansion in the first fraction of a second could smooth the universe — in its eternal form it raises the still-unsolved measure problem.", "link": "galaxies"},
  {"id": "sn1987a-1987", "year": 1987, "decade": 1980, "track": "astro", "title": "SN 1987A and its neutrinos", "text": "Kamiokande/IMB: About two dozen neutrinos from SN 1987A confirm core collapse in real time — yet the exact revival mechanism of the stalled shock is still open.", "link": "ns"},
  {"id": "morris-thorne-yurtsever-1988", "year": 1988, "decade": 1980, "track": "warp", "title": "Traversable wormholes", "text": "Mike Morris, Kip Thorne and Ulvi Yurtsever: A throat with no horizon that travellers could pass through and return from — and, once the mouths are moved relative to each other, a time machine; held open only by exotic matter.", "link": "tt"},
  {"id": "visser-1989", "year": 1989, "decade": 1980, "track": "warp", "title": "Traversable wormholes: some simple examples", "text": "Matt Visser: A systematic construction of traversable wormhole spacetimes, pinning down the throat geometry and exactly where the exotic matter has to sit."},
  {"id": "cygnus-x1-1971", "year": 1971, "decade": 1970, "track": "bh", "title": "Cygnus X-1: first black-hole candidate", "text": "An X-ray binary whose unseen companion is too heavy for a neutron star — the first strong candidate for a stellar black hole.", "link": "bh"},
  {"id": "bullet-cluster-2006", "year": 2006, "decade": 2000, "track": "cosmology", "title": "Bullet Cluster: mass left behind", "text": "Douglas Clowe et al.: In the merging cluster 1E0657-558, weak lensing puts most of the mass away from the hot plasma and near the galaxies — invisible mass separated from ordinary matter in a collision."},
  {"id": "enceladus-plume-2005", "year": 2005, "decade": 2000, "track": "astro", "title": "Enceladus' ocean betrays itself", "text": "Cassini: Cryovolcanic plumes from Enceladus' south pole carry salty water and silica grains formed in hot water–rock contact — a hidden ocean with hydrothermal hints.", "link": null},
  {"id": "huygens-titan-2005", "year": 2005, "decade": 2000, "track": "astro", "title": "Huygens lands on Titan", "text": "Cassini–Huygens: The probe lands on Titan and confirms a world of organic rain and liquid hydrocarbons — the only place, besides Earth, where abundant organics and liquid water are expected to meet.", "link": null},
  {"id": "auger-2007", "year": 2007, "decade": 2000, "track": "astro", "title": "The ankle debated", "text": "Pierre Auger Observatory: The highest-energy spectrum and composition keep two readings alive — successive Galactic components cut off, or extragalactic flux takes over at the ankle.", "link": null},
  {"id": "er-epr-2013", "year": 2013, "decade": 2010, "track": "bh", "title": "ER = EPR: a conjectured bridge", "text": "Juan Maldacena and Leonard Susskind proposed, as a conjecture, that entangled particles might be connected by a microscopic, non-traversable Einstein-Rosen bridge — ER = EPR. The proposal links quantum entanglement to spacetime connectivity; it is not an observed tunnel.", "equation": "ER = EPR", "link": "holography"},
  {"id": "fulton-2017", "year": 2017, "decade": 2010, "track": "astro", "title": "The radius valley", "text": "Fulton et al.: Kepler planet radii cluster at ~1.4 and ~2.4 Earth radii with a gap between — a valley no single formation story yet explains.", "link": "exoplanets"},
  {"id": "gw190521-2020", "year": 2020, "decade": 2020, "track": "gw", "title": "A black hole in the forbidden gap", "text": "LIGO/Virgo: GW190521 merges black holes of about 85 and 66 solar masses — the heavier sits inside the predicted pair-instability gap; how it got there is still argued.", "link": "gw"},
  {"id": "frb-20200428-2020", "year": 2020, "decade": 2020, "track": "astro", "title": "A Galactic FRB from a magnetar", "text": "Zhang (Nature 2020): FRB 20200428 from SGR J1935+2154 has a confirmed X-ray counterpart — magnetars proven for at least one FRB; whether they power all, and by which emission mechanism, is open.", "link": "ns"},
  {"id": "sh0es-2022", "year": 2022, "decade": 2020, "track": "cosmology", "title": "The local H0 stands firm", "text": "SH0ES (Riess et al.): \\(H_0 = 73{,}04 \\pm 1{,}04\\,\\mathrm{km\\,s^{-1}\\,Mpc^{-1}}\\) from the distance ladder, a 5-sigma clash with Planck+\\(\\Lambda\\mathrm{CDM}\\)'s \\(67{,}4 \\pm 0{,}5\\) — the source of the Hubble tension is unknown.", "link": "galaxies"},
  {"id": "eht-sgra-2022", "year": 2022, "decade": 2020, "track": "bh", "title": "Second shadow: Sagittarius A*", "text": "Event Horizon Telescope: The Milky Way's own central black hole — about four million solar masses, 27,000 light-years away — casts a shadow of almost the same angular size as M87*'s, though the hole is far lighter and far nearer.", "link": "bh"},
  {"id": "uhz1-2023", "year": 2023, "decade": 2020, "track": "bh", "title": "UHZ1: a heavy seed, contested", "text": "Bogdan et al. (CfA/Chandra): UHZ1 at $z = 10.1$ hosts a black hole of 10–100 million solar masses estimated from X-ray brightness; a 2026 reassessment of the full 2.2 Ms Chandra data finds only 2.0–2.9σ and no compelling AGN evidence.", "link": "bh"},
  {"id": "trappist-c-2023", "year": 2023, "decade": 2020, "track": "astro", "title": "TRAPPIST-1 c looks like bare rock", "text": "Zieba et al.: JWST/MIRI dayside temperature of TRAPPIST-1 c (380 ± 31 K) disfavours a thick CO₂ atmosphere — thinner air or bare rock remain possible.", "link": "exoplanets"},
  {"id": "hall-2023", "year": 2023, "decade": 2020, "track": "astro", "title": "Oxygen alone is not life", "text": "Hall et al.: Simulated spectra show N₂ needs coverage beyond ~1.6 µm and S/N ~20–40 to exclude abiotic O₂ — false-positive exclusion, not just detection.", "link": "exoplanets"},
  {"id": "eht-m87-2018", "year": 2018, "decade": 2010, "track": "bh", "title": "M87* shadow persists a year later", "text": "Event Horizon Telescope: The 2018 image shows the same familiar ring at the same size as 2017, with the brightest part shifted by about 30 degrees — a persistent shadow, not an artefact.", "link": "bh"},
  {"id": "eht-sgra-pol-2024", "year": 2024, "decade": 2020, "track": "bh", "title": "Spiralling magnetic fields around Sagittarius A*", "text": "Event Horizon Telescope polarization: Strong, twisted, organized magnetic fields spiral at the edge of the Milky Way's central black hole — strikingly similar to M87*, hinting at a hidden jet.", "link": "bh"},
  {"id": "gaia-dr4-2026", "year": 2026, "decade": 2020, "track": "bh", "title": "Gaia DR4: 23 more dormant black holes", "text": "ESA/Gaia: The fourth data release adds 23 dormant stellar-mass black holes over five solar masses; the most massive reaches 37 solar masses and the closest sits about 650 light-years away, paired with a white dwarf.", "link": "bh"},
];

export function timelineTracks(): string[] {
  const seen = new Set<string>();
  for (const e of TIMELINE) seen.add(e.track);
  return [...seen];
}

export function timelineByDecade(track?: string | null): { decade: number; items: TimelineEntry[] }[] {
  const list = track ? TIMELINE.filter((e) => e.track === track) : TIMELINE;
  const map = new Map<number, TimelineEntry[]>();
  for (const e of list) {
    const arr = map.get(e.decade) ?? [];
    arr.push(e);
    map.set(e.decade, arr);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([decade, items]) => ({ decade, items: items.sort((x, y) => x.year - y.year) }));
}
