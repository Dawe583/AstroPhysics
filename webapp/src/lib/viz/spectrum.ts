// Planckův zákon + spektrální čáry.
const H = 6.62607015e-34;
const C = 299792458;
const KB = 1.380649e-23;

/** Planck B(λ,T) v relativních jednotkách, λ v nm. */
export function planck(nm: number, T: number): number {
  const lam = nm * 1e-9;
  const x = (H * C) / (lam * KB * T);
  if (x > 60) return 0;
  const num = 2 * H * C * C;
  return num / (Math.pow(lam, 5) * (Math.exp(x) - 1));
}

export interface SpecLine { name: string; nm: number; kind: "emission" | "absorption"; strength: number }

export const SPEC_LINES: SpecLine[] = [
  { name: "H-α", nm: 656.3, kind: "absorption", strength: 0.55 },
  { name: "H-β", nm: 486.1, kind: "absorption", strength: 0.4 },
  { name: "Ca II K", nm: 393.4, kind: "absorption", strength: 0.5 },
  { name: "Na I D", nm: 589.0, kind: "absorption", strength: 0.35 },
  { name: "O III", nm: 500.7, kind: "emission", strength: 0.5 },
];

export interface SpecPoint { nm: number; intensity: number }

/** Spektrum 350–750 nm: Planck (norm.) + gaussovské čáry. Emise přidává, absorpce ubírá. */
export function synthSpectrum(T: number, lines: SpecLine[], n = 240): SpecPoint[] {
  const nms: number[] = Array.from({ length: n }, (_, i) => 350 + (i * 400) / (n - 1));
  const raw = nms.map((nm) => planck(nm, T));
  const peak = Math.max(...raw, 1e-30);
  return nms.map((nm, i) => {
    const base = raw[i] / peak;
    let mod = 0;
    for (const L of lines) {
      const g = Math.exp(-((nm - L.nm) ** 2) / (2 * 2.2 ** 2));
      mod += (L.kind === "emission" ? 1 : -1) * L.strength * g * (L.kind === "emission" ? 0.8 : base);
    }
    return { nm: Math.round(nm * 10) / 10, intensity: Math.max(0, base + mod) };
  });
}

/** Wienův posun: λmax v nm. */
export function wienPeakNm(T: number): number {
  return 2897770 / T;
}
