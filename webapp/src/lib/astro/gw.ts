// Port AstroMath.swift — gravitační vlny (SI uvnitř).
const G = 6.6743e-11;
const C = 299792458;
const MSUN = 1.98847e30;
const PC = 3.0856775814913673e16;

/** Chirp mass ℳ = (m1·m2)^0.6/(m1+m2)^0.2 [M☉]. Symetrická v m1↔m2. */
export function chirpMassSolar(m1Solar: number, m2Solar: number): number {
  if (!Number.isFinite(m1Solar) || m1Solar <= 0) throw new Error("m1 musí být kladná.");
  if (!Number.isFinite(m2Solar) || m2Solar <= 0) throw new Error("m2 musí být kladná.");
  return Math.pow(m1Solar * m2Solar, 0.6) / Math.pow(m1Solar + m2Solar, 0.2);
}

/** Odhad strainu h = 4(Gℳc)^5/3·(πf)^2/3/(c⁴·D) [–]. Default GW150914: 36+29 M☉, 150 Hz. */
export function gwStrainEstimate(distanceMpc: number, m1Solar = 36, m2Solar = 29, freqHz = 150): number {
  if (!Number.isFinite(distanceMpc) || distanceMpc <= 0) throw new Error("Vzdálenost musí být kladná.");
  const mc = chirpMassSolar(m1Solar, m2Solar) * MSUN;
  const d = distanceMpc * 1e6 * PC;
  return ((4 * Math.pow(G * mc, 5 / 3) * Math.pow(Math.PI * freqHz, 2 / 3)) / (Math.pow(C, 4) * d));
}

/** Alias dle Swift jména. */
export const gw150914StrainEstimate = gwStrainEstimate;

/** Čas do splynutí τ = 5/256·c⁵·a⁴/(G³·m²·μ) [s]. */
export function inspiralTimeSeconds(m1Kg: number, m2Kg: number, separationM: number): number {
  for (const [v, l] of [[m1Kg, "m1"], [m2Kg, "m2"], [separationM, "Separace"]] as const) {
    if (!Number.isFinite(v) || v <= 0) throw new Error(`${l} musí být kladná.`);
  }
  const m = m1Kg + m2Kg;
  const mu = (m1Kg * m2Kg) / m;
  return (((5 / 256) * Math.pow(C, 5) * Math.pow(separationM, 4)) / (Math.pow(G, 3) * m * m * mu));
}

/** Hulse–Taylor Ṗb pro dvojitý pulzar (m1=1.441, m2=1.387 M☉, e=0.617, Pb=7.75 h) [s/s]. Měřeno −2.4025e-12. */
export function hulseTaylorPdot(): number {
  const m1 = 1.441;
  const m2 = 1.387;
  const e = 0.617;
  const pb = 7.75 * 3600;
  const mc = chirpMassSolar(m1, m2) * MSUN;
  const fe = Math.pow(1 - e * e, -3.5) * (1 + (73 / 24) * e * e + (37 / 96) * Math.pow(e, 4));
  return (
    (-(192 * Math.PI) / 5) *
    Math.pow(((2 * Math.PI * G * mc) / (Math.pow(C, 3) * pb)), 5 / 3) *
    fe
  );
}
