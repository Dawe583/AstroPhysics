/**
 * Castice Standardniho modelu — data z `src/data/particles.json` (PDG 2024, read-only port).
 * Layout helper: 3 generace + bosony + Higgs + nepozorovane.
 */
export interface Particle {
  id: string;
  symbol: string;
  name: string;
  /** quark | lepton | gauge-boson | scalar | hypothetical */
  family: string;
  generation: number;
  massMeV: number;
  massNote?: string;
  chargeE: number;
  spin: number;
  colorCharge: boolean;
  antiparticle: string;
  /** Rok objevu, 0 = nepozorovana. */
  discovered: number;
  blurb: string;
}

export interface ParticleWidth {
  particleId: string;
  widthMeV: number;
}

/** Sirky z ParticleZooView (PDG 2024): jen Z, W a top maji meritelne sirky. */
export const PARTICLE_WIDTHS: ParticleWidth[] = [
  { particleId: "z-boson", widthMeV: 2495.5 },
  { particleId: "w-boson", widthMeV: 2085.0 },
  { particleId: "top", widthMeV: 1420.0 },
];

export function particleWidth(id: string): number | undefined {
  return PARTICLE_WIDTHS.find((w) => w.particleId === id)?.widthMeV;
}

export const PARTICLES: Particle[] = [
  {
    "id": "up",
    "symbol": "u",
    "name": "Up quark",
    "family": "quark",
    "generation": 1,
    "massMeV": 2.16,
    "massNote": "MS-bar at 2 GeV",
    "chargeE": 0.6666666667,
    "spin": 0.5,
    "colorCharge": true,
    "antiparticle": "anti-up",
    "discovered": 1968,
    "blurb": "Lightest quark. Two ups and one down make a proton."
  },
  {
    "id": "down",
    "symbol": "d",
    "name": "Down quark",
    "family": "quark",
    "generation": 1,
    "massMeV": 4.7,
    "massNote": "MS-bar at 2 GeV",
    "chargeE": -0.3333333333,
    "spin": 0.5,
    "colorCharge": true,
    "antiparticle": "anti-down",
    "discovered": 1968,
    "blurb": "One up and two downs make a neutron; beta decay turns a down into an up."
  },
  {
    "id": "charm",
    "symbol": "c",
    "name": "Charm quark",
    "family": "quark",
    "generation": 2,
    "massMeV": 1273.0,
    "massNote": "MS-bar at m_c",
    "chargeE": 0.6666666667,
    "spin": 0.5,
    "colorCharge": true,
    "antiparticle": "anti-charm",
    "discovered": 1974,
    "blurb": "Found twice in one week in 1974 — the November Revolution that made the quark model impossible to dismiss."
  },
  {
    "id": "strange",
    "symbol": "s",
    "name": "Strange quark",
    "family": "quark",
    "generation": 2,
    "massMeV": 93.5,
    "massNote": "MS-bar at 2 GeV",
    "chargeE": -0.3333333333,
    "spin": 0.5,
    "colorCharge": true,
    "antiparticle": "anti-strange",
    "discovered": 1947,
    "blurb": "Named for the strangely long lifetimes of the kaons that carry it."
  },
  {
    "id": "top",
    "symbol": "t",
    "name": "Top quark",
    "family": "quark",
    "generation": 3,
    "massMeV": 172570.0,
    "massNote": "direct measurement average",
    "chargeE": 0.6666666667,
    "spin": 0.5,
    "colorCharge": true,
    "antiparticle": "anti-top",
    "discovered": 1995,
    "blurb": "As heavy as a tungsten atom. It decays in ~5x10^-25 s, before it can hadronise."
  },
  {
    "id": "bottom",
    "symbol": "b",
    "name": "Bottom quark",
    "family": "quark",
    "generation": 3,
    "massMeV": 4183.0,
    "massNote": "MS-bar at m_b",
    "chargeE": -0.3333333333,
    "spin": 0.5,
    "colorCharge": true,
    "antiparticle": "anti-bottom",
    "discovered": 1977,
    "blurb": "Its long-lived hadrons make displaced vertices — the standard tag for b-jets at the LHC."
  },
  {
    "id": "electron",
    "symbol": "e",
    "name": "Electron",
    "family": "lepton",
    "generation": 1,
    "massMeV": 0.51099895,
    "chargeE": -1.0,
    "spin": 0.5,
    "colorCharge": false,
    "antiparticle": "positron",
    "discovered": 1897,
    "blurb": "The first elementary particle found. Its mass is known to eleven digits."
  },
  {
    "id": "electron-neutrino",
    "symbol": "nu_e",
    "name": "Electron neutrino",
    "family": "lepton",
    "generation": 1,
    "massMeV": 0.0,
    "massNote": "< 0.8 eV (KATRIN 2022, 90% CL)",
    "chargeE": 0.0,
    "spin": 0.5,
    "colorCharge": false,
    "antiparticle": "anti-electron-neutrino",
    "discovered": 1956,
    "blurb": "Neutrinos oscillate, so at least two of the three have non-zero mass — the Standard Model's first confirmed crack."
  },
  {
    "id": "muon",
    "symbol": "mu",
    "name": "Muon",
    "family": "lepton",
    "generation": 2,
    "massMeV": 105.6583755,
    "chargeE": -1.0,
    "spin": 0.5,
    "colorCharge": false,
    "antiparticle": "antimuon",
    "discovered": 1936,
    "blurb": "\"Who ordered that?\" — Rabi. Cosmic-ray muons reach the ground only because of time dilation."
  },
  {
    "id": "muon-neutrino",
    "symbol": "nu_mu",
    "name": "Muon neutrino",
    "family": "lepton",
    "generation": 2,
    "massMeV": 0.0,
    "massNote": "sub-eV",
    "chargeE": 0.0,
    "spin": 0.5,
    "colorCharge": false,
    "antiparticle": "anti-muon-neutrino",
    "discovered": 1962,
    "blurb": "Proved neutrinos come in distinct flavours — the 1988 Nobel Prize."
  },
  {
    "id": "tau",
    "symbol": "tau",
    "name": "Tau",
    "family": "lepton",
    "generation": 3,
    "massMeV": 1776.93,
    "chargeE": -1.0,
    "spin": 0.5,
    "colorCharge": false,
    "antiparticle": "antitau",
    "discovered": 1975,
    "blurb": "Heavy enough to decay into hadrons — the only lepton that can."
  },
  {
    "id": "tau-neutrino",
    "symbol": "nu_tau",
    "name": "Tau neutrino",
    "family": "lepton",
    "generation": 3,
    "massMeV": 0.0,
    "massNote": "sub-eV",
    "chargeE": 0.0,
    "spin": 0.5,
    "colorCharge": false,
    "antiparticle": "anti-tau-neutrino",
    "discovered": 2000,
    "blurb": "Directly observed last of all, by DONUT at Fermilab."
  },
  {
    "id": "photon",
    "symbol": "gamma",
    "name": "Photon",
    "family": "gauge-boson",
    "generation": 0,
    "massMeV": 0.0,
    "chargeE": 0.0,
    "spin": 1.0,
    "colorCharge": false,
    "antiparticle": "photon",
    "discovered": 1905,
    "blurb": "Carries electromagnetism. Massless, so the Coulomb force has infinite range."
  },
  {
    "id": "gluon",
    "symbol": "g",
    "name": "Gluon",
    "family": "gauge-boson",
    "generation": 0,
    "massMeV": 0.0,
    "chargeE": 0.0,
    "spin": 1.0,
    "colorCharge": true,
    "antiparticle": "gluon",
    "discovered": 1979,
    "blurb": "Eight of them, and they carry colour themselves — which is why quarks are confined."
  },
  {
    "id": "w-boson",
    "symbol": "W",
    "name": "W boson",
    "family": "gauge-boson",
    "generation": 0,
    "massMeV": 80369.2,
    "chargeE": 1.0,
    "spin": 1.0,
    "colorCharge": false,
    "antiparticle": "W-minus",
    "discovered": 1983,
    "blurb": "Mediates beta decay. Its mass is why the weak force is weak and short-ranged."
  },
  {
    "id": "z-boson",
    "symbol": "Z",
    "name": "Z boson",
    "family": "gauge-boson",
    "generation": 0,
    "massMeV": 91188.0,
    "chargeE": 0.0,
    "spin": 1.0,
    "colorCharge": false,
    "antiparticle": "Z",
    "discovered": 1983,
    "blurb": "Its decay width counts the light neutrino species: 2.984 +/- 0.008, i.e. exactly three."
  },
  {
    "id": "higgs",
    "symbol": "H",
    "name": "Higgs boson",
    "family": "scalar",
    "generation": 0,
    "massMeV": 125200.0,
    "chargeE": 0.0,
    "spin": 0.0,
    "colorCharge": false,
    "antiparticle": "higgs",
    "discovered": 2012,
    "blurb": "The only fundamental scalar known. Gives mass to W, Z and the fermions — but not to you: 99% of your mass is QCD binding energy."
  },
  {
    "id": "graviton",
    "symbol": "G",
    "name": "Graviton",
    "family": "hypothetical",
    "generation": 0,
    "massMeV": 0.0,
    "chargeE": 0.0,
    "spin": 2.0,
    "colorCharge": false,
    "antiparticle": "graviton",
    "discovered": 0,
    "blurb": "Not observed. String theory's headline claim is that a massless spin-2 state appears in the closed-string spectrum whether you ask for it or not."
  }
];

