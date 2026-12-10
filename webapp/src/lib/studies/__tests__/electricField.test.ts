import { describe, expect, it } from "vitest";
import { COULOMB_CONSTANT, electricFieldAt, FIELD_PRESETS } from "../electricField";

describe("electricFieldAt", () => {
  it("sums dipole field vectors while opposite potentials cancel at the midpoint", () => {
    const value = electricFieldAt(FIELD_PRESETS.dipole.charges, 0, 0);
    expect(value.x).toBeCloseTo((2 * COULOMB_CONSTANT * 1e-6) / (0.7 ** 2), 5);
    expect(value.y).toBeCloseTo(0, 10);
    expect(value.potential).toBeCloseTo(0, 10);
  });

  it("cancels field but adds potential between like charges", () => {
    const value = electricFieldAt(FIELD_PRESETS.like.charges, 0, 0);
    expect(value.magnitude).toBeCloseTo(0, 8);
    expect(value.potential).toBeCloseTo((2 * COULOMB_CONSTANT * 1e-6) / 0.7, 5);
  });

  it("returns a finite zero contribution at a charge location", () => {
    const value = electricFieldAt(FIELD_PRESETS.single.charges, 0, 0);
    expect(value).toEqual({ x: 0, y: 0, magnitude: 0, potential: 0 });
  });
});
