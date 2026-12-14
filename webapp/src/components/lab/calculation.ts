export type CalculationResult =
  | { ok: true; text: string; note: string }
  | { ok: false; message: string };

export function calculate(note: string, evaluate: () => string): CalculationResult {
  try {
    const text = evaluate();
    if (!text.trim()) throw new Error("Výpočet nevrátil výsledek.");
    return { ok: true, text, note };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Výpočet se nezdařil." };
  }
}

// Number("") is zero and parseFloat("1e") is one. Neither is a measurement.
export function num(raw: string): number {
  const input = raw.trim();
  const value = Number(input);
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(input) || !Number.isFinite(value)) {
    throw new Error("Vyplňte všechna pole konečnými čísly.");
  }
  if (value === 0 && /[1-9]/.test(input.split(/[eE]/)[0])) {
    throw new Error("Číslo je mimo rozsah výpočtu.");
  }
  return value;
}

export function fmt(value: number): string {
  if (!Number.isFinite(value)) throw new Error("Výsledek je mimo číselný rozsah. Změňte vstupy.");
  if (value !== 0 && (Math.abs(value) >= 1e12 || Math.abs(value) < 1e-3)) return value.toExponential(4);
  return value.toPrecision(6);
}

export function fromLog10(raw: string): number {
  const value = 10 ** num(raw);
  if (!Number.isFinite(value) || value === 0) throw new Error("Číslo je mimo rozsah výpočtu.");
  return value;
}
