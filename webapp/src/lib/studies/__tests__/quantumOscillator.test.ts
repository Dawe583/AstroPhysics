import { describe, expect, it } from "vitest";
import { quantumOscillator } from "../quantumOscillator";

describe("quantum harmonic oscillator", () => {
  it("freezes into the zero-point state at low temperature", () => {
    const value = quantumOscillator(100, 1);
    expect(value.meanOccupation).toBeCloseTo(0, 14);
    expect(value.totalEnergyOverGap).toBeCloseTo(0.5, 14);
    expect(value.thermalEnergyOverKT).toBeCloseTo(0, 14);
    expect(value.heatCapacityOverBoltzmann).toBeCloseTo(0, 14);
    expect(value.levelProbabilities[0]).toBeCloseTo(1, 14);
  });

  it("approaches classical equipartition at high temperature", () => {
    const value = quantumOscillator(1, 1e8);
    expect(value.thermalEnergyOverKT).toBeCloseTo(1, 7);
    expect(value.heatCapacityOverBoltzmann).toBeCloseTo(1, 7);
    expect(value.totalEnergyOverGap).toBeGreaterThan(0.5);
  });

  it("normalizes shown level probabilities and the grouped tail", () => {
    for (const [gap, temperature] of [[5, 1000], [100, 100], [500, 1]]) {
      const value = quantumOscillator(gap, temperature);
      const total = value.levelProbabilities.reduce((sum, p) => sum + p, 0) + value.probabilityAboveShownLevels;
      expect(total).toBeCloseTo(1, 12);
      expect(value.levelProbabilities.every((p) => p >= 0 && p <= 1)).toBe(true);
      expect(value.heatCapacityOverBoltzmann).toBeGreaterThanOrEqual(0);
      expect(value.heatCapacityOverBoltzmann).toBeLessThanOrEqual(1);
      expect(Object.values(value).flat().every((number) => Number.isFinite(number))).toBe(true);
    }
  });

  it("rejects nonphysical input", () => {
    expect(() => quantumOscillator(0, 1)).toThrow(RangeError);
    expect(() => quantumOscillator(1, 0)).toThrow(RangeError);
  });
});
