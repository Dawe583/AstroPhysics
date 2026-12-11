export interface PointCharge {
  x: number;
  y: number;
  chargeMicroCoulombs: number;
}

export interface ElectricFieldValue {
  x: number | null;
  y: number | null;
  magnitude: number | null;
  potential: number | null;
  singular: boolean;
}

export const COULOMB_CONSTANT = 8.9875517923e9;
export const CHARGE_POSITION_LIMIT_M = 1.7;
export const MIN_CHARGE_SEPARATION_M = 0.3;
export const SINGULAR_RADIUS_M = 1e-6;
const MICROCOULOMB = 1e-6;

export function electricFieldAt(
  charges: readonly PointCharge[],
  x: number,
  y: number,
): ElectricFieldValue {
  let fieldX = 0;
  let fieldY = 0;
  let potential = 0;
  let singular = false;

  for (const charge of charges) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const distanceSquared = dx * dx + dy * dy;
    if (charge.chargeMicroCoulombs === 0) continue;
    if (distanceSquared < SINGULAR_RADIUS_M ** 2) {
      singular = true;
      continue;
    }
    const distance = Math.sqrt(distanceSquared);
    const scale = COULOMB_CONSTANT * MICROCOULOMB * charge.chargeMicroCoulombs / (distanceSquared * distance);
    fieldX += scale * dx;
    fieldY += scale * dy;
    potential += COULOMB_CONSTANT * MICROCOULOMB * charge.chargeMicroCoulombs / distance;
  }

  if (singular) return { x: null, y: null, magnitude: null, potential: null, singular: true };
  return {
    x: fieldX,
    y: fieldY,
    magnitude: Math.hypot(fieldX, fieldY),
    potential,
    singular: false,
  };
}

export function movePointCharge(
  charges: readonly PointCharge[],
  index: number,
  x: number,
  y: number,
): readonly PointCharge[] | null {
  const selected = charges[index];
  if (!selected || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  const next = {
    ...selected,
    x: Math.max(-CHARGE_POSITION_LIMIT_M, Math.min(CHARGE_POSITION_LIMIT_M, x)),
    y: Math.max(-CHARGE_POSITION_LIMIT_M, Math.min(CHARGE_POSITION_LIMIT_M, y)),
  };
  if (charges.some((charge, chargeIndex) =>
    chargeIndex !== index && Math.hypot(next.x - charge.x, next.y - charge.y) < MIN_CHARGE_SEPARATION_M - 1e-9,
  )) return null;
  if (next.x === selected.x && next.y === selected.y) return charges;
  return charges.map((charge, chargeIndex) => chargeIndex === index ? next : charge);
}

export const FIELD_PRESETS: Record<string, { label: string; charges: PointCharge[] }> = {
  dipole: {
    label: "Dipól",
    charges: [
      { x: -0.7, y: 0, chargeMicroCoulombs: 1 },
      { x: 0.7, y: 0, chargeMicroCoulombs: -1 },
    ],
  },
  like: {
    label: "Dva kladné",
    charges: [
      { x: -0.7, y: 0, chargeMicroCoulombs: 1 },
      { x: 0.7, y: 0, chargeMicroCoulombs: 1 },
    ],
  },
  single: {
    label: "Jeden náboj",
    charges: [{ x: 0, y: 0, chargeMicroCoulombs: 1 }],
  },
};