const GREEK: Record<string, string> = {
  nu_e: "ν_e",
  nu_mu: "ν_μ",
  nu_tau: "ν_τ",
  gamma: "γ",
};

/** Recky mapping symbolu (gamma → γ apod.) dle ParticleZooView. */
export function displaySymbol(p: Particle): string {
  if (GREEK[p.symbol]) return GREEK[p.symbol];
  if (p.symbol === "nu_e" || p.id === "electron-neutrino") return "ν_e";
  if (p.id === "muon-neutrino") return "ν_μ";
  if (p.id === "tau-neutrino") return "ν_τ";
  if (p.id === "photon") return "γ";
  if (p.id === "gluon") return "g";
  return p.symbol;
}

export function massDisplay(p: Particle): string {
  if (p.family === "hypothetical") return "—";
  if (p.massMeV === 0 && !p.massNote) return "0";
  if (p.massMeV === 0) return p.massNote ?? "—";
  if (p.massMeV >= 1000) return `${trim(p.massMeV / 1000)} GeV`;
  if (p.massMeV >= 1) return `${trim(p.massMeV)} MeV`;
  return `${trim(p.massMeV * 1000)} keV`;
}

function trim(v: number): string {
  return String(Number(v.toPrecision(4)));
}

export function chargeDisplay(p: Particle): string {
  if (p.chargeE === 0) return "0";
  const thirds = Math.round(p.chargeE * 3);
  if (Math.abs(p.chargeE * 3 - thirds) < 1e-6 && Math.abs(thirds) !== 3) {
    return `${thirds < 0 ? "−" : "+"}${Math.abs(thirds)}/3`;
  }
  return p.chargeE > 0 ? `+${Math.trunc(p.chargeE)}` : `${Math.trunc(p.chargeE)}`;
}

