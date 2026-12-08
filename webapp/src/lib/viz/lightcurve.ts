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

function med(a: number[]): number {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.floor(s.length / 2)] : 1;
}

function runsOf(idx: number[]): number[][] {
  const s = [...idx].sort((a, b) => a - b);
  const runs: number[][] = [];
  for (const i of s) {
    const last = runs[runs.length - 1];
    if (last && i - last[last.length - 1] === 1) last.push(i); else runs.push([i]);
  }
  return runs;
}

/** Detekce poklesů: práh od baseline mediánu, vyžaduje souvislé běhy ≥ 2 bodů. Vrací indexy. */
export function detectDips(data: LcPoint[], depth: number, k = 0.4): number[] {
  if (!data.length || !(depth > 0)) return [];
  const fluxes = data.map((p) => p.flux);
  const base = med(fluxes);
  const sigma = 1.4826 * med(fluxes.map((f) => Math.abs(f - base)));
  const drop = Math.min(Math.max(k * depth, 3 * sigma), 0.85 * depth);
  const thr = base - drop;
  const raw = data.flatMap((p, i) => (p.flux < thr ? [i] : []));
  return runsOf(raw).filter((run) => run.length >= 2).flat();
}

/** Fit hloubky: medián mimo tranzit − medián jádra tranzitu; okrajové body běhů se erodují ven. */
export function fitDepth(data: LcPoint[], dipIdx: number[]): { depth: number; baseline: number; inTransit: number } {
  const core = runsOf(dipIdx).flatMap((run) => (run.length >= 3 ? run.slice(1, -1) : run));
  const useSet = new Set(core.length ? core : dipIdx);
  const base = data.filter((_, i) => !useSet.has(i)).map((p) => p.flux);
  const intr = data.filter((_, i) => useSet.has(i)).map((p) => p.flux);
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
