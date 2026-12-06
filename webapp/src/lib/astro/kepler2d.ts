export interface Vec2 {
  x: number;
  y: number;
}

export type ConicKind = "circular" | "elliptical" | "parabolic" | "hyperbolic";

export interface Elements2D {
  mu: number;
  a: number;
  e: number;
  p: number;
  h: number;
  energy: number;
  r: number;
  rp: number;
  ra: number;
  periodS: number | null;
  nu: number;
  kind: ConicKind;
  periapsisDir: Vec2;
}

/** Z počátečního stavu (poloha, rychlost) spočítá elementy dráhy ve 2D; mu = GM [m³/s²]. */
export function elementsOf(position: Vec2, velocity: Vec2, mu: number): Elements2D {
  const r = Math.hypot(position.x, position.y);
  if (!(r > 0) || !(mu > 0)) throw new Error("Neplatný stav nebo gravitační parametr.");
  const v2 = velocity.x * velocity.x + velocity.y * velocity.y;
  const h = position.x * velocity.y - position.y * velocity.x;
  const energy = v2 / 2 - mu / r;
  const a = Math.abs(energy) < 1e-12 ? Infinity : -mu / (2 * energy);
  const rv = position.x * velocity.x + position.y * velocity.y;
  const base = v2 - mu / r;
  const ex = (base * position.x - rv * velocity.x) / mu;
  const ey = (base * position.y - rv * velocity.y) / mu;
  const e = Math.hypot(ex, ey);
  const p = (h * h) / mu;
  const rp = p / (1 + e);
  const ra = e < 1 ? p / (1 - e) : Infinity;
  const periodS = e < 1 && Number.isFinite(a) ? 2 * Math.PI * Math.sqrt(Math.pow(a, 3) / mu) : null;
  const rawNu = Math.atan2(position.y, position.x) - Math.atan2(ey, ex);
  const nu = Math.atan2(Math.sin(rawNu), Math.cos(rawNu));
  const kind: ConicKind =
    e < 1e-6 ? "circular" : energy < -1e-12 ? "elliptical" : energy <= 1e-12 ? "parabolic" : "hyperbolic";
  const dirLen = Math.hypot(ex, ey);
  const periapsisDir: Vec2 =
    dirLen > 1e-12 ? { x: ex / dirLen, y: ey / dirLen } : { x: position.x / r, y: position.y / r };
  return { mu, a, e, p, h, energy, r, rp, ra, periodS, nu, kind, periapsisDir };
}

/** Vis-viva: v = √(μ(2/r − 1/a)); pro parabolu je 1/a = 0. */
export function speedAtRadius(mu: number, a: number, r: number): number {
  return Math.sqrt(mu * (2 / r - (Number.isFinite(a) ? 1 / a : 0)));
}

/** Vzorky kuželosečky v metrech (fokus v počátku), omezené na r ≤ rMax. */
export function sampleConic(el: Elements2D, rMax: number, samples = 361): Vec2[] {
  const angle = Math.atan2(el.periapsisDir.y, el.periapsisDir.x);
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const retro = el.h < 0;
  const rotate = (p: Vec2): Vec2 => {
    const x = p.x * cosA - p.y * sinA;
    const y = p.x * sinA + p.y * cosA;
    return { x, y: retro ? -y : y };
  };
  const points: Vec2[] = [];
  const fullLoop = el.e < 1 && el.ra <= rMax;
  if (fullLoop) {
    for (let i = 0; i < samples; i += 1) {
      const nu = (2 * Math.PI * i) / samples;
      const rr = el.p / (1 + el.e * Math.cos(nu));
      points.push(rotate({ x: rr * Math.cos(nu), y: rr * Math.sin(nu) }));
    }
    return points;
  }
  const cosNu = el.e > 1e-12 ? (el.p / rMax - 1) / el.e : -1;
  const nuMax = Math.acos(Math.max(-1, Math.min(1, cosNu)));
  for (let i = 0; i <= samples; i += 1) {
    const nu = -nuMax + (2 * nuMax * i) / samples;
    const rr = el.p / (1 + el.e * Math.cos(nu));
    if (!(rr > 0) || rr > rMax) continue;
    points.push(rotate({ x: rr * Math.cos(nu), y: rr * Math.sin(nu) }));
  }
  return points;
}
