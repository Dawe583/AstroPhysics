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
