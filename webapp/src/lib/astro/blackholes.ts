// Port AstroMath.swift — černé díry (SI uvnitř, převody na kraji).
const G = 6.6743e-11;
const C = 299792458;
const HBAR = 1.0545718176461565e-34;
const KB = 1.380649e-23;
const WIEN_B = 2.897771955e-3;

function assertPositive(v: number, label: string): void {
  if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} musí být kladné číslo.`);
}

/** Schwarzschildův poloměr r_s = 2GM/c² [m]. */
export function schwarzschildRadius(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  return (2 * G * massKg) / (C * C);
}

/** Hawkingova teplota T_H = ħc³/(8πGMkB) [K]. */
export function hawkingTemperature(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  return (HBAR * Math.pow(C, 3)) / (8 * Math.PI * G * massKg * KB);
}

/** Bekensteinova–Hawkingova entropie S/kB = πc³r_s²/(Għ) [–]. */
export function bekensteinHawkingEntropy(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  const rs = schwarzschildRadius(massKg);
  return (Math.PI * Math.pow(C, 3) * rs * rs) / (G * HBAR);
}

/** Doba vypaření t = 5120πG²M³/(ħc⁴) [s]. */
export function evaporationTimeSeconds(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  return (5120 * Math.PI * Math.pow(G, 2) * Math.pow(massKg, 3)) / (HBAR * Math.pow(C, 4));
}

/** ISCO poloměr (Schwarzschild) = 3·r_s [m]. */
export function iscoRadius(rSchwarz: number): number {
  assertPositive(rSchwarz, "Schwarzschildův poloměr");
  return 3 * rSchwarz;
}

/** Fotonová sféra = 1.5·r_s [m]. */
export function photonSphereRadius(rSchwarz: number): number {
  assertPositive(rSchwarz, "Schwarzschildův poloměr");
  return 1.5 * rSchwarz;
}

/** Střední hustota uvnitř horizontu M/(4/3·π·r_s³) [kg/m³]. */
export function meanDensityInsideSchwarzschild(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  const rs = schwarzschildRadius(massKg);
  return massKg / ((4 / 3) * Math.PI * Math.pow(rs, 3));
}

/** Wienovo maximum λ_max = b/T [m]. */
export function wienPeakWavelength(tempK: number): number {
  assertPositive(tempK, "Teplota");
  return WIEN_B / tempK;
}
