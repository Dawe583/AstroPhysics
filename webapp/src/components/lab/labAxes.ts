import type { LightPoint } from "@/lib/surge/lightcurve";
import type { SpectrumPoint } from "@/lib/astro/spectra";

type Tick = { at: number; label: string };
type Axis = { ticks: Tick[]; origin?: number };
export type LabProjection = {
  points: { x: number; y: number }[];
  x: Axis;
  y: Axis;
};

/** Short axis labels only; a readout never uses this rounding. */
function compact(n: number) {
  const value = Number(n.toPrecision(5));
  return String(value).length <= 8 ? String(value) : n.toExponential(1);
}

function linear(lo: number, hi: number) {
  if (lo === hi) return { at: () => 50, ticks: [{ at: 50, label: compact(lo) }] };
  // Rescale before subtracting opposite-sign values whose difference would overflow.
  const scale = Number.isFinite(hi - lo) ? 1 : 2;
  const span = hi / scale - lo / scale;
  const at = (n: number) => ((n / scale - lo / scale) / span) * 100;
  const ticks = [0, 25, 50, 75, 100].map(at => ({
    at, label: compact(lo * (1 - at / 100) + hi * (at / 100)),
  }));
  if (new Set(ticks.map(t => t.label)).size === ticks.length) return { at, ticks };
  // A short exposure at a large Julian date would otherwise print five identical dates.
  return { at, origin: lo, ticks: ticks.map(t => ({ at: t.at, label: compact(span * (t.at / 100)) })) };
}

/** Time is numeric; smaller (brighter) magnitudes sit higher on the page. */
export function observations(data: readonly LightPoint[]): LabProjection {
  const times = data.map(p => p.t);
  const mags = data.map(p => p.mag);
  const x = linear(Math.min(...times), Math.max(...times));
  const y = linear(Math.min(...mags), Math.max(...mags));
  return { x, y, points: data.map(p => ({ x: x.at(p.t), y: y.at(p.mag) })) };
}

/** Plot the existing positive Planck samples, not a second run of the model. */
export function spectrum(data: readonly SpectrumPoint[]): LabProjection {
  const logs = data.map(p => Math.log10(p.radiance));
  const low = Math.floor(Math.min(...logs));
  const high = Math.ceil(Math.max(...logs));
  const step = Math.max(1, Math.ceil((high - low) / 5));
  const bottom = high - step * Math.ceil((high - low) / step);
  const y = (log: number) => 100 * (high - log) / (high - bottom);
  const x = (nm: number) => Math.max(0, Math.min(100, 50 * Math.log10(nm / 50)));
  const powers: Tick[] = [];
  for (let exponent = high; exponent >= bottom; exponent -= step) {
    powers.push({ at: y(exponent), label: String(exponent) });
  }
  return {
    x: { ticks: [50, 100, 200, 500, 1000, 2000, 5000].map(n => ({ at: x(n), label: String(n) })) },
    y: { ticks: powers },
    points: data.map((p, i) => ({ x: x(p.wavelengthNm), y: y(logs[i]) })),
  };
}
