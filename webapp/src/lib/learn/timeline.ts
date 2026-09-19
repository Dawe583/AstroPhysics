/**
 * Casova osa fyziky — data z `src/data/timeline.json` (read-only port SLSeedData.milestones).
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
    "text": "Max Planck: Fitting the black-body spectrum forces energy to come in packets E = h nu.",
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
    "text": "Stephen Hawking: Black holes are not black. T_H = hbar c^3 / (8 pi G M k_B), and a solar-mass hole sits at 61 nanokelvin.",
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
    "text": "LIGO/Virgo and 70 observatories: A neutron-star merger seen in gravitational waves and gamma rays 1.7 s apart — c_gw = c to 1 part in 10^15.",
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
    "text": "Planck Collaboration: H0 = 67.36, Omega_m = 0.3153, t0 = 13.80 Gyr — the numbers this app integrates.",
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
  }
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
