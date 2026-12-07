import { eddingtonLuminosityW } from "./compact";

function assertFinite(v: number, label: string): void {
  if (!Number.isFinite(v)) throw new Error(`${label} musí být konečné číslo.`);
}

/** Modul vzdálenosti: μ = m − M = 5·log10(d_pc) − 5 */
export function distanceModulus(distancePc: number): number {
  if (!Number.isFinite(distancePc) || distancePc <= 0) throw new Error("Vzdálenost musí být kladná.");
  return 5 * Math.log10(distancePc) - 5;
}

/** Vzdálenost z modulu: d = 10^((μ+5)/5) [pc] */
export function distanceFromModulus(mu: number): number {
  assertFinite(mu, "Modul vzdálenosti");
  return Math.pow(10, (mu + 5) / 5);
}

/** Zdánlivá magnituda: m = M + 5·log10(d) − 5 */
export function apparentMag(absMag: number, distancePc: number): number {
  assertFinite(absMag, "Absolutní magnituda");
  if (!Number.isFinite(distancePc) || distancePc <= 0) throw new Error("Vzdálenost musí být kladná.");
  return absMag + 5 * Math.log10(distancePc) - 5;
}

/** Absolutní magnituda: M = m − 5·log10(d) + 5 */
export function absoluteMag(appMag: number, distancePc: number): number {
  assertFinite(appMag, "Zdánlivá magnituda");
  if (!Number.isFinite(distancePc) || distancePc <= 0) throw new Error("Vzdálenost musí být kladná.");
  return appMag - 5 * Math.log10(distancePc) + 5;
}

/** Eddingtonova limita: L_edd [W] = 4πGM·m_p·c/σ_T; vrací i násobek L☉. */
export function eddingtonLuminosity(massKg: number): { watts: number; solar: number } {
  if (!Number.isFinite(massKg) || massKg <= 0) throw new Error("Hmotnost musí být kladná.");
  const watts = eddingtonLuminosityW(massKg);
  return { watts, solar: watts / 3.828e26 };
}
