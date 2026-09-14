// Magnitude / SNR kalkulacka: expozice, SNR, limitni magnituda.

export interface SnrInput {
  /** Jas objektu (mag) */
  mag: number;
  /** Limitni magnituda 1s expozice pri SNR=5 (mag) */
  m0: number;
  /** Expozice v sekundach */
  exposureS: number;
  /** Pocet snimku ke stackovani */
  frames: number;
  /** Vymirani atmosferou (mag) */
  extinctionMag: number;
}

export interface SnrResult {
  snr: number;
  stackedSnr: number;
  limitingMag: number;
  verdict: string;
}

/** Pouze Poissonův šum zdroje, bez pozadí, čtecího šumu a systematik. Pogsonuv zakon: pomer toku = 10^(0.4*(m0-m)). SNR ~ sqrt(toku * t) normovane na SNR=5 pri m0,t=1s. */
export function calcSnr(input: SnrInput): SnrResult {
  if (![input.mag, input.m0, input.exposureS, input.frames, input.extinctionMag].every(Number.isFinite) || input.exposureS <= 0 || !Number.isInteger(input.frames) || input.frames < 1 || input.extinctionMag < 0) {
    return { snr: Number.NaN, stackedSnr: Number.NaN, limitingMag: Number.NaN, verdict: "Zkontroluj vstupy: kladná expozice, celý počet snímků ≥ 1, extinkce ≥ 0." };
  }
  const effMag = input.mag + input.extinctionMag;
  const fluxRatio = Math.pow(10, 0.4 * (input.m0 - effMag));
  const snr = 5 * Math.sqrt(Math.max(fluxRatio * input.exposureS, 0));
  const stackedSnr = snr * Math.sqrt(Math.max(input.frames, 1));
  const limitingMag = input.m0 + 2.5 * Math.log10(input.exposureS * input.frames) - input.extinctionMag;
  let verdict: string;
  if (!Number.isFinite(snr)) verdict = "Zkontroluj vstupy.";
  else if (stackedSnr >= 50) verdict = "Vysoké modelové SNR; přesnost fotometrie závisí také na kalibraci.";
  else if (stackedSnr >= 10) verdict = "Dostatecny signal pro detekci a mereni.";
  else if (stackedSnr >= 5) verdict = "Hranicni detekce — pridej expozice.";
  else verdict = "Slaby signal — prodluz expozici nebo pridej snimky.";
  return { snr, stackedSnr, limitingMag, verdict };
}

/** Kolik sekund expozice je treba pro cilove SNR (jeden snimek). */
export function exposureForSnr(mag: number, m0: number, targetSnr: number, extinctionMag: number): number {
  if (![mag, m0, targetSnr, extinctionMag].every(Number.isFinite) || targetSnr <= 0 || extinctionMag < 0) return Number.NaN;
  const effMag = mag + extinctionMag;
  const fluxRatio = Math.pow(10, 0.4 * (m0 - effMag));
  if (fluxRatio <= 0) return Number.NaN;
  return Math.pow(targetSnr / 5, 2) / fluxRatio;
}
