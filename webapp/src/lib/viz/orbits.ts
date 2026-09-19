// Čisté výpočty pro orbitální simulátor (N-těles, 2D).
export interface Vec2 { x: number; y: number }
export interface BodyState { name: string; color: string; mass: number; pos: Vec2; vel: Vec2 }
export type Integrator = "euler" | "rk4";

export const G = 1;

export function accelOn(i: number, bodies: BodyState[]): Vec2 {
  const b = bodies[i];
  let ax = 0, ay = 0;
  for (let j = 0; j < bodies.length; j++) {
    if (j === i) continue;
    const o = bodies[j];
    const dx = o.pos.x - b.pos.x;
    const dy = o.pos.y - b.pos.y;
    const r2 = dx * dx + dy * dy + 1e-6;
    const r = Math.sqrt(r2);
    const a = (G * o.mass) / r2;
    ax += (a * dx) / r;
    ay += (a * dy) / r;
  }
  return { x: ax, y: ay };
}

function eulerStep(bodies: BodyState[], dt: number): BodyState[] {
  const acc = bodies.map((_, i) => accelOn(i, bodies));
  return bodies.map((b, i) => ({
    ...b,
    pos: { x: b.pos.x + b.vel.x * dt, y: b.pos.y + b.vel.y * dt },
    vel: { x: b.vel.x + acc[i].x * dt, y: b.vel.y + acc[i].y * dt },
  }));
}

function rk4Step(bodies: BodyState[], dt: number): BodyState[] {
  const n = bodies.length;
  // stav: pos + vel; derivace: dpos = vel, dvel = accel(pos)
  const p0 = bodies.map((b) => ({ ...b.pos }));
  const v0 = bodies.map((b) => ({ ...b.vel }));
  const masses = bodies.map((b) => b.mass);

  const accelFor = (pos: Vec2[]): Vec2[] =>
    pos.map((p, i) => {
      let ax = 0, ay = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const dx = pos[j].x - p.x;
        const dy = pos[j].y - p.y;
        const r2 = dx * dx + dy * dy + 1e-6;
        const r = Math.sqrt(r2);
        const a = (G * masses[j]) / r2;
        ax += (a * dx) / r;
        ay += (a * dy) / r;
      }
      return { x: ax, y: ay };
    });

  const k1v = accelFor(p0);
  const k1p = v0;
  const p1 = p0.map((p, i) => ({ x: p.x + (k1p[i].x * dt) / 2, y: p.y + (k1p[i].y * dt) / 2 }));
  const v1 = v0.map((v, i) => ({ x: v.x + (k1v[i].x * dt) / 2, y: v.y + (k1v[i].y * dt) / 2 }));
  const k2v = accelFor(p1);
  const k2p = v1;
  const p2 = p0.map((p, i) => ({ x: p.x + (k2p[i].x * dt) / 2, y: p.y + (k2p[i].y * dt) / 2 }));
  const v2 = v0.map((v, i) => ({ x: v.x + (k2v[i].x * dt) / 2, y: v.y + (k2v[i].y * dt) / 2 }));
  const k3v = accelFor(p2);
  const k3p = v2;
  const p3 = p0.map((p, i) => ({ x: p.x + k3p[i].x * dt, y: p.y + k3p[i].y * dt }));
  const v3 = v0.map((v, i) => ({ x: v.x + k3v[i].x * dt, y: v.y + k3v[i].y * dt }));
  const k4v = accelFor(p3);
  const k4p = v3;

  return bodies.map((b, i) => ({
    ...b,
    pos: {
      x: p0[i].x + (dt / 6) * (k1p[i].x + 2 * k2p[i].x + 2 * k3p[i].x + k4p[i].x),
      y: p0[i].y + (dt / 6) * (k1p[i].y + 2 * k2p[i].y + 2 * k3p[i].y + k4p[i].y),
    },
    vel: {
      x: v0[i].x + (dt / 6) * (k1v[i].x + 2 * k2v[i].x + 2 * k3v[i].x + k4v[i].x),
      y: v0[i].y + (dt / 6) * (k1v[i].y + 2 * k2v[i].y + 2 * k3v[i].y + k4v[i].y),
    },
  }));
}

export function stepBodies(bodies: BodyState[], dt: number, method: Integrator): BodyState[] {
  return method === "rk4" ? rk4Step(bodies, dt) : eulerStep(bodies, dt);
}

export function totalEnergy(bodies: BodyState[]): number {
  let ke = 0;
  for (const b of bodies) ke += 0.5 * b.mass * (b.vel.x ** 2 + b.vel.y ** 2);
  let pe = 0;
  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++) {
      const dx = bodies[j].pos.x - bodies[i].pos.x;
      const dy = bodies[j].pos.y - bodies[i].pos.y;
      const r = Math.sqrt(dx * dx + dy * dy + 1e-6);
      pe -= (G * bodies[i].mass * bodies[j].mass) / r;
    }
  return ke + pe;
}

export function totalAngularMomentum(bodies: BodyState[]): number {
  let L = 0;
  for (const b of bodies) L += b.mass * (b.pos.x * b.vel.y - b.pos.y * b.vel.x);
  return L;
}

/** Kruhová rychlost planety ve vzdálenosti r od centrální hmoty M. */
export function circularVelocity(M: number, r: number): number {
  return Math.sqrt((G * M) / r);
}

/** Počáteční stav: Slunce + planeta s danou excentricitou (aprox. úpravou rychlosti). */
export function presetSolar(ecc: number): BodyState[] {
  const M = 1000;
  const earth: BodyState = {
    name: "Země", color: "#3b82f6", mass: 1,
    pos: { x: 60, y: 0 },
    vel: { x: 0, y: circularVelocity(M, 60) * Math.sqrt(Math.max(0.05, 1 - ecc)) },
  };
  const mars: BodyState = {
    name: "Mars", color: "#ef4444", mass: 0.8,
    pos: { x: -95, y: 0 },
    vel: { x: 0, y: -circularVelocity(M, 95) * Math.sqrt(Math.max(0.05, 1 - ecc * 0.7)) },
  };
  return [
    { name: "Slunce", color: "#f59e0b", mass: M, pos: { x: 0, y: 0 }, vel: { x: 0, y: 0 } },
    earth, mars,
  ];
}

export function presetCustom(ecc: number): BodyState[] {
  const M = 1000;
  return [
    { name: "Hvězda", color: "#f59e0b", mass: M, pos: { x: 0, y: 0 }, vel: { x: 0, y: 0 } },
    {
      name: "Planeta b", color: "#8b5cf6", mass: 1.2,
      pos: { x: 45, y: 0 },
      vel: { x: 0, y: circularVelocity(M, 45) * Math.sqrt(Math.max(0.05, 1 - ecc)) },
    },
    {
      name: "Planeta c", color: "#a78bfa", mass: 0.5,
      pos: { x: 0, y: 110 },
      vel: { x: -circularVelocity(M, 110), y: 0 },
    },
  ];
}
