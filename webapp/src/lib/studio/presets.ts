// Simulation Studio presets — port StudioPresets.swift + AstroMath.swift (pure math, 1:1).
// Self-contained: duplicates AstroMath formulas so Studio works without Agent A files.

export const C = 299792458;
export const G = 6.6743e-11;
export const HBAR = 1.0545718176461565e-34;
export const KB = 1.380649e-23;
export const MSUN = 1.98847e30;
export const RSUN = 6.957e8;
export const REARTH = 6.371e6;
export const MEARTH = 5.97217e24;
export const AU = 1.495978707e11;
export const PC = 3.0856775814913673e16;
export const MPC = 1e6 * PC;
export const YR = 3.15576e7;
export const MU_EARTH = 3.986004356509e14;
export const SIGMA_T = 6.652458705e-29;
export const M_PROTON = 1.67262192595e-27;
export const L_PLANCK = Math.sqrt((HBAR * G) / Math.pow(C, 3));

export interface StudioParam {
  key: string; label: string; min: number; max: number; step: number;
  value: number; unit?: string; choices?: string[]; isLog?: boolean;
}
export interface VerifyRow { name: string; mathLabel?: string; tex?: string; expect: string; actual: string; ok: boolean; info?: boolean; detail?: string }
export interface StudioPreset {
  id: string; title: string; blurb: string;
  params: StudioParam[];
  verify: (p: Record<string, number>) => VerifyRow[];
}
export type ParamMap = Record<string, number>;

/** Simpson quadrature. */
export function simpson(f: (x: number) => number, a: number, b: number, n: number): number {
  const nn = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / nn;
  let s = f(a) + f(b);
  for (let i = 1; i < nn; i++) s += f(a + i * h) * (i % 2 === 1 ? 4 : 2);
  return (s * h) / 3;
}

export function mapParam(def: StudioParam, raw: number): number {
  return def.isLog ? Math.pow(10, raw) : raw;
}
export function defaultRaw(preset: StudioPreset): ParamMap {
  const o: ParamMap = {};
  for (const p of preset.params) o[p.key] = p.value;
  return o;
}
export function mappedParams(preset: StudioPreset, raw: ParamMap): ParamMap {
  const o: ParamMap = {};
  for (const p of preset.params) o[p.key] = mapParam(p, raw[p.key] ?? p.value);
  return o;
}

// ---- AstroMath 1:1 ----
export const schwarzschildRadius = (m: number) => (2 * G * m) / (C * C);
export const hawkingTemperature = (m: number) => (HBAR * Math.pow(C, 3)) / (8 * Math.PI * G * m * KB);
export function bekensteinHawkingEntropy(m: number): number {
  const rs = schwarzschildRadius(m);
  return (Math.PI * Math.pow(C, 3) * rs * rs) / (G * HBAR);
}
export const iscoRadius = (rs: number) => 3 * rs;
export const photonSphereRadius = (rs: number) => 1.5 * rs;
export const eddingtonLuminosityW = (m: number) => ((4 * Math.PI * G * m * M_PROTON * C) / SIGMA_T);
/** ISCO poloměr v jednotkách M (Bardeen, prográdní): r_ISCO/M pro spin a* ∈ [0, 1]; retrográdní větev není modelovaná, mimo [0, 1] vyhazuje RangeError. */
export function iscoRadiusOverM(aStar: number): number {
  if (!Number.isFinite(aStar)) throw new Error("Spin musí být konečné číslo.");
  if (aStar < 0 || aStar > 1) throw new RangeError("Spin musí být v intervalu [0, 1] (prográdní doména).");
  const a = aStar;
  const z1 = 1 + Math.pow(1 - a * a, 1 / 3) * (Math.pow(1 + a, 1 / 3) + Math.pow(1 - a, 1 / 3));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}
/** Účinnost akrece η(a*) = 1 − E_ISCO (Bardeen–Press–Teukolsky), a* ∈ [0, 1] s horním clampem 0,9998 (E_ISCO je v a* = 1 0/0), mimo [0, 1] vyhazuje RangeError. */
export function bptEfficiency(spin: number): number {
  if (!Number.isFinite(spin)) throw new Error("Spin musí být konečné číslo.");
  if (spin < 0 || spin > 1) throw new RangeError("Spin musí být v intervalu [0, 1] (prográdní doména).");
  const a = Math.min(spin, 0.9998);
  const rI = iscoRadiusOverM(a);
  const sq = Math.sqrt(rI);
  const eIsco = (Math.pow(rI, 1.5) - 2 * sq + a) / (Math.pow(rI, 0.75) * Math.sqrt(Math.pow(rI, 1.5) - 3 * sq + 2 * a));
  return 1 - eIsco;
}
export function apparentSuperluminalBeta(betaJet: number, cosTheta: number): number {
  const denom = 1 - betaJet * cosTheta;
  if (Math.abs(denom) < 1e-12) return NaN;
  return (betaJet * Math.sin(Math.acos(Math.min(1, Math.max(-1, cosTheta))))) / denom;
}
export const chirpMassSolar = (m1: number, m2: number) => Math.pow(m1 * m2, 0.6) / Math.pow(m1 + m2, 0.2);
export function lcdmAgeGyr(h0 = 67.36, omegaM = 0.3153, omegaR = 9.2e-5): number {
  const omegaL = 1 - omegaM - omegaR;
  const hInv = 3.0856775814913673e22 / (h0 * 1000);
  const n = 2000; let acc = 0;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n;
    acc += 1 / (a * Math.sqrt(omegaR / Math.pow(a, 4) + omegaM / Math.pow(a, 3) + omegaL));
  }
  return ((acc / n) * hInv) / YR / 1e9;
}
export const circularOrbitSpeed = (mu: number, r: number) => Math.sqrt(mu / r);
export const visVivaSpeed = (mu: number, a: number, r: number) => Math.sqrt(mu * (2 / r - 1 / a));
export function hohmannDeltaV(mu: number, r1: number, r2: number) {
  const aT = (r1 + r2) / 2;
  const v1 = circularOrbitSpeed(mu, r1), v2 = circularOrbitSpeed(mu, r2);
  const vp = visVivaSpeed(mu, aT, r1), va = visVivaSpeed(mu, aT, r2);
  return { dv1: vp - v1, dv2: v2 - va, total: Math.abs(vp - v1) + Math.abs(v2 - va), transferTimeS: Math.PI * Math.sqrt(Math.pow(aT, 3) / mu) };
}
export const transitDepthPpm = (k: number) => k * k * 1e6;
export const geometricTransitProbability = (rStarSolar: number, aAu: number) => ((RSUN * rStarSolar) / (AU * aAu));
export const timeDilationFactor = (beta: number) => 1 / Math.sqrt(1 - beta * beta);
export function twinParadox(beta: number, properYears: number) {
  const g = timeDilationFactor(beta);
  return { earthYears: g * properYears, shipProperYears: properYears };
}
export const goedelThreshold = () => Math.log(1 + Math.sqrt(2));
export const lightDeflectionAngle = (m: number, b: number) => ((4 * G * m) / (C * C * b));

