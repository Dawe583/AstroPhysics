export interface PointCharge {
  x: number;
  y: number;
  chargeMicroCoulombs: number;
}

export interface ElectricFieldValue {
  x: number;
  y: number;
  magnitude: number;
  potential: number;
}

export const COULOMB_CONSTANT = 8.9875517923e9;
const MICROCOULOMB = 1e-6;

export function electricFieldAt(
  charges: readonly PointCharge[],
  x: number,
  y: number,
): ElectricFieldValue {
  let fieldX = 0;
  let fieldY = 0;
  let potential = 0;

  for (const charge of charges) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared < 1e-12 || charge.chargeMicroCoulombs === 0) continue;
    const distance = Math.sqrt(distanceSquared);
    const scale = COULOMB_CONSTANT * MICROCOULOMB * charge.chargeMicroCoulombs / (distanceSquared * distance);
    fieldX += scale * dx;
    fieldY += scale * dy;
    potential += COULOMB_CONSTANT * MICROCOULOMB * charge.chargeMicroCoulombs / distance;
  }

  return {
    x: fieldX,
    y: fieldY,
    magnitude: Math.hypot(fieldX, fieldY),
    potential,
  };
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
