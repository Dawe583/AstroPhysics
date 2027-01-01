const H = 6.62607015e-34;
const C = 299792458;
const KB = 1.380649e-23;
const SIGMA = 5.670374419e-8;
const WIEN_B = 2.897771955e-3;

function assertPositive(v: number, label: string): void {
  if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} musí být kladná.`);
}

/** Planckova funkce B_λ(T) [W·sr⁻¹·m⁻³] pro vlnovou délku λ [m] a teplotu T [K]. */
export function planckRadiance(wavelengthM: number, tempK: number): number {
  assertPositive(wavelengthM, "Vlnová délka");
  assertPositive(tempK, "Teplota");
  const exponent = (H * C) / (wavelengthM * KB * tempK);
  if (exponent > 700) return 0;
  const c1 = (2 * H * C * C) / Math.pow(wavelengthM, 5);
  return c1 / (Math.exp(exponent) - 1);
}

/** Wienův zákon: λ_max [m] = b / T */
export function wienPeak(tempK: number): number {
  assertPositive(tempK, "Teplota");
  return WIEN_B / tempK;
}

/** Stefan–Boltzmann: F = σT⁴ [W·m⁻²] */
export function stefanBoltzmann(tempK: number): number {
  assertPositive(tempK, "Teplota");
  return SIGMA * Math.pow(tempK, 4);
}

/** Vzorkování Planckovy křivky pro graf: N bodů logaritmicky mezi min a max λ. */
export interface SpectrumPoint { wavelengthNm: number; radiance: number; }

export function sampleBlackbody(tempK: number, points = 120, minNm = 50, maxNm = 5000): SpectrumPoint[] {
  assertPositive(tempK, "Teplota");
  const out: SpectrumPoint[] = [];
  const lmin = Math.log(minNm);
  const lmax = Math.log(maxNm);
  for (let i = 0; i < points; i++) {
    const nm = Math.exp(lmin + ((lmax - lmin) * i) / (points - 1));
    out.push({ wavelengthNm: nm, radiance: planckRadiance(nm * 1e-9, tempK) });
  }
  return out;
}

/**
 * Fraction of an ideal blackbody's bolometric surface flux in [minNm,maxNm].
 * Uses the normalized Planck integral, 15/π⁴ ∫ x³/(exp(x)−1) dx,
 * where x = hc/(λ kT). It counts energy, not photons or detector response.
 * Wavelengths are in nm; 0 and +Infinity may denote the complete spectrum.
 * The omitted x > 80 tail is < 2e-30 of the bolometric flux.
 */
export function blackbodyBandFraction(tempK: number, minNm = 50, maxNm = 5000): number {
  assertPositive(tempK, "Teplota");
  if (!Number.isFinite(minNm) || minNm < 0 ||
      !(maxNm >= minNm)) throw new RangeError("Require 0 ≤ λ_min ≤ λ_max ≤ ∞ (nm)");
  if (minNm === maxNm) return 0;
  if (minNm === 0 && maxNm === Infinity) return 1;
  const c2NmK = H * C / KB * 1e9;
  const lo = c2NmK / (maxNm * tempK);
  const hi = Math.min(80, c2NmK / (minNm * tempK));
  if (lo >= hi) return 0;
  // Composite Simpson with |Δx| ≤ 0.02 and an even interval count.
  const n = 2 * Math.max(1, Math.ceil((hi - lo) / 0.04));
  const dx = (hi - lo) / n;
  const f = (x: number) => x === 0 ? 0 : x * x * x / Math.expm1(x);
  let sum = f(lo) + f(hi);
  for (let i = 1; i < n; i++) sum += (i % 2 === 0 ? 2 : 4) * f(lo + i * dx);
  return Math.max(0, Math.min(1, (15 / Math.PI ** 4) * sum * dx / 3));
}
