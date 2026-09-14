// Port AstroMath.swift — dráhy a rakety (SI uvnitř).
const MU_EARTH = 3.986004356509e14;

function assertPositive(v: number, label: string): void {
  if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} musí být kladné číslo.`);
}

export function getMuEarth(): number {
  return MU_EARTH;
}

/** Vis-viva rychlost v = √(μ(2/r − 1/a)) [m/s]. */
export function visVivaSpeed(mu: number, semiMajorM: number, radiusM: number): number {
  assertPositive(mu, "μ");
  assertPositive(semiMajorM, "Velká poloosa");
  assertPositive(radiusM, "Poloměr");
  return Math.sqrt(mu * (2 / radiusM - 1 / semiMajorM));
}

/** Kruhová rychlost v = √(μ/r) [m/s]. */
export function circularOrbitSpeed(mu: number, radiusM: number): number {
  assertPositive(mu, "μ");
  assertPositive(radiusM, "Poloměr");
  return Math.sqrt(mu / radiusM);
}

export interface HohmannResult {
  dv1: number;
  dv2: number;
  total: number;
  transferTimeS: number;
}

/** Hohmannův přenos mezi kruhovými drahami r1→r2: (dv1, dv2, total, TOF) [m/s, m/s, m/s, s]. */
export function hohmannDeltaV(mu: number, r1: number, r2: number): HohmannResult {
  assertPositive(mu, "μ");
  assertPositive(r1, "r1");
  assertPositive(r2, "r2");
  const aT = (r1 + r2) / 2;
  const v1 = circularOrbitSpeed(mu, r1);
  const v2 = circularOrbitSpeed(mu, r2);
  const vp = visVivaSpeed(mu, aT, r1);
  const va = visVivaSpeed(mu, aT, r2);
  const t = Math.PI * Math.sqrt(Math.pow(aT, 3) / mu);
  return { dv1: vp - v1, dv2: v2 - va, total: Math.abs(vp - v1) + Math.abs(v2 - va), transferTimeS: t };
}

/** Relativistický hmotnostní poměr R = exp(artanh(β)/v_e) [–]; vstupy v jednotkách c. */
export function relativisticRocketMassRatio(deltaVOverC: number, exhaustVOverC: number): number {
  if (!Number.isFinite(deltaVOverC) || !Number.isFinite(exhaustVOverC) || exhaustVOverC <= 0)
    throw new Error("Rychlosti musí být konečné, v_e > 0.");
  const atanh = 0.5 * Math.log((1 + deltaVOverC) / (1 - deltaVOverC));
  return Math.exp(atanh / exhaustVOverC);
}

/** Newtonovský hmotnostní poměr R = exp(β/v_e) [–]; vstupy v jednotkách c. */
export function newtonianRocketMassRatio(deltaVOverC: number, exhaustVOverC: number): number {
  if (!Number.isFinite(deltaVOverC) || !Number.isFinite(exhaustVOverC) || exhaustVOverC <= 0)
    throw new Error("Rychlosti musí být konečné, v_e > 0.");
  return Math.exp(deltaVOverC / exhaustVOverC);
}

export interface TwinResult {
  earthYears: number;
  shipYears: number;
}

/** Dvojčecí paradox: pozemský čas = γ·vlastní čas [roky]. */
export function twinParadox(beta: number, shipYears: number): TwinResult {
  if (!Number.isFinite(beta) || beta <= 0 || beta >= 1) throw new Error("β musí být v (0, 1).");
  if (!Number.isFinite(shipYears) || shipYears < 0) throw new Error("Vlastní čas musí být ≥ 0.");
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  return { earthYears: gamma * shipYears, shipYears };
}

/** Lorentzův faktor γ = 1/√(1−β²) [–]. */
export function timeDilationFactor(beta: number): number {
  if (!Number.isFinite(beta) || beta < 0 || beta >= 1) throw new Error("β musí být v [0, 1).");
  return 1 / Math.sqrt(1 - beta * beta);
}
