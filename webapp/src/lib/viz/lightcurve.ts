// Světelná křivka tranzitu exoplanety: syntéza + detekce + fit.
export interface LcPoint { t: number; flux: number }

function hashRnd(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

/** Syntetická křivka: box-transit hloubky depth, periody period, trvání dur, gaussovský šum. */
export function synthLightCurve(
  n = 300, period = 40, depth = 0.02, dur = 5, noise = 0.003, seed = 5,
): LcPoint[] {
  const rnd = hashRnd(seed);
  const pts: LcPoint[] = [];
  for (let i = 0; i < n; i++) {
    const phase = i % period;
    const inTransit = phase < dur;
    // lichoběžníkový tranzit s náběhem
    let f = 1;
    if (inTransit) {
      const edge = Math.min(1, phase / 1.5, (dur - phase) / 1.5);
      f = 1 - depth * Math.max(0, Math.min(1, edge));
    }
    const gauss = (rnd() + rnd() + rnd() - 1.5) * 2 * noise;
    pts.push({ t: i, flux: f + gauss });
  }
  return pts;
}

/** Detekce poklesů: body pod prahem (1 - k*depth). Vrací indexy. */
export function detectDips(data: LcPoint[], depth: number, k = 0.4): number[] {
  const thr = 1 - depth * k;
  const out: number[] = [];
  data.forEach((p, i) => { if (p.flux < thr) out.push(i); });
  return out;
}

/** Fit hloubky: medián mimo tranzit − medián v tranzitu (robustní). */
export function fitDepth(data: LcPoint[], dipIdx: number[]): { depth: number; baseline: number; inTransit: number } {
  const dipSet = new Set(dipIdx);
  const base = data.filter((_, i) => !dipSet.has(i)).map((p) => p.flux).sort((a, b) => a - b);
  const intr = data.filter((_, i) => dipSet.has(i)).map((p) => p.flux).sort((a, b) => a - b);
  const med = (a: number[]) => (a.length ? a[Math.floor(a.length / 2)] : 1);
  const b = med(base), it = med(intr);
  return { depth: Math.max(0, b - it), baseline: b, inTransit: it };
}

/** Odhad periody z detekovaných dipů (medián rozestupů začátků shluků). */
export function estimatePeriod(dipIdx: number[]): number | null {
  if (dipIdx.length < 2) return null;
  const starts: number[] = [dipIdx[0]];
  for (let k = 1; k < dipIdx.length; k++) {
    if (dipIdx[k] - dipIdx[k - 1] > 2) starts.push(dipIdx[k]);
  }
  if (starts.length < 2) return null;
  const gaps = starts.slice(1).map((v, i) => v - starts[i]);
  gaps.sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}
