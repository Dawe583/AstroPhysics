// Port AstroMath.swift — kompaktní objekty a AGN (SI uvnitř).
const G = 6.6743e-11;
const C = 299792458;
const HBAR = 1.0545718176461565e-34;
const M_PROTON = 1.67262192595e-27;
const M_NEUTRON = 1.67492750056e-27;
const SIGMA_T = 6.652458705e-29;

function assertFinite(v: number, label: string): void {
  if (!Number.isFinite(v)) throw new Error(`${label} musí být konečné číslo.`);
}

/** Fermiho hybnost neutronů pF/(mn·c) = ħ(3π²ρ/mn)^⅓/(mn·c) [–]. */
export function fermiMomentumNeutron(densityKgM3: number): number {
  if (!Number.isFinite(densityKgM3) || densityKgM3 <= 0) throw new Error("Hustota musí být kladná.");
  const n = densityKgM3 / M_NEUTRON;
  return (HBAR * Math.pow(3 * Math.PI * Math.PI * n, 1 / 3)) / M_NEUTRON / C;
}

/** Eddingtonova zářivost L_Edd = 4πGM·mp·c/σT [W]. */
export function eddingtonLuminosityW(massKg: number): number {
  if (!Number.isFinite(massKg) || massKg <= 0) throw new Error("Hmotnost musí být kladná.");
  return ((4 * Math.PI * G * massKg * M_PROTON * C) / SIGMA_T);
}

/** Salpeterův čas t_Sal = 450 Myr · η/fEdd [roky]. */
export function salpeterTimeYears(efficiency: number, eddingtonRatio = 1.0): number {
  assertFinite(efficiency, "Účinnost");
  assertFinite(eddingtonRatio, "Eddingtonův poměr");
  return (450e6 * efficiency) / Math.max(eddingtonRatio, 1e-9);
}

/** ISCO poloměr v jednotkách M (Bardeen, prográdní): r_ISCO/M pro spin a* ∈ [0, 1]; a* = 0 dává 6M. Retrográdní větev není modelovaná, mimo [0, 1] vyhazuje RangeError. */
export function iscoRadiusOverM(spin: number): number {
  assertFinite(spin, "Spin");
  if (spin < 0 || spin > 1) throw new RangeError("Spin musí být v intervalu [0, 1] (prográdní doména).");
  const a = spin;
  const z1 = 1 + Math.pow(1 - a * a, 1 / 3) * (Math.pow(1 + a, 1 / 3) + Math.pow(1 - a, 1 / 3));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}

/** Účinnost akrece η(a*) = 1 − E_ISCO (Bardeen–Press–Teukolsky), a* ∈ [0, 1] s horním clampem 0,9998 (E_ISCO je v a* = 1 0/0), mimo [0, 1] vyhazuje RangeError. Kotvy: η(0)=1−√(8/9)≈0.0572, η(0.998)≈0.321 (Thorne). */
export function bptEfficiency(spin: number): number {
  assertFinite(spin, "Spin");
  if (spin < 0 || spin > 1) throw new RangeError("Spin musí být v intervalu [0, 1] (prográdní doména).");
  const a = Math.min(spin, 0.9998);
  const rI = iscoRadiusOverM(a);
  const sqrtR = Math.sqrt(rI);
  const eIsco =
    (Math.pow(rI, 1.5) - 2 * sqrtR + a) /
    (Math.pow(rI, 0.75) * Math.sqrt(Math.pow(rI, 1.5) - 3 * sqrtR + 2 * a));
  return 1 - eIsco;
}

/** Zdánlivá nadsvětelná rychlost β_app = β·sinθ/(1−β·cosθ) [–]. */
export function apparentSuperluminalBeta(betaJet: number, cosTheta: number): number {
  assertFinite(betaJet, "Beta jetu");
  assertFinite(cosTheta, "cos θ");
  const denom = 1 - betaJet * cosTheta;
  if (Math.abs(denom) <= 1e-12) throw new Error("Pól: jmenovatel 1−β·cosθ je nulový.");
  return (betaJet * Math.sin(Math.acos(Math.min(Math.max(cosTheta, -1), 1)))) / denom;
}

/** E-folding time of BH mass [years] for pure ionized hydrogen opacity.
 * Constant radiative efficiency 0 < η < 1 and luminous Eddington ratio λ ≥ 0.
 * Rest-mass inflow radiates η·dm·c², leaving (1−η)·dm in the BH. Thus
 * t_e = c σ_T/(4πG m_p) · η/[(1−η) λ]. λ=0 means no growth (Infinity).
 * No mergers, outflows, feedback or changing efficiency are modeled.
 * See Mayer et al., https://arxiv.org/abs/0912.4262, Supplement §3.
 * The legacy salpeterTimeYears function deliberately retains its approximation.
 */
export function accretionEfoldingTimeYears(efficiency = 0.1, eddingtonRatio = 1): number {
  if (!Number.isFinite(efficiency) || efficiency <= 0 || efficiency >= 1) {
    throw new RangeError("Require 0 < η < 1");
  }
  if (!Number.isFinite(eddingtonRatio) || eddingtonRatio < 0) {
    throw new RangeError("Require λ ≥ 0");
  }
  if (eddingtonRatio === 0) return Infinity;
  const tEddYears = C * SIGMA_T / (4 * Math.PI * G * M_PROTON) / 31557600;
  return tEddYears * (efficiency / (1 - efficiency)) / eddingtonRatio;
}

/** Years to reach at least targetMass, with masses in any common unit.
 * A target already reached takes zero years, even without accretion.
 */
export function accretionGrowthTimeYears(initialMass: number, targetMass: number,
                                          efficiency = 0.1, eddingtonRatio = 1): number {
  if (!Number.isFinite(initialMass) || initialMass <= 0 ||
      !Number.isFinite(targetMass) || targetMass <= 0) {
    throw new RangeError("Require positive finite masses");
  }
  const tE = accretionEfoldingTimeYears(efficiency, eddingtonRatio);
  if (targetMass <= initialMass) return 0;
  // log1p avoids loss of precision for near-equal masses; a log difference
  // avoids overflow if the mass ratio itself exceeds floating-point range.
  const relGrowth = (targetMass - initialMass) / initialMass;
  const efolds = Number.isFinite(relGrowth) ? Math.log1p(relGrowth) : Math.log(targetMass) - Math.log(initialMass);
  return tE * efolds;
}
