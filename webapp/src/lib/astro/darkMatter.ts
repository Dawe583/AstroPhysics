/** Galaxy rotation curves, halo profiles, Einstein rings and published SI limits.
 *  Illustrative models only — not a fit to a named galaxy or a new exclusion. */

const G_SI = 6.6743e-11;
const C = 299792458;
const MSUN = 1.98847e30;
const MPC_M = 3.08567758149137e22;
const ARCSEC_PER_RAD = 206264.80624709636;

/** G in kpc (km/s)^2 / M_sun. */
export const G_ASTRO = 4.3009172706e-6;

export type HaloKind = "nfw" | "burkert" | "einasto";

export interface DiskParams {
  massSolar: number;
  scaleKpc: number;
}

export interface BulgeParams {
  massSolar: number;
  scaleKpc: number;
}

export interface HaloParams {
  kind: HaloKind;
  rhoScale: number;
  scaleKpc: number;
  einastoN: number;
}

function assertPositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${label} must be positive.`);
}

function assertNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${label} must be non-negative.`);
}

/** Modified Bessel I0 (Abramowitz & Stegun 9.8.1 / 9.8.2). */
export function besselI0(x: number): number {
  const ax = Math.abs(x);
  if (ax < 3.75) {
    const y = (x / 3.75) ** 2;
    return 1 + y * (3.5156229 + y * (3.0899424 + y * (1.2067492 + y * (0.2659732 + y * (0.0360768 + y * 0.0045813)))));
  }
  const y = 3.75 / ax;
  return (Math.exp(ax) / Math.sqrt(ax)) * (0.39894228 + y * (0.01328592 + y * (0.00225319 + y * (-0.00157565 + y * (0.00916281 + y * (-0.02057706 + y * (0.02635537 + y * (-0.01647633 + y * 0.00392377))))))));
}

/** Modified Bessel I1. */
export function besselI1(x: number): number {
  const ax = Math.abs(x);
  let ans: number;
  if (ax < 3.75) {
    const y = (x / 3.75) ** 2;
    ans = ax * (0.5 + y * (0.87890594 + y * (0.51498869 + y * (0.15084934 + y * (0.02658733 + y * (0.00301532 + y * 0.00032411))))));
  } else {
    const y = 3.75 / ax;
    ans = (Math.exp(ax) / Math.sqrt(ax)) * (0.39894228 + y * (-0.03988024 + y * (-0.00362018 + y * (0.00163801 + y * (-0.01031555 + y * (0.02282967 + y * (-0.02895312 + y * (0.01787654 - y * 0.00420059))))))));
  }
  return x < 0 ? -ans : ans;
}

/** Modified Bessel K0. */
export function besselK0(x: number): number {
  if (!(x > 0)) throw new RangeError("K0 requires x > 0.");
  if (x <= 2) {
    const y = (x * x) / 4;
    return -Math.log(x / 2) * besselI0(x) + (-0.57721566 + y * (0.42278420 + y * (0.23069756 + y * (0.03488590 + y * (0.00262698 + y * (0.00010750 + y * 0.00000740))))));
  }
  const y = 2 / x;
  return (Math.exp(-x) / Math.sqrt(x)) * (1.25331414 + y * (-0.07832358 + y * (0.02189568 + y * (-0.01062446 + y * (0.00587872 + y * (-0.00251540 + y * 0.00053208))))));
}

/** Modified Bessel K1. */
export function besselK1(x: number): number {
  if (!(x > 0)) throw new RangeError("K1 requires x > 0.");
  if (x <= 2) {
    const y = (x * x) / 4;
    return Math.log(x / 2) * besselI1(x) + (1 / x) * (1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 + y * (-0.01919402 + y * (-0.00110404 - y * 0.00004686))))));
  }
  const y = 2 / x;
  return (Math.exp(-x) / Math.sqrt(x)) * (1.25331414 + y * (0.23498619 + y * (-0.03655620 + y * (0.01504268 + y * (-0.00780353 + y * (0.00325614 - y * 0.00068245))))));
}

/** Freeman exponential-disk circular speed [km/s] at radius r [kpc]. */
export function diskVelocityKms(rKpc: number, disk: DiskParams): number {
  assertNonNegative(rKpc, "radius");
  assertPositive(disk.massSolar, "disk mass");
  assertPositive(disk.scaleKpc, "disk scale");
  if (rKpc === 0) return 0;
  const sigma0 = disk.massSolar / (2 * Math.PI * disk.scaleKpc * disk.scaleKpc);
  const y = rKpc / (2 * disk.scaleKpc);
  const kernel = besselI0(y) * besselK0(y) - besselI1(y) * besselK1(y);
  const v2 = 4 * Math.PI * G_ASTRO * sigma0 * disk.scaleKpc * y * y * kernel;
  return Math.sqrt(Math.max(v2, 0));
}

/** Hernquist bulge circular speed [km/s]. */
export function bulgeVelocityKms(rKpc: number, bulge: BulgeParams): number {
  assertNonNegative(rKpc, "radius");
  assertPositive(bulge.massSolar, "bulge mass");
  assertPositive(bulge.scaleKpc, "bulge scale");
  if (rKpc === 0) return 0;
  const enclosed = bulge.massSolar * (rKpc * rKpc) / ((rKpc + bulge.scaleKpc) ** 2);
  return Math.sqrt((G_ASTRO * enclosed) / rKpc);
}

