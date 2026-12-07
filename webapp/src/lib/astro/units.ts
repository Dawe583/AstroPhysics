// Sjednocené převody dle ConvCategory (UnitConverterView.swift): 9 kategorií.
export type LengthUnit = "m" | "km" | "ft" | "mi" | "AU" | "ly" | "pc";
export type MassUnit = "kg" | "g" | "t" | "Msun" | "Mearth" | "Mjup" | "mp" | "u";
export type TimeUnit = "s" | "min" | "h" | "d" | "yr" | "kyr" | "Myr" | "Gyr";
export type EnergyUnit = "J" | "kJ" | "cal" | "kWh" | "erg" | "eV" | "keV" | "MeV" | "GeV" | "TeV";
export type TemperatureUnit = "K" | "C" | "F";
export type PressureUnit = "Pa" | "kPa" | "bar" | "atm" | "mmHg";
export type AngleUnit = "rad" | "deg" | "arcmin" | "arcsec" | "turn";
export type SpeedUnit = "ms" | "kmh" | "kms" | "c" | "mach";
export type DataUnit = "B" | "kB" | "MB" | "GB" | "TB";

export type UnitCategory = "length" | "mass" | "time" | "energy" | "temperature" | "pressure" | "angle" | "speed" | "data";

export const LENGTH_TO_M: Record<LengthUnit, number> = {
  m: 1, km: 1e3, ft: 0.3048, mi: 1609.344,
  AU: 149597870700, ly: 9.4607304725808e15, pc: 3.08567758149137e16,
};

export const MASS_TO_KG: Record<MassUnit, number> = {
  kg: 1, g: 1e-3, t: 1e3,
  Msun: 1.98847e30, Mearth: 5.97217e24, Mjup: 1.89813e27, mp: 1.67262192595e-27, u: 1.66053906892e-27,
};

export const TIME_TO_S: Record<TimeUnit, number> = {
  s: 1, min: 60, h: 3600, d: 86400, yr: 31557600,
  kyr: 3.15576e10, Myr: 3.15576e13, Gyr: 3.15576e16,
};

export const ENERGY_TO_J: Record<EnergyUnit, number> = {
  J: 1, kJ: 1e3, cal: 4.184, kWh: 3.6e6, erg: 1e-7,
  eV: 1.602176634e-19, keV: 1.602176634e-16, MeV: 1.602176634e-13,
  GeV: 1.602176634e-10, TeV: 1.602176634e-7,
};

export const PRESSURE_TO_PA: Record<PressureUnit, number> = {
  Pa: 1, kPa: 1e3, bar: 1e5, atm: 101325, mmHg: 133.322387415,
};

export const ANGLE_TO_RAD: Record<AngleUnit, number> = {
  rad: 1, deg: Math.PI / 180, arcmin: Math.PI / 10800, arcsec: Math.PI / 648000, turn: 2 * Math.PI,
};

export const SPEED_TO_MS: Record<SpeedUnit, number> = {
  ms: 1, kmh: 1 / 3.6, kms: 1e3, c: 299792458, mach: 340.29,
};

export const DATA_TO_B: Record<DataUnit, number> = {
  B: 1, kB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12,
};

function linConvert<T extends string>(v: number, from: T, to: T, table: Record<T, number>, label: string): number {
  if (!Number.isFinite(v)) throw new Error(`${label} musí být konečné číslo.`);
  return (v * table[from]) / table[to];
}

export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  return linConvert(value, from, to, LENGTH_TO_M, "Hodnota");
}

export function convertMass(value: number, from: MassUnit, to: MassUnit): number {
  return linConvert(value, from, to, MASS_TO_KG, "Hodnota");
}

export function convertTime(value: number, from: TimeUnit, to: TimeUnit): number {
  return linConvert(value, from, to, TIME_TO_S, "Hodnota");
}

export function convertEnergy(value: number, from: EnergyUnit, to: EnergyUnit): number {
  return linConvert(value, from, to, ENERGY_TO_J, "Hodnota");
}

/** Teplota: K je základ; °C posun 273.15, °F lineární dle Swift (coef 5/9, const 255.372…). */
export function convertTemperature(value: number, from: TemperatureUnit, to: TemperatureUnit): number {
  if (!Number.isFinite(value)) throw new Error("Hodnota musí být konečné číslo.");
  const toK = from === "K" ? value : from === "C" ? value + 273.15 : value * (5 / 9) + 255.3722222222222;
  if (to === "K") return toK;
  if (to === "C") return toK - 273.15;
  return (toK - 255.3722222222222) * (9 / 5);
}

export function convertPressure(value: number, from: PressureUnit, to: PressureUnit): number {
  return linConvert(value, from, to, PRESSURE_TO_PA, "Hodnota");
}

export function convertAngle(value: number, from: AngleUnit, to: AngleUnit): number {
  return linConvert(value, from, to, ANGLE_TO_RAD, "Hodnota");
}

export function convertSpeed(value: number, from: SpeedUnit, to: SpeedUnit): number {
  return linConvert(value, from, to, SPEED_TO_MS, "Hodnota");
}

export function convertData(value: number, from: DataUnit, to: DataUnit): number {
  return linConvert(value, from, to, DATA_TO_B, "Hodnota");
}

/** Převod hustoty toku v Jy na AB magnitudu: m_AB = -2.5 log10(F_Jy) + 8.90 */
export function jyToAbMag(fluxJy: number): number {
  if (!Number.isFinite(fluxJy) || fluxJy <= 0) throw new Error("Tok v Jy musí být kladný.");
  return -2.5 * Math.log10(fluxJy) + 8.9;
}

/** Převod AB magnitudy na tok v Jy: F_Jy = 3631 × 10^(-0.4 m) */
export function abMagToJy(mag: number): number {
  if (!Number.isFinite(mag)) throw new Error("Magnituda musí být konečné číslo.");
  return 3631 * Math.pow(10, -0.4 * mag);
}

/** Rozdíl magnitud -> poměr toků: F1/F2 = 10^(-0.4 (m1-m2)) */
export function magDiffToFluxRatio(dm: number): number {
  if (!Number.isFinite(dm)) throw new Error("Rozdíl magnitud musí být konečné číslo.");
  return Math.pow(10, -0.4 * dm);
}
