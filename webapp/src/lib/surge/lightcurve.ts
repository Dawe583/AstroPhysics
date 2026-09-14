// FITS-lite: CSV svetelne krivky -> body + zakladni statistika.

export interface LightPoint {
  t: number;
  mag: number;
}

export interface LightStats {
  n: number;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  amplitude: number;
}

/** Parsuje CSV s hlavickou (time,mag nebo cas,mag). Oddelovac carka/strednik/tabulator. */
export function parseLightcurveCsv(text: string): LightPoint[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  if (lines.length === 0) return [];
  const split = (l: string): string[] => l.split(/[;,\t]/).map((s) => s.trim());
  let start = 0;
  const first = split(lines[0]).map((x) => Number(x.replace(",", ".")));
  if (first.length < 2 || !Number.isFinite(first[0]) || !Number.isFinite(first[1])) start = 1;
  const pts: LightPoint[] = [];
  for (let i = start; i < lines.length; i++) {
    const cells = split(lines[i]);
    if (cells.length < 2) continue;
    const t = Number(cells[0].replace(",", "."));
    const mag = Number(cells[1].replace(",", "."));
    if (Number.isFinite(t) && Number.isFinite(mag)) pts.push({ t, mag });
    if (pts.length >= 20000) break;
  }
  return pts.sort((a, b) => a.t - b.t);
}

function medianOf(sorted: number[]): number {
  if (sorted.length === 0) return Number.NaN;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Zakladni statistika svetelne krivky. */
export function lightStats(pts: LightPoint[]): LightStats | null {
  if (pts.length === 0) return null;
  const mags = pts.map((p) => p.mag).sort((a, b) => a - b);
  const mean = mags.reduce((a, b) => a + b, 0) / mags.length;
  const variance = mags.reduce((a, b) => a + (b - mean) * (b - mean), 0) / mags.length;
  return {
    n: mags.length,
    mean,
    median: medianOf(mags),
    std: Math.sqrt(variance),
    min: mags[0],
    max: mags[mags.length - 1],
    amplitude: mags[mags.length - 1] - mags[0],
  };
}

/** Ukazkovy dataset (CSV text) pro vyzkouseni bez souboru. */
export const SAMPLE_CSV = `time,mag
0.0,12.42
0.1,12.45
0.2,12.38
0.3,12.51
0.4,12.60
0.5,12.55
0.6,12.44
0.7,12.39
0.8,12.47
0.9,12.58
1.0,12.62`;
