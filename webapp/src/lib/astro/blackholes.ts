// Port AstroMath.swift — černé díry (SI uvnitř, převody na kraji).
const G = 6.6743e-11;
const C = 299792458;
const HBAR = 1.0545718176461565e-34;
const KB = 1.380649e-23;
const WIEN_B = 2.897771955e-3;

function assertPositive(v: number, label: string): void {
  if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} musí být kladné číslo.`);
}

/** Schwarzschildův poloměr r_s = 2GM/c² [m]. */
export function schwarzschildRadius(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  return (2 * G * massKg) / (C * C);
}

/** Hawkingova teplota T_H = ħc³/(8πGMkB) [K]. */
export function hawkingTemperature(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  return (HBAR * Math.pow(C, 3)) / (8 * Math.PI * G * massKg * KB);
}

/** Bekensteinova–Hawkingova entropie S/kB = πc³r_s²/(Għ) [–]. */
export function bekensteinHawkingEntropy(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  const rs = schwarzschildRadius(massKg);
  return (Math.PI * Math.pow(C, 3) * rs * rs) / (G * HBAR);
}

/** Doba vypaření t = 5120πG²M³/(ħc⁴) [s]. */
export function evaporationTimeSeconds(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  return (5120 * Math.PI * Math.pow(G, 2) * Math.pow(massKg, 3)) / (HBAR * Math.pow(C, 4));
}

/** ISCO poloměr (Schwarzschild) = 3·r_s [m]. */
export function iscoRadius(rSchwarz: number): number {
  assertPositive(rSchwarz, "Schwarzschildův poloměr");
  return 3 * rSchwarz;
}

/** Fotonová sféra = 1.5·r_s [m]. */
export function photonSphereRadius(rSchwarz: number): number {
  assertPositive(rSchwarz, "Schwarzschildův poloměr");
  return 1.5 * rSchwarz;
}

/** Střední hustota uvnitř horizontu M/(4/3·π·r_s³) [kg/m³]. */
export function meanDensityInsideSchwarzschild(massKg: number): number {
  assertPositive(massKg, "Hmotnost");
  const rs = schwarzschildRadius(massKg);
  return massKg / ((4 / 3) * Math.PI * Math.pow(rs, 3));
}

/** Wienovo maximum λ_max = b/T [m]. */
export function wienPeakWavelength(tempK: number): number {
  assertPositive(tempK, "Teplota");
  return WIEN_B / tempK;
}

/**
 * Exact Schwarzschild photon scattering from infinity back to infinity.
 * Input is the turning radius r₀/(GM/c²), not the asymptotic impact parameter.
 * Returns b/(GM/c²) and total deflection in radians (not reduced modulo 2π).
 *
 * The physical scattering domain is r₀>3; this numerical implementation
 * requires r₀≥3.00001 to stay away from the divergent critical orbit.
 * See Bisnovatyi-Kogan & Tsupko, arXiv:0803.2468, Eq. (5), (7), (11).
 * No spin, finite-distance corrections, plasma, or lens-image geometry.
 */
export function schwarzschildScatteringDeflection(closestApproachOverRg: number): {
  impactParameterOverRg: number;
  deflectionRadians: number;
} {
  const r0 = closestApproachOverRg;
  if (!Number.isFinite(r0) || r0 < 3.00001) {
    throw new RangeError("Scattering solver requires finite r₀/(GM/c²) ≥ 3.00001");
  }
  const p = 1 / r0;
  // u = r₀/r = 1−t² regularizes the integrable turning-point singularity.
  // Subtract the zero-mass integrand analytically, and divide by p before
  // integration. This retains precision even when the deflection is tiny.
  const integrand = (t: number) => {
    const t2 = t * t;
    const u = 1 - t2;
    const q0 = 1 + u;
    // Factored q = (1−2p)(1+u)−2p u², stable near t=0 and r₀≈3.
    const q = 2 * ((r0 - 3) / r0) + (6 * p - 1) * t2 - 2 * p * t2 * t2;
    const s = Math.sqrt(q);
    const s0 = Math.sqrt(q0);
    return 2 * (1 + u + u * u) / (s * s0 * (s + s0));
  };
  const simpson = (a: number, b: number, fa: number, fm: number, fb: number) =>
    (b - a) * (fa + 4 * fm + fb) / 6;
  function adaptive(a: number, b: number, fa: number, fm: number, fb: number,
                    coarse: number, tolerance: number, depth: number): number {
    const m = (a + b) / 2;
    const fl = integrand((a + m) / 2);
    const fr = integrand((m + b) / 2);
    const left = simpson(a, m, fa, fl, fm), right = simpson(m, b, fm, fr, fb);
    const delta = left + right - coarse;
    if (Math.abs(delta) <= 15 * tolerance) return left + right + delta / 15;
    if (depth <= 0) throw new RangeError("Schwarzschild scattering integral did not converge");
    return adaptive(a, m, fa, fl, fm, left, tolerance / 2, depth - 1) +
      adaptive(m, b, fm, fr, fb, right, tolerance / 2, depth - 1);
  }
  const fa = integrand(0), fm = integrand(0.5), fb = integrand(1);
  const integral = adaptive(0, 1, fa, fm, fb, simpson(0, 1, fa, fm, fb), 1e-11, 24);
  return { impactParameterOverRg: r0 / Math.sqrt(1 - 2 * p), deflectionRadians: 4 * p * integral };
}
