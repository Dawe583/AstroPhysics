// Port AstroMath.swift — vakuum, holografie, kosmologie, Drake (SI uvnitř).
const G = 6.6743e-11;
const C = 299792458;
const HBAR = 1.0545718176461565e-34;
const YEAR_S = 3.15576e7;
const MPC_M = 3.0856775814913673e22;

/** Casimirova přítlačná síla na plochu F/A = −π²ħc/(240·d⁴) [Pa]. */
export function casimirPressure(gapM: number): number {
  if (!Number.isFinite(gapM) || gapM <= 0) throw new Error("Mezera musí být kladná.");
  return ((-Math.PI * Math.PI * HBAR * C) / (240 * Math.pow(gapM, 4)));
}

/** Casimirova energie na plochu E/A = −π²ħc/(720·d³) [J/m²]. */
export function casimirEnergyPerArea(gapM: number): number {
  if (!Number.isFinite(gapM) || gapM <= 0) throw new Error("Mezera musí být kladná.");
  return ((-Math.PI * Math.PI * HBAR * C) / (720 * Math.pow(gapM, 3)));
}

/** Bekensteinova mez v bitech N = 2πRE/(ħc·ln2) [bit]. */
export function bekensteinBits(radiusM: number, energyJ: number): number {
  if (!Number.isFinite(radiusM) || radiusM <= 0) throw new Error("Poloměr musí být kladný.");
  if (!Number.isFinite(energyJ) || energyJ <= 0) throw new Error("Energie musí být kladná.");
  return ((2 * Math.PI * radiusM * energyJ) / (HBAR * C * Math.log(2)));
}

/** Hustota fotonů CMB n_γ = 410.7 cm⁻³. */
export function cmbPhotonNumberDensity(): number {
  return 410.7;
}

/** Drakeova rovnice (steady state) N = λ·L [–]. */
export function drakeEquation(rate: number, lifetimeYears: number): number {
  if (!Number.isFinite(rate) || rate < 0) throw new Error("Míra musí být ≥ 0.");
  if (!Number.isFinite(lifetimeYears) || lifetimeYears < 0) throw new Error("Délka života musí být ≥ 0.");
  return rate * lifetimeYears;
}

/** Gödelův práh ln(1+√2) ≈ 0.881 [–]. */
export function goedelThreshold(): number {
  return Math.log(1 + Math.sqrt(2));
}

/** Kerrova CTC podmínka J/(Mc) > 1. */
export function kerrCTCRadiusCondition(jOverMc: number): boolean {
  if (!Number.isFinite(jOverMc)) throw new Error("J/(Mc) musí být konečné.");
  return jOverMc > 1.0;
}

/** Ohyb světla α = 4GM/(c²b) [rad]. Kotva: Slunce na limbu → 1.751″. */
export function lightDeflectionAngle(massKg: number, impactParameterM: number): number {
  if (!Number.isFinite(massKg) || massKg <= 0) throw new Error("Hmotnost musí být kladná.");
  if (!Number.isFinite(impactParameterM) || impactParameterM <= 0) throw new Error("Impaktní parametr musí být kladný.");
  return ((4 * G * massKg) / (C * C * impactParameterM));
}

/** Věk vesmíru v plochém ΛCDM s radiací (kvadratura v a, N=2000) [Gyr]. */
export function lcdmAgeGyr(h0 = 67.36, omegaM = 0.3153, omegaR = 9.2e-5): number {
  const omegaL = 1 - omegaM - omegaR;
  const hInvSec = MPC_M / (h0 * 1000);
  const n = 2000;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n;
    acc += 1 / (a * Math.sqrt(omegaR / Math.pow(a, 4) + omegaM / Math.pow(a, 3) + omegaL));
  }
  return ((acc / n) * hInvSec) / YEAR_S / 1e9;
}

/** Věk vesmíru při škálovém faktoru a [Gyr]. */
export function ageAtScaleFactorGyr(a: number, h0 = 67.36, omegaM = 0.3153, omegaR = 9.2e-5): number {
  if (!Number.isFinite(a) || a <= 0 || a > 1) throw new Error("Škálový faktor musí být v (0, 1].");
  const omegaL = 1 - omegaM - omegaR;
  const hInvSec = MPC_M / (h0 * 1000);
  const n = 1500;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const aa = ((i + 0.5) * a) / n;
    acc += 1 / (aa * Math.sqrt(omegaR / Math.pow(aa, 4) + omegaM / Math.pow(aa, 3) + omegaL));
  }
  return ((acc * (a / n)) * hInvSec) / YEAR_S / 1e9;
}

/** Lookback čas t0 − t(z) [Gyr]. */
export function lookbackTimeGyr(z: number, h0 = 67.36, omegaM = 0.3153): number {
  if (!Number.isFinite(z) || z < 0) throw new Error("Rudý posuv musí být ≥ 0.");
  return lcdmAgeGyr(h0, omegaM) - ageAtScaleFactorGyr(1 / (1 + z), h0, omegaM);
}

/** Hubbleova vzdálenost v kiloparsecích? NE — dle Swift: v[km/s]/H0 → vzdálenost v Mpc. Vrací Mpc. */
export function hubbleDistanceMpcFlat(vKmS: number, h0 = 67.36): number {
  if (!Number.isFinite(vKmS) || vKmS < 0) throw new Error("Rychlost musí být ≥ 0.");
  return vKmS / h0;
}

const KB = 1.380649e-23;
const EPS0 = 8.8541878188e-12;

/** Planckova délka l_P = √(ħG/c³) [m]. */
export function planckLength(): number {
  return Math.sqrt((HBAR * G) / Math.pow(C, 3));
}

/** Planckova hmotnost m_P = √(ħc/G) [kg]. */
export function planckMass(): number {
  return Math.sqrt((HBAR * C) / G);
}

/** Planckův čas t_P = l_P/c [s]. */
export function planckTime(): number {
  return planckLength() / C;
}

/** Planckova teplota T_P = √(ħc⁵/(G·kB²)) [K]. */
export function planckTemperature(): number {
  return Math.sqrt((HBAR * Math.pow(C, 5)) / (G * KB * KB));
}

/** Planckova energie E_P = m_P·c² [J]. */
export function planckEnergy(): number {
  return planckMass() * C * C;
}

/** Planckův náboj q_P = √(4πε₀·ħc) [C]. */
export function planckCharge(): number {
  return Math.sqrt(4 * Math.PI * EPS0 * HBAR * C);
}
