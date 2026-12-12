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

export const LIGHTCURVE_LIMIT = 20_000;

export interface LightcurveImport {
  points: LightPoint[];
  invalidRows: number;
  firstInvalidLine: number | null;
  overLimit: number;
}

function measurement(cell: string): number {
  // Number("") would turn a missing observation into a real zero.
  const value = cell.trim().replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) return NaN;
  return Number(value);
}

/** Two columns. Infer the delimiter once, from the header or first valid measurement. */
export function analyzeLightcurveCsv(text: string): LightcurveImport {
  const result: LightcurveImport = { points: [], invalidRows: 0, firstInvalidLine: null, overLimit: 0 };
  let delimiter: string | undefined;
  const lines = text.split(/\r\n?|\n/);
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    // Split before trimming: an initial or final tab may delimit an empty cell.
    const separator = delimiter ?? (line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",");
    const cells = line.split(separator, 3);
    if (cells.length === 2) {
      if (!delimiter && !result.invalidRows && /^(?:time|čas|cas|t)$/i.test(cells[0].trim())
          && /^(?:mag|magnitude|magnituda)$/i.test(cells[1].trim())) {
        delimiter = separator;
        continue;
      }
      const t = measurement(cells[0]);
      const mag = measurement(cells[1]);
      if (Number.isFinite(t) && Number.isFinite(mag)) {
        delimiter = separator;
        if (result.points.length < LIGHTCURVE_LIMIT) result.points.push({ t, mag });
        else result.overLimit++;
        continue;
      }
    }
    result.invalidRows++;
    result.firstInvalidLine ??= index + 1;
  }
  result.points.sort((a, b) => a.t - b.t);
  return result;
}

export function parseLightcurveCsv(text: string): LightPoint[] {
  return analyzeLightcurveCsv(text).points;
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

/** Exportuje stejné body a statistiky, které používá graf. */
export function lightcurveReadme(pts: LightPoint[], stats: LightStats, matchesSample: boolean): string {
  const source = matchesSample ? "Vestavěná vzorová data." : "CSV z editoru světelné křivky.";
  const rows = pts.map(({ t, mag }) => `${t},${mag}`);

  return [
    "# Světelná křivka · podklady k reprodukci",
    "",
    `Zdroj: ${source} Čas je v jednotkách zdrojových dat, magnituda v mag.`,
    "CSV obsahuje zpracované body seřazené podle času.",
    "",
    "## Postup",
    "",
    "1. Otevři Laboratoř → Analýza dat → CSV → graf + statistika.",
    "2. Vlož obsah níže uvedeného bloku CSV do pole „CSV data světelné křivky“.",
    "3. Porovnej graf a hodnoty v tabulce. Nižší magnituda znamená jasnější objekt.",
    "",
    "## Výsledky",
    "",
    "| Veličina | Hodnota |",
    "| --- | ---: |",
    `| Počet bodů | ${stats.n} |`,
    `| Průměr | ${stats.mean.toFixed(3)} mag |`,
    `| Medián | ${stats.median.toFixed(3)} mag |`,
    `| Směrodatná odchylka | ${stats.std.toFixed(3)} mag |`,
    `| Minimum | ${stats.min.toFixed(2)} mag |`,
    `| Maximum | ${stats.max.toFixed(2)} mag |`,
    `| Amplituda | ${stats.amplitude.toFixed(3)} mag |`,
    "",
    String.raw`Směrodatná odchylka je populační: $\sigma=\sqrt{\frac{1}{N}\sum_{i=1}^{N}(m_i-\bar{m})^2}$.`,
    "",
    "## CSV",
    "",
    "```csv",
    "time,mag",
    ...rows,
    "```",
    "",
  ].join("\n");
}
