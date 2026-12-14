import { describe, expect, it } from "vitest";
import { twoStateValues } from "../twoState";

describe("canonical two-state model", () => {
  it("approaches the ground state at low temperature", () => {
    const value = twoStateValues(100, 1);
    expect(value.excitedProbability).toBeCloseTo(0, 14);
    expect(value.entropyOverBoltzmann).toBeCloseTo(0, 14);
    expect(value.heatCapacityOverBoltzmann).toBeCloseTo(0, 14);
  });

  it("approaches equal populations and k_B ln 2 entropy at high temperature", () => {
    const value = twoStateValues(1, 1e8);
    expect(value.excitedProbability).toBeCloseTo(0.5, 7);
    expect(value.meanEnergyFraction).toBeCloseTo(0.5, 7);
    expect(value.entropyOverBoltzmann).toBeCloseTo(Math.log(2), 7);
    expect(value.heatCapacityOverBoltzmann).toBeCloseTo(0, 7);
  });

  it("keeps probabilities, entropy, energy, and heat capacity within their bounds", () => {
    for (const gap of [1, 7, 100, 500]) {
      for (const temperature of [1, 2, 20, 500, 1000]) {
        const value = twoStateValues(gap, temperature);
        expect(value.excitedProbability).toBeGreaterThanOrEqual(0);
        expect(value.excitedProbability).toBeLessThanOrEqual(0.5);
        expect(value.meanEnergyFraction).toBe(value.excitedProbability);
        expect(value.entropyOverBoltzmann).toBeGreaterThanOrEqual(0);
        expect(value.entropyOverBoltzmann).toBeLessThanOrEqual(Math.log(2));
        expect(value.heatCapacityOverBoltzmann).toBeGreaterThanOrEqual(0);
        expect(Object.values(value).every(Number.isFinite)).toBe(true);
      }
    }
  });

  it("rejects nonphysical input", () => {
    expect(() => twoStateValues(0, 1)).toThrow(RangeError);
    expect(() => twoStateValues(1, 0)).toThrow(RangeError);
  });
});
