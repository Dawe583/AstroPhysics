// Units quick-bar: rychly prevodnik pro kazdodenni pouziti.

export type QuickUnit = "km" | "AU" | "ly" | "pc" | "nm" | "eV" | "mag-km" | "deg" | "arcsec" | "day" | "yr";

const TO_METERS: Record<string, number> = {
  km: 1e3,
  AU: 149597870700,
  ly: 9.4607304725808e15,
  pc: 3.08567758149137e16,
};

export interface QuickResult {
  label: string;
  value: string;
  invalid?: true;
}

type QuickQuantity = "length-km" | "angle-deg" | "time-day" | "wave-nm";
const DECIMAL = /^[+-]?(\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;
const RANGE_ERROR = "Hodnota je mimo číselný rozsah převodu.";

function invalid(value: string): QuickResult[] {
  return [{ label: "Chyba", value, invalid: true }];
}

/** Rychle prevody z jedne hodnoty: delka -> km/AU/ly/pc, uhel, cas, vlnova delka <-> energie. */
export function quickConvert(kind: QuickQuantity, raw: string | number): QuickResult[] {
  const input = String(raw).trim();
  const match = DECIMAL.exec(input);
  if (!match) return invalid("Zadej číslo.");
  const value = Number(input.replace(",", "."));
  // A nonzero significand can underflow to zero; a literal zero is valid.
  if (!Number.isFinite(value) || (value === 0 && /[1-9]/.test(match[1]))) return invalid(RANGE_ERROR);
  if (kind === "wave-nm" && value <= 0) return invalid("Vlnová délka musí být kladná.");

  const rows = convert(kind, value);
  for (const row of rows) {
    const result = Number(row.value);
    if (!Number.isFinite(result) || (value !== 0 && result === 0)) return invalid(RANGE_ERROR);
  }
  return rows;
}

function convert(kind: QuickQuantity, value: number): QuickResult[] {
  if (kind === "length-km") {
    const m = value * 1000;
    const au = m / TO_METERS.AU;
    const ly = m / TO_METERS.ly;
    const pc = m / TO_METERS.pc;
    return [
      { label: "AU", value: au.toPrecision(6) },
      { label: "světelné roky", value: ly.toPrecision(6) },
      { label: "parseky", value: pc.toPrecision(6) },
    ];
  }
  if (kind === "angle-deg") {
    return [
      { label: "obloukové minuty", value: (value * 60).toPrecision(6) },
      { label: "obloukové vteřiny", value: (value * 3600).toPrecision(6) },
      { label: "radiány", value: ((value * Math.PI) / 180).toPrecision(6) },
    ];
  }
  if (kind === "time-day") {
    return [
      { label: "hodiny", value: (value * 24).toPrecision(6) },
      { label: "juliánské roky", value: (value / 365.25).toPrecision(6) },
      { label: "sekundy", value: (value * 86400).toPrecision(6) },
    ];
  }
  // vlnova delka nm -> frekvence + energie fotonu E = hc/lambda
  const lambdaM = value * 1e-9;
  const eJ = (6.62607015e-34 * 299792458) / lambdaM;
  const eV = eJ / 1.602176634e-19;
  return [
    { label: "energie fotonu (eV)", value: eV.toPrecision(6) },
    { label: "frekvence (Hz)", value: (299792458 / lambdaM).toExponential(4) },
  ];
}
