// Port AstroMath.swift — exoplanety (SI uvnitř).
const G = 6.6743e-11;
const MSUN = 1.98847e30;
const MEARTH = 5.97217e24;
const RSUN = 6.957e8;
const AU = 1.495978707e11;
const SIDEREAL_DAY = 86164.0905;

/** Hloubka tranzitu δ = (Rp/R*)²·1e6 [ppm]. */
export function transitDepthPpm(rpOverRstar: number): number {
  if (!Number.isFinite(rpOverRstar) || rpOverRstar <= 0) throw new Error("Rp/R* musí být kladné.");
  return Math.pow(rpOverRstar, 2) * 1e6;
}

/** Amplituda radiální rychlosti K = (2π/P)^⅓·G^⅓·mp/ms^⅔ [m/s]. */
export function radialVelocityAmplitude(planetMassEarth: number, starMassSolar: number, periodDays: number): number {
  for (const [v, l] of [[planetMassEarth, "Hmotnost planety"], [starMassSolar, "Hmotnost hvězdy"], [periodDays, "Perioda"]] as const) {
    if (!Number.isFinite(v) || v <= 0) throw new Error(`${l} musí být kladná.`);
  }
  const mp = planetMassEarth * MEARTH;
  const ms = starMassSolar * MSUN;
  const p = periodDays * SIDEREAL_DAY;
  return (Math.pow((2 * Math.PI) / p, 1 / 3) * Math.pow(G, 1 / 3) * mp) / Math.pow(ms, 2 / 3);
}

/** Geometrická pravděpodobnost tranzitu p = Rstar/a [–]. */
export function geometricTransitProbability(starRadiusSolar: number, semiMajorAU: number): number {
  if (!Number.isFinite(starRadiusSolar) || starRadiusSolar <= 0) throw new Error("Poloměr hvězdy musí být kladný.");
  if (!Number.isFinite(semiMajorAU) || semiMajorAU <= 0) throw new Error("Velká poloosa musí být kladná.");
  return (RSUN * starRadiusSolar) / (AU * semiMajorAU);
}

/** Vnitřní okraj obyvatelné zóny (Kopparapu, runaway greenhouse) [AU]. */
export function kopparapuHZInner(luminositySolar: number, teffStar = 5780): number {
  if (!Number.isFinite(luminositySolar) || luminositySolar <= 0) throw new Error("Zářivost musí být kladná.");
  const ts = teffStar - 5780;
  const seff = 1.107 - 1.332e-4 * ts - 1.58e-8 * ts * ts;
  return Math.sqrt(luminositySolar / seff);
}

/** Vnější okraj obyvatelné zóny (Kopparapu, maximum greenhouse) [AU]. */
export function kopparapuHZOuter(luminositySolar: number, teffStar = 5780): number {
  if (!Number.isFinite(luminositySolar) || luminositySolar <= 0) throw new Error("Zářivost musí být kladná.");
  const ts = teffStar - 5780;
  const seff = 0.356 + 6.171e-5 * ts + 1.698e-9 * ts * ts;
  return Math.sqrt(luminositySolar / seff);
}

/** Poloosa z 3. Keplerova zákona a = (GM·P²/4π²)^⅓ [m]. */
export function semiMajorFromPeriod(periodDays: number, starMassSolar: number): number {
  if (!Number.isFinite(periodDays) || periodDays <= 0) throw new Error("Perioda musí být kladná.");
  if (!Number.isFinite(starMassSolar) || starMassSolar <= 0) throw new Error("Hmotnost hvězdy musí být kladná.");
  const p = periodDays * SIDEREAL_DAY;
  return Math.cbrt(((G * starMassSolar * MSUN * p * p) / (4 * Math.PI * Math.PI)));
}

const C_LIGHT = 299792458;

/** Dopplerovsky posunutá vlnová délka λ = λ₀·√((1+β)/(1−β)) [m]; β = v/c, kladné = vzdalování. */
export function dopplerWavelength(restM: number, velocityMps: number): number {
  if (!Number.isFinite(restM) || restM <= 0) throw new Error("Vlnová délka musí být kladná.");
  if (!Number.isFinite(velocityMps)) throw new Error("Rychlost musí být číslo.");
  const beta = velocityMps / C_LIGHT;
  if (Math.abs(beta) >= 1) throw new Error("Rychlost musí být menší než c.");
  return restM * Math.sqrt((1 + beta) / (1 - beta));
}

/** Rudý posuv z vlnových délek z = λ_obs/λ_rest − 1 [–]. */
export function redshiftFromWavelength(restM: number, observedM: number): number {
  if (!Number.isFinite(restM) || restM <= 0) throw new Error("Klidová vlnová délka musí být kladná.");
  if (!Number.isFinite(observedM) || observedM <= 0) throw new Error("Pozorovaná vlnová délka musí být kladná.");
  return observedM / restM - 1;
}

/** Relativistická radiální rychlost z rudého posuvu v = c·((1+z)²−1)/((1+z)²+1) [m/s]. */
export function radialVelocityFromRedshift(redshift: number): number {
  if (!Number.isFinite(redshift) || redshift <= -1) throw new Error("Rudý posuv musí být větší než −1.");
  const u = Math.pow(1 + redshift, 2);
  return (C_LIGHT * (u - 1)) / (u + 1);
}

/** Vlnová délka pro rudý posuv λ = λ₀·(1+z) [m]. */
export function wavelengthFromRedshift(restM: number, redshift: number): number {
  if (!Number.isFinite(restM) || restM <= 0) throw new Error("Klidová vlnová délka musí být kladná.");
  if (!Number.isFinite(redshift) || redshift <= -1) throw new Error("Rudý posuv musí být větší než −1.");
  return restM * (1 + redshift);
}
