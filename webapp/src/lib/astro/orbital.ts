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
