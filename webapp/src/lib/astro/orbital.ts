const G = 6.6743e-11; // m^3 kg^-1 s^-2
const MSUN = 1.98847e30;

export function getG(): number { return G; }
export function getMsun(): number { return MSUN; }
function assertPositive(v: number, label: string): void {
  if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} musí být kladné číslo.`);
}

/** Keplerova 3. zákona: perioda T [s] pro poloosu a [m] a hmotnost M [kg]. T = 2π √(a³/GM) */
export function keplerPeriod(aMeters: number, centralMassKg: number): number {
  assertPositive(aMeters, "Velká poloosa");
  assertPositive(centralMassKg, "Hmotnost");
  return 2 * Math.PI * Math.sqrt(Math.pow(aMeters, 3) / (G * centralMassKg));
}

/** Inverze: poloosa a [m] z periody T [s] a hmotnosti M [kg]. */
export function keplerSemiMajor(periodSeconds: number, centralMassKg: number): number {
  assertPositive(periodSeconds, "Perioda");
  assertPositive(centralMassKg, "Hmotnost");
  return Math.cbrt((G * centralMassKg * Math.pow(periodSeconds, 2)) / (4 * Math.PI * Math.PI));
}

/** Kruhová orbitální rychlost v [m/s]: v = √(GM/r) */
export function orbitalVelocity(centralMassKg: number, radiusMeters: number): number {
  assertPositive(centralMassKg, "Hmotnost");
  assertPositive(radiusMeters, "Poloměr dráhy");
  return Math.sqrt((G * centralMassKg) / radiusMeters);
}

/** Úniková rychlost v [m/s]: v_esc = √(2GM/R) */
export function escapeVelocity(massKg: number, radiusMeters: number): number {
  assertPositive(massKg, "Hmotnost");
  assertPositive(radiusMeters, "Poloměr");
  return Math.sqrt((2 * G * massKg) / radiusMeters);
}

/** Rocheova mez (tuhé těleso): d = R_p · (2 ρ_p / ρ_s)^(1/3); pro tekuté těleso násobeno 2.44/1.26 korekcí. */
export function rocheLimit(
  primaryRadiusM: number,
  primaryDensity: number,
  secondaryDensity: number,
  fluid = false
): number {
  assertPositive(primaryRadiusM, "Poloměr primáru");
  assertPositive(primaryDensity, "Hustota primáru");
  assertPositive(secondaryDensity, "Hustota sekundáru");
  const rigid = primaryRadiusM * Math.cbrt((2 * primaryDensity) / secondaryDensity);
  return fluid ? rigid * (2.44 / 1.26) : rigid;
}

/** Řeší Keplerovu rovnici M = E − e·sin E Newtonovou iterací; vrací excentrickou anomálii E [rad]. */
export function solveKeplerEquation(meanAnomalyRad: number, eccentricity: number): number {
  if (!Number.isFinite(meanAnomalyRad)) throw new Error("Střední anomálie musí být číslo.");
  if (!(eccentricity >= 0 && eccentricity < 1)) throw new Error("Excentricita musí být v intervalu [0, 1).");
  const M = ((meanAnomalyRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let E = eccentricity < 0.8 ? M : Math.PI;
  for (let i = 0; i < 60; i += 1) {
    const d = (E - eccentricity * Math.sin(E) - M) / (1 - eccentricity * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-14) break;
  }
  return E;
}

export interface OrbitState {
  eccentricAnomaly: number;
  trueAnomaly: number;
  radius: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Stav na dráze z velké poloosy a, excentricity e a střední anomálie M; mu = GM [m³/s²]. */
export function orbitStateFromMeanAnomaly(
  aMeters: number,
  eccentricity: number,
  meanAnomalyRad: number,
  mu: number
): OrbitState {
  assertPositive(aMeters, "Velká poloosa");
  assertPositive(mu, "Gravitační parametr");
  const E = solveKeplerEquation(meanAnomalyRad, eccentricity);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const n = Math.sqrt(mu / Math.pow(aMeters, 3));
  const denom = 1 - eccentricity * cosE;
  return {
    eccentricAnomaly: E,
    trueAnomaly: 2 * Math.atan2(Math.sqrt(1 + eccentricity) * Math.sin(E / 2), Math.sqrt(1 - eccentricity) * Math.cos(E / 2)),
    radius: aMeters * (1 - eccentricity * cosE),
    x: aMeters * (cosE - eccentricity),
    y: aMeters * Math.sqrt(1 - eccentricity * eccentricity) * sinE,
    vx: (-aMeters * n * sinE) / denom,
    vy: (aMeters * n * Math.sqrt(1 - eccentricity * eccentricity) * cosE) / denom,
  };
}

/** Měrná orbitální energie ε = −μ/(2a) [J/kg] a periapsis/apoapsis [m]. */
export function orbitalEnergy(aMeters: number, eccentricity: number, mu: number): { specificEnergy: number; periapsis: number; apoapsis: number } {
  assertPositive(aMeters, "Velká poloosa");
  assertPositive(mu, "Gravitační parametr");
  if (!(eccentricity >= 0 && eccentricity < 1)) throw new Error("Excentricita musí být v intervalu [0, 1).");
  return {
    specificEnergy: -mu / (2 * aMeters),
    periapsis: aMeters * (1 - eccentricity),
    apoapsis: aMeters * (1 + eccentricity),
  };
}

/** Hillova sféra: r_H ≈ a·(m/(3M))^(1/3) [m]. */
export function hillSphere(semiMajorM: number, secondaryMassKg: number, primaryMassKg: number): number {
  assertPositive(semiMajorM, "Velká poloosa");
  assertPositive(secondaryMassKg, "Hmotnost sekundáru");
  assertPositive(primaryMassKg, "Hmotnost primáru");
  return semiMajorM * Math.cbrt(secondaryMassKg / (3 * primaryMassKg));
}

/** Rocheův lalok (Eggleton): r_L/a = 0,49 q^(2/3) / (0,6 q^(2/3) + ln(1 + q^(1/3))), q = M_donor/M_accretor. */
export function rocheLobeRatio(massRatio: number): number {
  assertPositive(massRatio, "Poměr hmotností");
  const q = massRatio;
  const q2 = Math.pow(q, 2 / 3);
  return (0.49 * q2) / (0.6 * q2 + Math.log(1 + Math.cbrt(q)));
}

/** Synodická perioda dvou oběžných period T_syn = T_A·T_B/|T_A − T_B| [dny]. */
export function synodicPeriodDays(periodADays: number, periodBDays: number): number {
  assertPositive(periodADays, "Perioda A");
  assertPositive(periodBDays, "Perioda B");
  const diff = Math.abs(periodADays - periodBDays);
  if (diff < 1e-12) throw new Error("Periody se musí lišit.");
  return (periodADays * periodBDays) / diff;
}

/** Fázový úhel konjunkce φ(t) = frac(t/T_A − t/T_B) v intervalu [0, 1). */
export function conjunctionPhase(periodADays: number, periodBDays: number, tDays: number): number {
  assertPositive(periodADays, "Perioda A");
  assertPositive(periodBDays, "Perioda B");
  if (!Number.isFinite(tDays)) throw new Error("Čas musí být číslo.");
  const x = tDays / periodADays - tDays / periodBDays;
  return ((x % 1) + 1) % 1;
}