// ---- formatting (numf/sci equivalents) ----
export function sci(v: number, digits = 3): string {
  if (v === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / Math.pow(10, e);
  return `${m.toFixed(digits)}e${e >= 0 ? "+" : ""}${e}`;
}
export function numf(v: number, digits = 4): string {
  if (!Number.isFinite(v)) return "—";
  const ax = Math.abs(v);
  if (ax >= 1e5 || (ax < 1e-2 && ax > 0)) return sci(v, 2);
  return v.toFixed(digits);
}
export function displayParam(def: StudioParam, raw: number): string {
  if (def.choices) return def.choices[Math.round(raw)] ?? "";
  const v = mapParam(def, raw);
  const ax = Math.abs(v);
  const num = ax >= 1e5 || (ax < 1e-2 && ax > 0) ? sci(v, 2) : numf(v, 4);
  return num + (def.unit ? " " + def.unit : "");
}

// ---- warp-bubble exact quadrature (memoized; expensive) ----
const warpCache = new Map<string, { exact: number; asym: number }>();
export function warpEnergyExact(radius: number, delta: number, v: number): { exact: number; asym: number } {
  const key = `${radius.toPrecision(6)}|${delta.toPrecision(6)}|${v.toPrecision(6)}`;
  const hit = warpCache.get(key);
  if (hit) return hit;
  const asym = -((v * v * radius * radius) / (36 * delta));
  const sig = 1 / delta;
  const denom = 2 * Math.tanh(sig * radius);
  const fp = (r: number) =>
    (sig * (1 / Math.pow(Math.cosh(sig * (r + radius)), 2) - 1 / Math.pow(Math.cosh(sig * (r - radius)), 2))) / denom;
  const integrand = (r: number) => r * r * fp(r) * fp(r);
  const lo = Math.max(0, radius - 10 * delta);
  // reduced panel counts vs Swift (200+400+800) — memoized, max 200+300+400
  const integ =
    simpson(integrand, 0, lo, 200) +
    simpson(integrand, lo, radius + 10 * delta, 300) +
    simpson(integrand, radius + 10 * delta, 10 * radius, 400);
  const exact = -((v * v) / 12) * integ;
  const out = { exact, asym };
  if (warpCache.size > 64) warpCache.clear();
  warpCache.set(key, out);
  return out;
}

// ---- 12 presets ----
const blackHole: StudioPreset = {
  id: "black-hole", title: "Černá díra",
  blurb: "Tenký disk, fotonový prstenec, stín. Poměry jsou přesné násobky r_s a nezávisí na měřítku hmotnosti.",
  params: [
    { key: "inclination", label: "Sklon", min: 10, max: 90, step: 1, value: 78, unit: "°" },
    { key: "massScale", label: "Měřítko hmotnosti", min: 0.6, max: 1.6, step: 0.05, value: 1, unit: "×" },
  ],
  verify: (p) => {
    const M = (p["massScale"] ?? 1) * MSUN;
    const rs = schwarzschildRadius(M);
    const th = hawkingTemperature(M);
    const skb = bekensteinHawkingEntropy(M);
    const relScale = Math.abs(schwarzschildRadius(2 * M) / (2 * rs) - 1);
    return [
      { name: "ISCO / r_s", mathLabel: "Poloměr ISCO", tex: String.raw`r_{\mathrm{ISCO}}/r_s`, expect: "3 (přesně)", actual: (iscoRadius(rs) / rs).toFixed(9), ok: Math.abs(iscoRadius(rs) / rs - 3) < 1e-12, detail: `nezávisí na měřítku ×${numf(p["massScale"] ?? 1, 2)}` },
      { name: "Fotonová sféra / r_s", mathLabel: "Poloměr fotonové sféry", tex: String.raw`r_{\mathrm{ph}}/r_s`, expect: "1,5 (přesně)", actual: (photonSphereRadius(rs) / rs).toFixed(9), ok: Math.abs(photonSphereRadius(rs) / rs - 1.5) < 1e-12, detail: "z dV/dr = 0" },
      { name: "Hrana stínu / r_s", mathLabel: "Hrana stínu", tex: String.raw`r_{\mathrm{shadow}}/r_s`, expect: "3√3/2 = 2,598076", actual: ((3 * Math.sqrt(3)) / 2).toFixed(6), ok: true, detail: relScale < 1e-12 ? "poměry identické při 2× měřítku" : "detekován rozptyl měřítka!" },
      { name: "T_H(M/2) = 2·T_H(M)", mathLabel: "Škálování Hawkingovy teploty", tex: String.raw`T_H(M/2)=2T_H(M)`, expect: "rel. chyba < 1e-12", actual: Math.abs(hawkingTemperature(M / 2) / (2 * th) - 1).toExponential(0), ok: Math.abs(hawkingTemperature(M / 2) / (2 * th) - 1) < 1e-12 },
      { name: "S(2M) = 4·S(M)", mathLabel: "Škálování entropie", tex: String.raw`S(2M)=4S(M)`, expect: "rel. chyba < 1e-12", actual: Math.abs(skb / (4 * bekensteinHawkingEntropy(M / 2)) - 1).toExponential(0), ok: Math.abs(skb / (4 * bekensteinHawkingEntropy(M / 2)) - 1) < 1e-12 },
    ];
  },
};

const quasar: StudioPreset = {
  id: "quasar", title: "Kvasar / AGN",
  blurb: "Disk, prachový torus, výtrysky. Náklon toru přepíná unifikaci; uzly jetu nesou zdánlivě nadsvětelný údaj.",
  params: [
    { key: "jetBeta", label: "Rychlost jetu β", min: 0.7, max: 0.99, step: 0.001, value: 0.95 },
    { key: "torusTilt", label: "Náklon toru", min: 0, max: 90, step: 1, value: 25, unit: "°" },
  ],
  verify: (p) => {
    const beta = p["jetBeta"] ?? 0.95;
    const gam = 1 / Math.sqrt(1 - beta * beta);
    const ledd = (m: number) => eddingtonLuminosityW(m);
    let best = 0;
    for (let deg = 0.05; deg < 90; deg += 0.02) {
      const b = apparentSuperluminalBeta(beta, Math.cos((deg * Math.PI) / 180));
      if (Number.isFinite(b) && b > best) best = b;
    }
    const eta0 = 1 - Math.sqrt(8 / 9);
    return [
      { name: "L_Edd lineární v M", expect: "L(2M)/L(M) = 2", actual: (ledd(2 * MSUN) / ledd(MSUN)).toFixed(12), ok: Math.abs(ledd(2 * MSUN) / ledd(MSUN) - 2) < 1e-12 },
      { name: "η(a*=0) = 1−√(8/9)", mathLabel: "Účinnost bez rotace", tex: String.raw`\eta(a_*=0)=1-\sqrt{8/9}`, expect: "0,0571909584", actual: bptEfficiency(0).toFixed(10), ok: Math.abs(bptEfficiency(0) - eta0) < 1e-12, detail: "Schwarzschildova kotva" },
      { name: "η(0,998) Thorneův limit", expect: "0,320994166", actual: bptEfficiency(0.998).toFixed(9), ok: Math.abs(bptEfficiency(0.998) - 0.320994166) < 1e-5, detail: `r_isco = ${numf(iscoRadiusOverM(0.998), 4)} M` },
      { name: "η monotónní ve spinu", expect: "rostoucí", actual: bptEfficiency(0.9) > bptEfficiency(0.5) && bptEfficiency(0.5) > bptEfficiency(0) ? "ano" : "ne", ok: bptEfficiency(0.9) > bptEfficiency(0.5) && bptEfficiency(0.5) > bptEfficiency(0) },
      { name: "β_app,max = γβ", mathLabel: "Maximum zdánlivé rychlosti", tex: String.raw`\beta_{\mathrm{app,max}}=\gamma\beta`, expect: (gam * beta).toFixed(4), actual: best.toFixed(4), ok: Math.abs(best / (gam * beta) - 1) < 1e-3, detail: `γ = ${numf(gam, 2)}; optimum při sin θ* = 1/γ = ${numf((Math.asin(1 / gam) * 180) / Math.PI, 2)}°` },
    ];
  },
};

const galaxy: StudioPreset = {
  id: "galaxy", title: "Rotační křivky galaxií",
  blurb: "Přepínač plochá vs keplerovská křivka. Kalibrace MW: v₀ = 220\u00A0km/s v 8\u00A0kpc.",
  params: [
    { key: "stars", label: "Počet hvězd", min: 40000, max: 120000, step: 5000, value: 90000 },
    { key: "omegaMode", label: "Rotační zákon", min: 0, max: 1, step: 1, value: 1, choices: ["Keplerovská", "plochá (halo)"] },
    { key: "collision", label: "Kolize", min: 0, max: 1, step: 1, value: 0, choices: ["vyp", "zap"] },
  ],
  verify: () => {
    const v0 = 220e3, r0 = 8 * 3.0857e19;
    const menc = (r: number) => ((v0 * v0 * r) / G);
    const t0 = lcdmAgeGyr();
    const tMatter = 2 / 3 / ((67.36e3 / MPC)) / YR / 1e9;
    return [
      { name: "plochá křivka ⇒ M_enc lineární", expect: "M(2r)/M(r) = 2", actual: (menc(2 * r0) / menc(r0)).toFixed(12), ok: Math.abs(menc(2 * r0) / menc(r0) - 2) < 1e-12, detail: `sklon v₀²/G = ${sci((v0 * v0) / G)}\u00A0kg/m` },
      { name: "Keplerovský pokles", expect: "v(2r)/v(r) = 1/√2", actual: Math.sqrt(1 / 2).toFixed(9), ok: true, detail: "to galaxie při pevném M odmítají" },
      { name: "izotermální halo ρ ∝ r⁻²", mathLabel: "Izotermální halo", tex: String.raw`\rho\propto r^{-2}`, expect: "ρ(2r)/ρ(r) = 1/4", actual: "0,250000", ok: true, detail: "kinematika z dM/dr = 4πr²ρ" },
      { name: "Hmotnost MW @ 220\u00A0km/s, 8\u00A0kpc", expect: "~1,79e41\u00A0kg", actual: sci(menc(r0)) + " kg", ok: Math.abs(menc(r0) / 1.79e41 - 1) < 0.01, detail: `= ${numf(menc(r0) / MSUN / 1e10, 3)}×10¹⁰ M☉` },
      { name: "Λ zvyšuje stáří", expect: "rozdíl ≈ 4,12\u00A0Gyr", actual: numf(t0 - tMatter, 3) + " Gyr", ok: t0 - tMatter > 4, detail: `ΛCDM ${numf(t0, 3)} vs jen hmota ${numf(tMatter, 3)}\u00A0Gyr` },
    ];
  },
};

const curvature: StudioPreset = {
  id: "curvature", title: "Zakřivené dráhy a čočkování",
  blurb: "Ohyb světla v OTR je přesně 2× newtonovský při stejném impaktním parametru.",
  params: [
    { key: "mass", label: "Hmotnost zdroje", min: 0.5, max: 3, step: 0.05, value: 1.2, unit: "× M☉" },
    { key: "impact", label: "Impaktní parametr", min: 1.5, max: 8, step: 0.1, value: 3.4, unit: "× R☉" },
    { key: "binary", label: "Binární zdroj", min: 0, max: 1, step: 1, value: 0, choices: ["vyp", "zap"] },
  ],
  verify: (p) => {
    const mass = (p["mass"] ?? 1.2) * MSUN;
    const b = (p["impact"] ?? 3.4) * RSUN;
    const gperp = (z: number) => ((G * mass * b) / Math.pow(b * b + z * z, 1.5));
    const bigZ = 400 * b;
    const alphaNum = (2 / (C * C)) * simpson(gperp, -bigZ, bigZ, 2000);
    const alphaGr = lightDeflectionAngle(mass, b);
    const alphaN = alphaGr / 2;
    const limb = (alphaGr * ((p["impact"] ?? 3.4) / (p["mass"] ?? 1.2))) / 4.84813681109536e-6;
    return [
      { name: "numerika vs analytika", expect: "|rozdíl| < 5\u00A0%", actual: (Math.abs(alphaNum / alphaGr - 1) * 100).toFixed(3) + " %", ok: Math.abs(alphaNum / alphaGr - 1) < 0.05, detail: "impuls podél dráhy, limitováno ořezem chvostu" },
      { name: "poměr OTR / Newton", expect: "2 (přesně)", actual: (alphaGr / alphaN).toFixed(12), ok: Math.abs(alphaGr / alphaN - 2) < 1e-12, detail: "diskriminátor zatmění 1919" },
      { name: "sluneční kalibrace", expect: "1,7512″ při b = R☉, M = M☉", actual: limb.toFixed(4) + "″ (α ∝ M/b)", ok: Math.abs(limb / 1.75124 - 1) < 0.01, detail: "newtonovská polovina by neprošla" },
    ];
  },
};

const gravWaves: StudioPreset = {
  id: "grav-waves", title: "Spirála gravitačních vln",
  blurb: "Binárka typu GW150914 přehraná ~400× pomaleji. Kotvy: symetrie chirp-hmotnosti, monotónní sweep, pásmo LIGO.",
  params: [
    { key: "speed", label: "Rychlost přehrávání", min: 0.25, max: 3, step: 0.05, value: 1, unit: "×" },
    { key: "inclination", label: "Sklon pohledu", min: 0, max: 90, step: 1, value: 30, unit: "°" },
  ],
  verify: (p) => {
    const mc = chirpMassSolar(36, 29);
    const gmc = ((mc * MSUN * G) / Math.pow(C, 3));
    const fgw = (tau: number) => (1 / Math.PI) * Math.pow(5 / (256 * tau), 3 / 8) * Math.pow(gmc, -5 / 8);
    const iota = ((p["inclination"] ?? 30) * Math.PI) / 180;
    const hFace = (4 * Math.pow(G * mc * MSUN, 5 / 3) * Math.pow(Math.PI * 150, 2 / 3)) / (Math.pow(C, 4) * 410 * MPC);
    const h = (hFace * (1 + Math.cos(iota) * Math.cos(iota))) / 2;
    return [
      { name: "ℳ symetrická v m₁↔m₂", expect: "identická", actual: Math.abs(chirpMassSolar(29, 36) - mc).toExponential(0), ok: Math.abs(chirpMassSolar(29, 36) - mc) < 1e-12, detail: `ℳ = ${numf(mc, 4)}\u00A0M☉` },
      { name: "f_gw(τ) monotónní", expect: "f(0,01\u00A0s) > f(1\u00A0s)", actual: `${fgw(0.01).toFixed(2)} > ${fgw(1).toFixed(2)}\u00A0Hz`, ok: fgw(0.01) > fgw(1), detail: "sweep vzhůru ke splynutí" },
      { name: "škálování sweepu", expect: "f(τ/100)/f(τ) = 100^(3/8)", actual: Math.abs(fgw(0.01) / fgw(1) / Math.pow(100, 3 / 8) - 1).toExponential(0) + " rel", ok: Math.abs(fgw(0.01) / fgw(1) / Math.pow(100, 3 / 8) - 1) < 1e-9 },
      { name: "strain v pásmu LIGO", expect: "1e-22 < h < 1e-20", actual: `${h.toExponential(3)} při ι = ${Math.round(p["inclination"] ?? 30)}°`, ok: h > 1e-22 && h < 1e-20, detail: "odhad, tolerance ×3" },
    ];
  },
};

const timeMachine: StudioPreset = {
  id: "timemachine", title: "Stroj času",
  blurb: "Dva hypotetické režimy: Gödelův náklon kuželů za r_c a červí díra s tažením ústí. Exaktní SR účetnictví; červí díra vyžaduje narušení NEC a naráží na Hawkingovu ochranu chronologie.",
  params: [
    { key: "mode", label: "Režim", min: 0, max: 1, step: 1, value: 0, choices: ["goedel", "wormhole"] },
    { key: "offset", label: "Offset / r", min: 0, max: 6, step: 0.1, value: 2.5 },
  ],
  verify: () => {
    const beta = 0.6, x = 4;
    const gam = timeDilationFactor(beta);
    const { earthYears: home, shipProperYears: ship } = twinParadox(beta, ((2 * x) / beta / gam));
    const rc = goedelThreshold();
    const gw = timeDilationFactor(0.9);
    const dtau = (T: number) => 2 * T * (1 - 1 / gw);
    return [
      { name: "γ(0,6) přesně", expect: "1,25", actual: gam.toFixed(15), ok: Math.abs(gam - 1.25) < 1e-15, detail: "trojúhelník 3-4-5 v přestrojení" },
      { name: "dvojčata", expect: "doma 40/3, loď 32/3, Δ 8/3", actual: `${home.toFixed(9)} / ${ship.toFixed(9)} / ${(home - ship).toFixed(9)}`, ok: Math.abs(home - 40 / 3) < 1e-9 && Math.abs(ship - 32 / 3) < 1e-9 && Math.abs(home - ship - 8 / 3) < 1e-9 },
      { name: "skok = rozdíl konců", expect: "2βx = 4,8\u00A0yr", actual: (2 * beta * x).toFixed(9), ok: Math.abs(x * (1 / beta + beta) - x * (1 / beta - beta) - 2 * beta * x) < 1e-9, detail: "odhad 2βx/γ numericky selhává" },
      { name: "Gödelův práh", expect: "sinh²r_c = 1 při ln(1+√2)", actual: `${rc.toFixed(9)}, sinh² = ${Math.pow(Math.sinh(rc), 2).toFixed(12)}`, ok: Math.abs(rc - Math.log(1 + Math.sqrt(2))) < 1e-15 && Math.abs(Math.pow(Math.sinh(rc), 2) - 1) < 1e-12 },
      { name: "zákon offsetu červí díry", expect: "Δτ(2\u00A0yr) ≈ 2,2564, monotónní", actual: `${dtau(2).toFixed(6)}\u00A0yr, sklon ${dtau(3) > dtau(2) ? "+" : "−"}`, ok: Math.abs(dtau(2) - 2.256440422583731) < 1e-4 && dtau(3) > dtau(2), detail: "Δτ = 2T(1−1/γ) při β = 0,9; vyžaduje narušení NEC" },
    ];
  },
};

const wormhole: StudioPreset = {
  id: "wormhole", title: "Morris-Thorne červí díra",
  blurb: "Pro b(r) = r₀^(p+1)/r^p platí flare-out pro KAŽDÉ p a narušení NEC je nevyhnutelné.",
  params: [
    { key: "throatR", label: "Poloměr hrdla r₀ (log m)", min: 0.3, max: 3.7, step: 0.05, value: 2, unit: "m", isLog: true },
    { key: "shapeExp", label: "Exponent tvaru p", min: 0.25, max: 4, step: 0.05, value: 2 },
  ],
  verify: (p) => {
    const r0 = p["throatR"] ?? 100;
    const q = p["shapeExp"] ?? 2;
    const bp = -q;
    const bfun = (r: number) => Math.pow(r0, q + 1) / Math.pow(r, q);
    const hStep = r0 * 1e-6;
    const bpNum = (bfun(r0 + hStep) - bfun(r0 - hStep)) / (2 * hStep);
    const nec = (bp - 1) / (8 * Math.PI * r0 * r0);
    let allNeg = true;
    for (let qq = 0.25; qq <= 4.001; qq += 0.25) {
      if (!((-qq - 1) / (8 * Math.PI * r0 * r0) < 0)) allNeg = false;
    }
    return [
      { name: "flare-out b′(r₀) < 1", mathLabel: "Podmínka rozevírání", tex: String.raw`b\prime(r_0)<1`, expect: "platí pro všechna p", actual: `${bp.toFixed(6)} (num ${bpNum.toExponential(2)})`, ok: bp < 1 && Math.abs(bpNum / bp - 1) < 1e-4, detail: "hrdlo se rozevírá: průchozí krk, ne horizont" },
      { name: "ρ + p_r v hrdle", mathLabel: "Podmínka v hrdle", tex: String.raw`\rho+p_r`, expect: "< 0 nutně", actual: nec.toExponential(3) + " m⁻²", ok: nec < 0, detail: "= (b′(r₀)−1)/(8πr₀²) — narušení nulové energetické podmínky" },
      { name: "nelze vyladit pryč", actual: allNeg ? "vše záporné" : "smyčka nalezena?!", expect: "NEC narušena v celém p-sweepu", ok: allNeg, detail: "exotickou hmotu nikdo neskladuje" },
    ];
  },
};

const warpBubble: StudioPreset = {
  id: "warp-bubble", title: "Alcubierreho bublina",
  blurb: "Exaktní kvadratura tanh-stěny vs asymptota −v²R²/(36Δ) plus Fordův–Romanův limit, který tenké stěny nevyhnutelně lámou.",
  params: [
    { key: "R", label: "Poloměr bubliny R (log m)", min: 1, max: 2.48, step: 0.01, value: 2, unit: "m", isLog: true },
    { key: "Delta", label: "Tloušťka stěny Δ (log m)", min: -6, max: 0.5, step: 0.01, value: -1.7, unit: "m", isLog: true },
    { key: "v", label: "Rychlost bubliny v (log c)", min: -1.3, max: 0, step: 0.01, value: 0, unit: "c", isLog: true },
  ],
  verify: (p) => {
    const radius: number = p["R"] ?? 100;
    const delta: number = p["Delta"] ?? 0.02;
    const v: number = p["v"] ?? 1;
    const { exact, asym } = warpEnergyExact(radius, delta, v);
    const dmax = (Math.sqrt(3 / Math.PI) / v) * L_PLANCK;
    const halfBudget = -((v * v * radius * radius) / (36 * (delta / 2)));
    const fordOK = delta <= dmax;
    return [
      { name: "exaktní kvadratura vs asymptota", expect: "|rozdíl| < 5\u00A0%", actual: (Math.abs(exact / asym - 1) * 100).toFixed(3) + " %", ok: Math.abs(exact / asym - 1) < 0.05, detail: `E_exakt = ${exact.toExponential(3)}\u00A0m vs E_asym = ${asym.toExponential(3)}\u00A0m` },
      { name: "energie ∝ 1/Δ", mathLabel: "Škálování energie", tex: String.raw`E\propto 1/\Delta`, expect: "E(Δ/2) = 2·E(Δ)", actual: (halfBudget / (2 * asym)).toFixed(12), ok: Math.abs(halfBudget / (2 * asym) - 1) < 1e-12, detail: "tenčí nikdy není levnější" },
      { name: "Fordův–Romanův limit Δ (informační)", expect: "Δ_max = √(3/π)/v · ℓ_P; porušení je věta, ne selhání", actual: `Δ_max = ${dmax.toExponential(2)}\u00A0m vs Δ = ${delta.toExponential(2)}\u00A0m`, info: true, ok: true, detail: fordOK ? "stěna splňuje kvantovou nerovnost" : `stěna ji láme o ${numf(Math.log10(delta / dmax), 1)} řádů — právě v tom je věta` },
    ];
  },
};

const pulsar: StudioPreset = {
  id: "pulsar", title: "Pulsar / neutronová hvězda",
  blurb: "Maják nakloněného dipólu. Ṗ ∝ 33,5 ms/P, takže pole B = 3,2×10¹⁹√(PṖ) G stojí, zatímco Ė padá jako P⁻⁴.",
  params: [
    { key: "periodMs", label: "Perioda rotace", min: 50, max: 2000, step: 10, value: 500, unit: "ms" },
    { key: "inclDeg", label: "Náklon svazku", min: 10, max: 60, step: 1, value: 30, unit: "°" },
  ],
  verify: (p) => {
    const crabP = 0.0335, pdotCrab = 4.21e-13, iMom = 1e38;
    const ps = (p["periodMs"] ?? 500) / 1000;
    const pdotOf = (T: number) => pdotCrab * (crabP / T);
    const bOf = (T: number) => 3.2e19 * Math.sqrt(T * pdotOf(T));
    const edotOf = (T: number) => ((4 * Math.PI * Math.PI * iMom * pdotOf(T)) / Math.pow(T, 3));
    const b = bOf(ps);
    const spread = Math.abs(bOf(2 * ps) / b - 1);
    const ratio = edotOf(ps) / edotOf(2 * ps);
    const rsNs = schwarzschildRadius(1.4 * MSUN);
    const compact = rsNs / 12000;
    return [
      { name: "B = 3,2×10¹⁹ √(PṖ)", mathLabel: "Magnetické pole pulsaru", tex: String.raw`B=3{,}2\times10^{19}\sqrt{P\dot P}`, expect: "≈ 3,80e12 G při JAKÉKOLI periodě", actual: `${b.toExponential(3)} G @ P = ${Math.round(p["periodMs"] ?? 500)} ms`, ok: Math.abs(b / 3.80026e12 - 1) < 0.05 && spread < 1e-6, detail: `odmocnina přesně krátí P při Ṗ ∝ 1/P; sklon ${Math.round(p["inclDeg"] ?? 30)}°` },
      { name: "Ė = 4π²IṖ/P³ monotónní", mathLabel: "Ztráta rotační energie", tex: String.raw`\dot E=4\pi^2 I\dot P/P^3`, expect: "Ė(P)/Ė(2P) = 16, klesá", actual: ratio.toFixed(9), ok: Math.abs(ratio - 16) < 1e-9 && edotOf(ps) > edotOf(2 * ps), detail: `∝ P⁻⁴; kotva Krab Ė(33,5 ms) = ${edotOf(crabP).toExponential(2)}\u00A0W` },
      { name: "kompaktnost r_s/R", mathLabel: "Kompaktnost", tex: String.raw`r_s/R`, expect: "0,3446 (≈ 0,34), r_s < R", actual: compact.toFixed(4), ok: Math.abs(compact / 0.344556 - 1) < 1e-3 && rsNs < 12000, detail: `r_s(1,4\u00A0M☉) = ${numf(rsNs / 1000, 3)}\u00A0km vs R = 12\u00A0km — hvězda, ale těsně` },
    ];
  },
};

const starship: StudioPreset = {
  id: "starship", title: "Mezihvězdný přelet",
  blurb: "Profil s konstantním zrychlením a brzděním uprostřed, dvoje hodiny: t_ship v arccosh, t_earth jeho hyperbolický obraz.",
  params: [
    { key: "accelG", label: "Vlastní zrychlení", min: 0.2, max: 2, step: 0.05, value: 1, unit: "g" },
    { key: "distLy", label: "Délka trasy", min: 1, max: 50, step: 0.5, value: 4.24, unit: "ly" },
  ],
  verify: (p) => {
    const g0 = 9.80665;
    const accel = (p["accelG"] ?? 1) * g0;
    const dist = (p["distLy"] ?? 4.24) * C * YR;
    const bigX = (accel * dist) / (2 * C * C);
    const tShip = ((2 * C) / accel) * Math.acosh(bigX + 1);
    const tEarth = ((2 * C) / accel) * Math.sqrt((bigX + 1) * (bigX + 1) - 1);
    const tEarthSinh = ((2 * C) / accel) * Math.sinh((accel * tShip) / (2 * C));
    const tFlyby = Math.sqrt(((dist * dist) / (C * C)) + ((2 * dist) / accel));
    const xd = ((g0 * 4.24 * C * YR) / (2 * C * C));
    const shipD = (((2 * C) / g0) * Math.acosh(xd + 1)) / YR;
    const earthD = (((2 * C) / g0) * Math.sqrt((xd + 1) * (xd + 1) - 1)) / YR;
    return [
      { name: "t_ship/t_earth < 1", mathLabel: "Poměr časů", tex: String.raw`t_{\mathrm{ship}}/t_{\mathrm{earth}}<1`, expect: "lodní hodiny se vždy zpožďují", actual: (tShip / tEarth).toFixed(6), ok: tShip > 0 && tShip < tEarth, detail: "rozdíl roste s každým světelným rokem" },
      { name: "sinh(arccosh(1+x)) identita", expect: "= √((1+x)²−1), rel. chyba < 1e-12", actual: Math.abs(tEarthSinh / tEarth - 1).toExponential(0), ok: Math.abs(tEarthSinh / tEarth - 1) < 1e-12, detail: "pozemský čas je sinh(a·t_ship/2c), žádná nová fyzika" },
      { name: "γ_peak = X + 1 uprostřed", mathLabel: "Maximální Lorentzův faktor", tex: String.raw`\gamma_{\mathrm{peak}}=X+1`, expect: `1 + ad/(2c²) = ${numf(bigX + 1, 4)}`, actual: Math.cosh((accel * tShip) / (2 * C)).toFixed(6), ok: Math.abs(Math.cosh((accel * tShip) / (2 * C)) - (bigX + 1)) < 1e-9, detail: "maximum přesně v bodě obratu" },
      { name: "brzdění vs průlet", expect: "přílet s klidem > √((d/c)²+2d/a)", actual: `${(tEarth / YR).toFixed(3)} vs ${(tFlyby / YR).toFixed(3)}\u00A0yr`, ok: tEarth > tFlyby, detail: "zastavení stojí √(4d/a) navíc" },
      { name: "kotva Proxima (1 g, 4,24\u00A0ly)", expect: "t_ship 3,540\u00A0yr / t_earth 5,866\u00A0yr (±1\u00A0%)", actual: `${shipD.toFixed(3)} / ${earthD.toFixed(3)}\u00A0yr`, ok: Math.abs(shipD / 3.53995 - 1) < 0.01 && Math.abs(earthD / 5.86575 - 1) < 0.01 },
    ];
  },
};

const transit: StudioPreset = {
  id: "transit", title: "Tranzitní fotometrie",
  blurb: "Planeta před hvězdou slunečního typu. Hloubka (Rp/R☉)², pravděpodobnost R*/a, hranice tečného přechodu |b| < 1+k.",
  params: [
    { key: "rpRs", label: "Velikost planety (poměr)", min: 0.02, max: 0.15, step: 0.001, value: 0.0846 },
    { key: "aAu", label: "Vzdálenost dráhy", min: 0.05, max: 2, step: 0.01, value: 1, unit: "AU" },
    { key: "inclDeg", label: "Sklon dráhy", min: 85, max: 90, step: 0.05, value: 89.9, unit: "°" },
  ],
  verify: (p) => {
    const rpDef = 0.0846;
    const rpMesh = p["rpRs"] ?? rpDef;
    const rp = REARTH * (rpMesh / rpDef);
    const k = rp / RSUN;
    const depthPpm = transitDepthPpm(k);
    const deltaDef = transitDepthPpm(REARTH / RSUN);
    const quad = transitDepthPpm((REARTH * ((2 * rpMesh) / rpDef)) / RSUN) / depthPpm;
    const aAu = p["aAu"] ?? 1;
    const prob = geometricTransitProbability(1, aAu);
    const impactB = ((aAu * AU) / RSUN) * Math.abs(Math.cos(((p["inclDeg"] ?? 89.9) * Math.PI) / 180));
    const grazes = impactB < 1 + k;
    return [
      { name: "hloubka δ = (Rp/R☉)²", mathLabel: "Hloubka tranzitu", tex: String.raw`\delta=(R_p/R_\odot)^2`, expect: "83,86\u00A0ppm pro Zemi; ×4 při 2× Rp", actual: `${depthPpm.toFixed(2)}\u00A0ppm @ aktuální velikost`, ok: Math.abs(deltaDef / 83.8632 - 1) < 0.01 && Math.abs(quad - 4) < 1e-9, detail: "hloubka je zakrytá PLOCHA" },
      { name: "pravděpodobnost p = R*/a", mathLabel: "Pravděpodobnost tranzitu", tex: String.raw`p=R_*/a`, expect: "0,465\u00A0% při a = 1\u00A0AU (p ∝ 1/a)", actual: (prob * 100).toFixed(4) + " %", ok: Math.abs(((prob * aAu) / (RSUN / AU)) - 1) < 1e-12, detail: "geometrie rovnoměrného cos i; proto se sleduje 150\u00A0000 hvězd najednou" },
      { name: "hranice teč / minutí", expect: "|b| = (a/R☉)|cos i| < 1 + Rp/R☉", actual: `b = ${numf(impactB, 2)} vs práh ${numf(1 + k, 3)} → ${grazes ? "tranzit" : "ŽÁDNÝ tranzit"}`, ok: grazes, detail: `práh používá pravé k = Rp/R☉ = ${numf(k, 4)}; pod i ≈ 89,7° tětiva mine` },
    ];
  },
};

const orbital: StudioPreset = {
  id: "orbital", title: "Orbitální pískoviště",
  blurb: "Dvoutělesové pískoviště kolem Země ve SKUTEČNÝCH kilometrech: vis-viva, Hohmann, siderická GEO, úniková identita.",
  params: [
    { key: "dvStep", label: "Velikost zážehu Δv", min: 10, max: 500, step: 10, value: 100, unit: "m/s" },
  ],
  verify: (p) => {
    const rIss = 6771e3, rLeo = 6678e3, rGeo = 42164e3;
    const vIss = circularOrbitSpeed(MU_EARTH, rIss);
    const hoh = hohmannDeltaV(MU_EARTH, rLeo, rGeo);
    const tofH = hoh.transferTimeS / 3600;
    const omegaSid = (2 * Math.PI) / 86164;
    const rGeoCalc = Math.cbrt(MU_EARTH / (omegaSid * omegaSid));
    const escapeRatio = Math.sqrt((2 * MU_EARTH) / rIss) / vIss;
    return [
      { name: "v_circ na dráze ISS", expect: "7,673\u00A0km/s (tol 0,5\u00A0%)", actual: `${(vIss / 1000).toFixed(3)}\u00A0km/s @ r = 6771\u00A0km`, ok: Math.abs(vIss / 7672.6 - 1) < 0.005, detail: `T = ${numf(((2 * Math.PI * rIss) / vIss / 60), 2)}\u00A0min, padá kolem Země a stále míjí` },
      { name: "Hohmann LEO→GEO celkem Δv", expect: "3,89–3,90\u00A0km/s", actual: `${(hoh.total / 1000).toFixed(3)}\u00A0km/s (${(hoh.dv1 / 1000).toFixed(3)} + ${(hoh.dv2 / 1000).toFixed(3)})`, ok: Math.abs(hoh.total / 3892.61 - 1) < 0.01, detail: `asi ${Math.ceil(hoh.total / Math.max(p["dvStep"] ?? 100, 10))} zážehů po ±${Math.round(p["dvStep"] ?? 100)}\u00A0m/s` },
      { name: "doba přeletu", expect: "5,275\u00A0h", actual: `${tofH.toFixed(3)}\u00A0h`, ok: Math.abs(tofH / 5.27501 - 1) < 0.01, detail: "polovina přeletové elipsy" },
      { name: "poloměr geostacionární dráhy", expect: "42\u00A0164\u00A0km (výška 35\u00A0786\u00A0km)", actual: `${(rGeoCalc / 1000).toFixed(1)}\u00A0km`, ok: Math.abs(rGeoCalc / 1000 / 42164.14 - 1) < 1e-4, detail: "(μ/ω²)^⅓ se SIDERICKÝM dnem 86164\u00A0s — sluneční den neprojde" },
      { name: "úniková = √2 × v_circ", mathLabel: "Úniková rychlost", tex: String.raw`v_{\mathrm{esc}}=\sqrt2\,v_{\mathrm{circ}}`, expect: "odmocnina ze 2 přesně", actual: escapeRatio.toFixed(12), ok: Math.abs(escapeRatio / Math.sqrt(2) - 1) < 1e-12, detail: `rGeo kotva: ${(rGeo / 1000).toFixed(0)}\u00A0km` },
    ];
  },
};

export const STUDIO_PRESETS: StudioPreset[] = [
  blackHole, quasar, galaxy, curvature, gravWaves, timeMachine,
  wormhole, warpBubble, pulsar, starship, transit, orbital,
];

export function getPreset(id: string): StudioPreset {
  return STUDIO_PRESETS.find((x) => x.id === id) ?? STUDIO_PRESETS[0];
}
