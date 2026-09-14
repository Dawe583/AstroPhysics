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

/** Pogsonuv zakon: pomer toku = 2.512^(m0-m). SNR ~ sqrt(toku * t) normovane na SNR=5 pri m0,t=1s. */
export function calcSnr(input: SnrInput): SnrResult {
  const effMag = input.mag + input.extinctionMag;
  const fluxRatio = Math.pow(2.512, input.m0 - effMag);
  const snr = 5 * Math.sqrt(Math.max(fluxRatio * input.exposureS, 0));
  const stackedSnr = snr * Math.sqrt(Math.max(input.frames, 1));
  const limitingMag = input.m0 + 2.5 * Math.log10(Math.max(input.exposureS, 1e-6)) - input.extinctionMag;
  let verdict: string;
  if (!Number.isFinite(snr)) verdict = "Zkontroluj vstupy.";
  else if (stackedSnr >= 50) verdict = "Vyborny signal — vhodne i pro fotometrii.";
  else if (stackedSnr >= 10) verdict = "Dostatecny signal pro detekci a mereni.";
  else if (stackedSnr >= 5) verdict = "Hranicni detekce — pridej expozice.";
  else verdict = "Slaby signal — prodluz expozici nebo pridej snimky.";
  return { snr, stackedSnr, limitingMag, verdict };
}

/** Kolik sekund expozice je treba pro cilove SNR (jeden snimek). */
export function exposureForSnr(mag: number, m0: number, targetSnr: number, extinctionMag: number): number {
  const effMag = mag + extinctionMag;
  const fluxRatio = Math.pow(2.512, m0 - effMag);
  if (fluxRatio <= 0) return Number.NaN;
  return Math.pow(targetSnr / 5, 2) / fluxRatio;
}
