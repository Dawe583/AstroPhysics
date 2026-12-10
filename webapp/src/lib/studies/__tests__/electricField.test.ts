import { describe, expect, it } from "vitest";
import {
  CHARGE_POSITION_LIMIT_M,
  COULOMB_CONSTANT,
  electricFieldAt,
  FIELD_PRESETS,
  MIN_CHARGE_SEPARATION_M,
  movePointCharge,
  type PointCharge,
} from "../electricField";

describe("electricFieldAt", () => {
  it("sums dipole field vectors while opposite potentials cancel at the midpoint", () => {
    const value = electricFieldAt(FIELD_PRESETS.dipole.charges, 0, 0);
    expect(value.singular).toBe(false);
    expect(value.x).toBeCloseTo((2 * COULOMB_CONSTANT * 1e-6) / (0.7 ** 2), 5);
    expect(value.y).toBeCloseTo(0, 10);
    expect(value.potential).toBeCloseTo(0, 10);
  });

  it("cancels field but adds potential between like charges", () => {
    const value = electricFieldAt(FIELD_PRESETS.like.charges, 0, 0);
    expect(value.singular).toBe(false);
    expect(value.magnitude).toBeCloseTo(0, 8);
    expect(value.potential).toBeCloseTo((2 * COULOMB_CONSTANT * 1e-6) / 0.7, 5);
  });

  it("returns undefined values at a point-charge singularity, including coincident sources", () => {
    const single = electricFieldAt(FIELD_PRESETS.single.charges, 0, 0);
    expect(single).toEqual({ x: null, y: null, magnitude: null, potential: null, singular: true });
    const coincident: PointCharge[] = [
      { x: 0, y: 0, chargeMicroCoulombs: 1 },
      { x: 0, y: 0, chargeMicroCoulombs: -1 },
    ];
    expect(electricFieldAt(coincident, 0, 0).singular).toBe(true);
    expect(electricFieldAt(coincident, 1, 0)).toEqual({ x: 0, y: 0, magnitude: 0, potential: 0, singular: false });
    expect(electricFieldAt(FIELD_PRESETS.single.charges, 0.5e-6, 0).singular).toBe(true);
  });

  it("keeps the inverse-square field and inverse-distance potential scaling", () => {
    const charge = FIELD_PRESETS.single.charges;
    const oneMeter = electricFieldAt(charge, 1, 0);
    const twoMeters = electricFieldAt(charge, 2, 0);
    expect(oneMeter.magnitude! / twoMeters.magnitude!).toBeCloseTo(4, 12);
    expect(oneMeter.potential! / twoMeters.potential!).toBeCloseTo(2, 12);
  });
});

describe("movePointCharge", () => {
  it("clamps a charge to the map bounds without changing its source", () => {
    const source = FIELD_PRESETS.single.charges;
    const moved = movePointCharge(source, 0, 9, -9);
    expect(moved?.[0]).toEqual({ ...source[0], x: CHARGE_POSITION_LIMIT_M, y: -CHARGE_POSITION_LIMIT_M });
    expect(source[0]).toEqual({ x: 0, y: 0, chargeMicroCoulombs: 1 });
  });

  it("rejects a move that would overlap another point charge", () => {
    const source = FIELD_PRESETS.dipole.charges;
    const moved = movePointCharge(source, 0, source[1].x, source[1].y);
    expect(moved).toBeNull();
    const separated = movePointCharge(source, 0, source[1].x - MIN_CHARGE_SEPARATION_M, source[1].y);
    expect(separated).not.toBeNull();
    expect(Math.hypot(separated![0].x - separated![1].x, separated![0].y - separated![1].y)).toBeGreaterThanOrEqual(MIN_CHARGE_SEPARATION_M - 1e-9);
  });

  it("returns the original array for a no-op and rejects invalid input", () => {
    const source = FIELD_PRESETS.single.charges;
    expect(movePointCharge(source, 0, 0, 0)).toBe(source);
    expect(movePointCharge(source, 0, Number.NaN, 1)).toBeNull();
    expect(movePointCharge(source, 4, 0, 0)).toBeNull();
  });
});
