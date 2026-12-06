// Mini-kosmologie: škálový faktor a(t) integrací Friedmannovy rovnice (plochý vesmír).
export interface CosmoPoint { t: number; a: number }

/** H(a)/H0 pro plochý ΛCDM: sqrt(Ωm a^-3 + ΩΛ). */
export function hubbleRatio(a: number, om: number, ol: number): number {
  return Math.sqrt(om / (a * a * a) + ol);
}

/** Integruj da/dt = a·H(a), H0 = 1 (bezrozměrný čas), RK krok. a0=0.01 → a≈1. */
export function scaleFactor(om: number, ol: number, steps = 200, dt = 0.02): CosmoPoint[] {
  let a = 0.05;
  let t = 0;
  const out: CosmoPoint[] = [{ t, a }];
  for (let i = 1; i <= steps; i++) {
    const f = (x: number) => x * hubbleRatio(x, om, ol);
    const k1 = f(a);
    const k2 = f(a + (k1 * dt) / 2);
    const k3 = f(a + (k2 * dt) / 2);
    const k4 = f(a + k3 * dt);
    a = a + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    t += dt;
    out.push({ t: Math.round(t * 1000) / 1000, a: Math.round(a * 10000) / 10000 });
  }
  return out;
}

export interface CosmoPreset { name: string; om: number; ol: number; color: string }

export const COSMO_PRESETS: CosmoPreset[] = [
  { name: "ΛCDM (0.3 / 0.7)", om: 0.3, ol: 0.7, color: "var(--nm-accent)" },
  { name: "Hmota (1.0 / 0.0)", om: 1.0, ol: 0.0, color: "var(--nm-red)" },
  { name: "Prázdný (0.0 / 0.0)", om: 0.0, ol: 0.0, color: "var(--nm-muted)" },
  { name: "De Sitter (0.0 / 1.0)", om: 0.0, ol: 1.0, color: "var(--nm-violet)" },
];
