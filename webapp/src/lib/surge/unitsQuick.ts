import { ANGLE_TO_RAD, ENERGY_TO_J, LENGTH_TO_M, SPEED_TO_MS, TIME_TO_S } from "../astro/units";

export type QuickUnit = "km" | "AU" | "ly" | "pc" | "nm" | "eV" | "mag-km" | "deg" | "arcsec" | "day" | "yr";
export type QuickQuantity = "length-km" | "angle-deg" | "time-day" | "wave-nm";

export interface QuickResult {
  label: string;
  value: string;
  invalid?: true;
}

type Row = [label: string, value: number];

// Scale the unit ratio first: 1e308 km overflows in metres but not in AU.
const scales: Record<Exclude<QuickQuantity, "wave-nm">, Row[]> = {
  "length-km": [
    ["AU", LENGTH_TO_M.km / LENGTH_TO_M.AU],
    ["světelné roky", LENGTH_TO_M.km / LENGTH_TO_M.ly],
    ["parseky", LENGTH_TO_M.km / LENGTH_TO_M.pc],
  ],
  "angle-deg": [
    ["obloukové minuty", ANGLE_TO_RAD.deg / ANGLE_TO_RAD.arcmin],
    ["obloukové vteřiny", ANGLE_TO_RAD.deg / ANGLE_TO_RAD.arcsec],
    ["radiány", ANGLE_TO_RAD.deg],
  ],
  "time-day": [
    ["hodiny", TIME_TO_S.d / TIME_TO_S.h],
    ["juliánské roky", TIME_TO_S.d / TIME_TO_S.yr],
    ["sekundy", TIME_TO_S.d],
  ],
};

// Vacuum photons: ν = c/λ, E = hν. Use nm and eV before dividing by λ
// to avoid rounding very small intermediate joule values to zero.
const C_NM_S = SPEED_TO_MS.c * 1e9;
const HC_EV_NM = (6.62607015e-34 / ENERGY_TO_J.eV) * C_NM_S;
const decimal = /^[+-]?(\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;
const rangeError = "Hodnota je mimo číselný rozsah převodu.";

function invalid(message: string): QuickResult[] {
  return [{ label: "Chyba", value: message, invalid: true }];
}

export function quickConvert(kind: QuickQuantity, raw: string | number): QuickResult[] {
  let value: number;
  if (typeof raw === "string") {
    const input = raw.trim();
    const parts = decimal.exec(input);
    if (!parts) return invalid("Zadej číslo.");
    value = Number(input.replace(",", "."));
    // A nonzero significand can underflow to zero, unlike a genuine 0e-500.
    if (value === 0 && /[1-9]/.test(parts[1])) return invalid(rangeError);
  } else {
    value = raw;
  }
  if (!Number.isFinite(value)) return invalid(rangeError);
  if (kind === "wave-nm" && value <= 0) return invalid("Vlnová délka musí být kladná.");

  const rows: Row[] = kind === "wave-nm"
    ? [["energie fotonu (eV)", HC_EV_NM / value], ["frekvence (Hz)", C_NM_S / value]]
    : scales[kind].map(([label, factor]) => [label, value * factor]);

  if (rows.some(([, n]) => !Number.isFinite(n) || (value !== 0 && n === 0))) return invalid(rangeError);
  return rows.map(([label, n]) => ({ label, value: n === 0 ? "0" : n.toPrecision(6) }));
}