export function nfwEnclosedMass(rKpc: number, rhoS: number, rs: number): number {
  assertNonNegative(rKpc, "radius");
  assertPositive(rhoS, "rho_s");
  assertPositive(rs, "r_s");
  const x = rKpc / rs;
  return 4 * Math.PI * rhoS * rs ** 3 * (Math.log(1 + x) - x / (1 + x));
}

export function burkertEnclosedMass(rKpc: number, rho0: number, r0: number): number {
  assertNonNegative(rKpc, "radius");
  assertPositive(rho0, "rho_0");
  assertPositive(r0, "r_0");
  const x = rKpc / r0;
  return Math.PI * rho0 * r0 ** 3 * (Math.log(1 + x * x) + 2 * Math.log(1 + x) - 2 * Math.atan(x));
}

/** Einasto shape parameter d_n (Retana-Montenegro et al. 2012 approximation). */
export function einastoDn(n: number): number {
  assertPositive(n, "Einasto n");
  return 3 * n - 1 / 3 + 0.0079 / n;
}

export function einastoDensity(rKpc: number, rhoS: number, rs: number, n: number): number {
  assertNonNegative(rKpc, "radius");
  const dn = einastoDn(n);
  return rhoS * Math.exp(-dn * ((rKpc / rs) ** (1 / n) - 1));
}

export function einastoEnclosedMass(rKpc: number, rhoS: number, rs: number, n: number, steps = 256): number {
  assertNonNegative(rKpc, "radius");
  assertPositive(rhoS, "rho_s");
  assertPositive(rs, "r_s");
  if (rKpc === 0) return 0;
  const h = rKpc / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const r = i * h;
    const weight = i === 0 || i === steps ? 1 : i % 2 === 0 ? 2 : 4;
    sum += weight * einastoDensity(r, rhoS, rs, n) * r * r;
  }
  return (4 * Math.PI * h * sum) / 3;
}

export function haloEnclosedMass(rKpc: number, halo: HaloParams): number {
  if (halo.kind === "nfw") return nfwEnclosedMass(rKpc, halo.rhoScale, halo.scaleKpc);
  if (halo.kind === "burkert") return burkertEnclosedMass(rKpc, halo.rhoScale, halo.scaleKpc);
  return einastoEnclosedMass(rKpc, halo.rhoScale, halo.scaleKpc, halo.einastoN);
}

export function haloVelocityKms(rKpc: number, halo: HaloParams): number {
  if (rKpc === 0) return 0;
  return Math.sqrt((G_ASTRO * haloEnclosedMass(rKpc, halo)) / rKpc);
}

export function baryonicVelocityKms(rKpc: number, disk: DiskParams, bulge: BulgeParams): number {
  const vd = diskVelocityKms(rKpc, disk);
  const vb = bulgeVelocityKms(rKpc, bulge);
  return Math.hypot(vd, vb);
}

export function totalVelocityKms(rKpc: number, disk: DiskParams, bulge: BulgeParams, halo: HaloParams): number {
  return Math.hypot(baryonicVelocityKms(rKpc, disk, bulge), haloVelocityKms(rKpc, halo));
}

export interface RotationSample {
  rKpc: number;
  baryonic: number;
  halo: number;
  total: number;
}

export function sampleRotationCurve(
  disk: DiskParams,
  bulge: BulgeParams,
  halo: HaloParams,
  rMaxKpc = 30,
  samples = 61,
): RotationSample[] {
  const out: RotationSample[] = [];
  for (let i = 0; i < samples; i++) {
    const rKpc = (rMaxKpc * i) / (samples - 1);
    out.push({
      rKpc,
      baryonic: baryonicVelocityKms(rKpc, disk, bulge),
      halo: haloVelocityKms(rKpc, halo),
      total: totalVelocityKms(rKpc, disk, bulge, halo),
    });
  }
  return out;
}

/** Point-mass Einstein radius [arcsec]. Distances in Mpc. */
export function einsteinRadiusArcsec(massSolar: number, dlMpc: number, dsMpc: number): number {
  assertPositive(massSolar, "lens mass");
  assertPositive(dlMpc, "D_l");
  assertPositive(dsMpc, "D_s");
  if (!(dsMpc > dlMpc)) throw new RangeError("Source distance must exceed lens distance.");
  const dls = dsMpc - dlMpc;
  const theta = Math.sqrt(((4 * G_SI * massSolar * MSUN) / (C * C)) * ((dls * MPC_M) / ((dlMpc * MPC_M) * (dsMpc * MPC_M))));
  return theta * ARCSEC_PER_RAD;
}

/** Published 90% CL spin-independent minima already stored in recent-results.json. */
export const PUBLISHED_SI_LIMITS = [
  { id: "lz-wimp-limit", experiment: "LZ", massGeV: 40, sigmaCm2: 2.2e-48, source: "arXiv:2410.17036" },
  { id: "xenonnt-wimp-limit", experiment: "XENONnT", massGeV: 30, sigmaCm2: 1.7e-47, source: "arXiv:2502.18005" },
  { id: "pandax-40", experiment: "PandaX-4T", massGeV: 40, sigmaCm2: 1.6e-47, source: "arXiv:2408.00664" },
  { id: "pandax-3", experiment: "PandaX-4T", massGeV: 3, sigmaCm2: 1.1e-43, source: "arXiv:2507.11930" },
] as const;

export function nearestPublishedLimit(massGeV: number) {
  return PUBLISHED_SI_LIMITS.reduce((best, row) =>
    Math.abs(Math.log(row.massGeV) - Math.log(massGeV)) < Math.abs(Math.log(best.massGeV) - Math.log(massGeV)) ? row : best,
  );
}
