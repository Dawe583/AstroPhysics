import { describe, expect, it } from "vitest";
import { presetCustom, presetSolar, totalAngularMomentum, totalEnergy } from "../orbits";

describe("orbit preset invariants", () => {
  it("reports the nonzero solar preset's initial energy and angular momentum", () => {
    const bodies = presetSolar(0.2);

    expect(totalEnergy(bodies)).toBeCloseTo(-14.8051612875, 8);
    expect(totalAngularMomentum(bodies)).toBeCloseTo(447.7547178494, 8);
  });

  it("produces finite metrics for custom presets and their eccentricity endpoints", () => {
    for (const eccentricity of [0, 0.8]) {
      const bodies = presetCustom(eccentricity);
      expect(Number.isFinite(totalEnergy(bodies))).toBe(true);
      expect(Number.isFinite(totalAngularMomentum(bodies))).toBe(true);
    }
  });
});
