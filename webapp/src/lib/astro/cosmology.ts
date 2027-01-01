const C = 299792458; // m/s
const MPC_M = 3.08567758149137e22; // m

function assertPositive(v: number, label: string): void {
  if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} musí být kladné číslo.`);
}

/** Hubbleův zákon (lineární, malé z): d [Mpc] = c·z / H0. H0 v km/s/Mpc. */
export function hubbleDistanceMpc(z: number, h0 = 70): number {
  if (!Number.isFinite(z) || z < 0) throw new Error("Rudý posuv z musí být ≥ 0.");
  assertPositive(h0, "Hubbleova konstanta");
  const h0si = (h0 * 1000) / MPC_M; // s^-1
  return ((C * z) / h0si / MPC_M);
}

/** Inverzní Hubble: z = H0·d / c, d v Mpc. */
export function hubbleRedshift(distanceMpc: number, h0 = 70): number {
  assertPositive(distanceMpc, "Vzdálenost");
  assertPositive(h0, "Hubbleova konstanta");
  const h0si = (h0 * 1000) / MPC_M;
  return (h0si * distanceMpc * MPC_M) / C;
}

/** Expanzní funkce plochého ΛCDM: E(z) = √(Ωm(1+z)³ + ΩΛ) */
export function expansionE(z: number, omegaM = 0.315, omegaL = 0.685): number {
  return Math.sqrt(omegaM * Math.pow(1 + z, 3) + omegaL);
}

// Integrate on a uniform grid in x = log(1 + z). A uniform grid in z
// undersamples the low-redshift contribution when the upper limit is large.
function integrateRedshift(z: number, omegaM: number, omegaL: number, time: boolean): number {
  if (z === 0) return 0;
  const xmax = Math.log1p(z);
  if (omegaM === 0 && omegaL > 0) return (time ? xmax : z) / Math.sqrt(omegaL);
  const N = 1000;
  const dx = xmax / N;
  let sum = 0;
  for (let i = 0; i <= N; i++) {
    const x = i * dx;
    const onePlusZ = Math.exp(x);
    const w = i === 0 || i === N ? 0.5 : 1;
    sum += w * (time ? 1 : onePlusZ) / expansionE(Math.expm1(x), omegaM, omegaL);
  }
  return dx * sum;
}

/** Komoving vzdálenost D_C [Mpc]; lichoběžníky v log(1+z), N=1000. */
export function comovingDistanceMpc(z: number, h0 = 70, omegaM = 0.315, omegaL = 0.685): number {
  if (!Number.isFinite(z) || z < 0) throw new Error("Rudý posuv z musí být ≥ 0.");
  assertPositive(h0, "Hubbleova konstanta");
  return C / (h0 * 1000) * integrateRedshift(z, omegaM, omegaL, false);
}

/** Luminiscenční vzdálenost D_L = (1+z)·D_C [Mpc]. */
export function luminosityDistanceMpc(z: number, h0 = 70, omegaM = 0.315, omegaL = 0.685): number {
  return (1 + z) * comovingDistanceMpc(z, h0, omegaM, omegaL);
}

/** Lookback faktor: H0·t ≈ integrál dz/((1+z)E(z)); vrací čas v Gyr. */
export function lookbackTimeGyr(z: number, h0 = 70, omegaM = 0.315, omegaL = 0.685): number {
  if (!Number.isFinite(z) || z < 0) throw new Error("Rudý posuv z musí být ≥ 0.");
  assertPositive(h0, "Hubbleova konstanta");
  const h0si = (h0 * 1000) / MPC_M;
  return integrateRedshift(z, omegaM, omegaL, true) / h0si / (1e9 * 365.25 * 24 * 3600);
}