export function spinDisplay(p: Particle): string {
  if (p.spin === 0.5) return "1/2";
  return `${p.spin}`;
}

function trimTex(v: number): string {
  return String(Number(v.toPrecision(4))).replace(".", "{,}");
}

const SYMBOL_TEX: Record<string, string> = {
  "electron-neutrino": "\\nu_{e}",
  "muon-neutrino": "\\nu_{\\mu}",
  "tau-neutrino": "\\nu_{\\tau}",
  muon: "\\mu",
  tau: "\\tau",
  photon: "\\gamma",
  "w-boson": "W",
  "z-boson": "Z",
  higgs: "H",
  graviton: "G",
};

export function symbolTex(p: Particle): string {
  return SYMBOL_TEX[p.id] ?? p.symbol;
}

export function massTex(p: Particle): string {
  if (p.family === "hypothetical") return "\\text{—}";
  if (p.massMeV === 0 && !p.massNote) return "0";
  if (p.massMeV === 0) return `\\text{${(p.massNote ?? "").replace(/([%&])/g, "\\$1")}}`;
  if (p.massMeV >= 1000) return `${trimTex(p.massMeV / 1000)}\\,\\mathrm{GeV}`;
  if (p.massMeV >= 1) return `${trimTex(p.massMeV)}\\,\\mathrm{MeV}`;
  return `${trimTex(p.massMeV * 1000)}\\,\\mathrm{keV}`;
}

export function chargeTex(p: Particle): string {
  if (p.chargeE === 0) return "0";
  const thirds = Math.round(p.chargeE * 3);
  if (Math.abs(p.chargeE * 3 - thirds) < 1e-6 && Math.abs(thirds) !== 3) {
    return `${thirds < 0 ? "-" : "+"}\\frac{${Math.abs(thirds)}}{3}`;
  }
  return p.chargeE > 0 ? `+${Math.trunc(p.chargeE)}` : `${Math.trunc(p.chargeE)}`;
}

export function spinTex(p: Particle): string {
  if (p.spin === 0.5) return "\\frac{1}{2}";
  return `${p.spin}`;
}

export function particleWidthTex(id: string): string {
  const w = particleWidth(id);
  if (w === undefined) return "\\text{—}";
  return `${trimTex(w)}\\,\\mathrm{MeV}`;
}

export interface GenerationColumn {
  generation: number;
  upQuark?: Particle;
  downQuark?: Particle;
  chargedLepton?: Particle;
  neutrino?: Particle;
}

/** Tri generacni sloupce razene dle naboje: up-kvark, down-kvark, nabity lepton, neutrino. */
export function generationColumns(): GenerationColumn[] {
  const byId = new Map(PARTICLES.map((p) => [p.id, p]));
  const pick = (...ids: string[]): Particle | undefined => {
    for (const id of ids) {
      const p = byId.get(id);
      if (p) return p;
    }
    return undefined;
  };
  return [
    { generation: 1, upQuark: pick("up"), downQuark: pick("down"), chargedLepton: pick("electron"), neutrino: pick("electron-neutrino") },
    { generation: 2, upQuark: pick("charm"), downQuark: pick("strange"), chargedLepton: pick("muon"), neutrino: pick("muon-neutrino") },
    { generation: 3, upQuark: pick("top"), downQuark: pick("bottom"), chargedLepton: pick("tau"), neutrino: pick("tau-neutrino") },
  ];
}

/** Bosony v seed poradi + Higgs zvlast. */
export function gaugeBosons(): Particle[] {
  const order = ["photon", "gluon", "w-boson", "z-boson"];
  const byId = new Map(PARTICLES.map((p) => [p.id, p]));
  return order.map((id) => byId.get(id)).filter((p): p is Particle => !!p);
}

export function higgsParticle(): Particle | undefined {
  return PARTICLES.find((p) => p.family === "scalar");
}

export function hypotheticalParticles(): Particle[] {
  return PARTICLES.filter((p) => p.family === "hypothetical");
}
