/** Kerr / Schwarzschild geometry in geometric units G = c = 1, plus SI conversions.
 *  White-hole bounce timescales are labelled theoretical models, not observations. */

import { evaporationTimeSeconds, hawkingTemperature, schwarzschildRadius } from "./blackholes";
import { iscoRadiusOverM } from "./compact";

const G = 6.6743e-11;
const C = 299792458;
const MSUN = 1.98847e30;
const PLANCK_MASS = 2.176434e-8;
const PLANCK_TIME = 5.391247e-44;
const PC_M = 3.08567758149137e16;
const UAS_PER_RAD = 206264.80624709636 * 1e6;

export interface CompactPreset {
  id: string;
  name: string;
  massSolar: number;
  distancePc: number;
  publishedRingUas?: number;
  publishedRingNote?: string;
}

/** EHT published ring diameters, not a claim that the ring equals the critical curve. */
export const COMPACT_PRESETS: CompactPreset[] = [
  {
    id: "m87",
    name: "M87*",
    massSolar: 6.5e9,
    distancePc: 16.8e6,
    publishedRingUas: 42,
    publishedRingNote: "EHT 2019 ring diameter 42 ± 3 μas; mass (6.5 ± 0.7)×10^9 M☉; distance 16.8 Mpc.",
  },
  {
    id: "sgra",
    name: "Sgr A*",
    massSolar: 4.0e6,
    distancePc: 8277,
    publishedRingUas: 51.8,
    publishedRingNote: "EHT 2022 ring diameter 51.8 ± 2.3 μas; mass 4.0^{+1.1}_{-0.6}×10^6 M☉.",
  },
  { id: "solar", name: "1 M☉", massSolar: 1, distancePc: 10 },
  { id: "stellar", name: "10 M☉", massSolar: 10, distancePc: 1000 },
];

function assertSpin(spin: number): void {
  if (!Number.isFinite(spin) || spin < 0 || spin > 1) throw new RangeError("Spin a* must be in [0, 1].");
}

export function gravitationalRadiusM(massSolar: number): number {
  if (!(massSolar > 0)) throw new RangeError("Mass must be positive.");
  return (G * massSolar * MSUN) / (C * C);
}

export function outerHorizonOverM(spin: number): number {
  assertSpin(spin);
  return 1 + Math.sqrt(1 - spin * spin);
}

export function innerHorizonOverM(spin: number): number {
  assertSpin(spin);
  return 1 - Math.sqrt(1 - spin * spin);
}

/** Equatorial ergosphere radius r_E / M = 2. Polar ergosphere meets the horizon. */
export function ergosphereOverM(spin: number, theta = Math.PI / 2): number {
  assertSpin(spin);
  return 1 + Math.sqrt(1 - spin * spin * Math.cos(theta) ** 2);
}

/** Equatorial prograde photon orbit r_ph / M. */
export function photonOrbitOverM(spin: number): number {
  assertSpin(spin);
  return 2 * (1 + Math.cos((2 / 3) * Math.acos(-spin)));
}

export function kerrIscoOverM(spin: number): number {
  return iscoRadiusOverM(spin);
}

/** Schwarzschild critical impact parameter b_c = 3√3 GM/c², as an angular diameter. */
export function schwarzschildShadowUas(massSolar: number, distancePc: number): number {
  const gm = gravitationalRadiusM(massSolar);
  const diameterM = 2 * 3 * Math.sqrt(3) * gm;
  return (diameterM / (distancePc * PC_M)) * UAS_PER_RAD;
}

export function horizonRadiusKm(massSolar: number, spin: number): number {
  return (outerHorizonOverM(spin) * gravitationalRadiusM(massSolar)) / 1000;
}

export function hawkingKelvin(massSolar: number): number {
  return hawkingTemperature(massSolar * MSUN);
}

export function evaporationYears(massSolar: number): number {
  return evaporationTimeSeconds(massSolar * MSUN) / (365.25 * 86400);
}

/** Illustrative interior bounce clock τ = t_P (M / m_P)^2. A cartoon scaling, not a measurement. */
export function illustrativeBounceYears(massSolar: number): number {
  const massKg = massSolar * MSUN;
  const seconds = PLANCK_TIME * (massKg / PLANCK_MASS) ** 2;
  return seconds / (365.25 * 86400);
}

export function schwarzschildRadiusKm(massSolar: number): number {
  return schwarzschildRadius(massSolar * MSUN) / 1000;
}

export const MASS_SCALES = [
  { id: "planck", labelCs: "Planckova hmotnost", labelEn: "Planck mass", massSolar: PLANCK_MASS / MSUN },
  { id: "asteroid", labelCs: "10^12 kg", labelEn: "10^12 kg", massSolar: 1e12 / MSUN },
  { id: "earth", labelCs: "Země", labelEn: "Earth", massSolar: 5.97217e24 / MSUN },
  { id: "solar", labelCs: "1 M☉", labelEn: "1 M☉", massSolar: 1 },
  { id: "stellar", labelCs: "10 M☉", labelEn: "10 M☉", massSolar: 10 },
  { id: "sgr", labelCs: "Sgr A*", labelEn: "Sgr A*", massSolar: 4.0e6 },
  { id: "m87", labelCs: "M87*", labelEn: "M87*", massSolar: 6.5e9 },
] as const;
