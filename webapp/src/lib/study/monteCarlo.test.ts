import { describe, expect, it } from "vitest";
import { biasedPiExpectation, createSeededRandom, estimatePi, piStandardError } from "./monteCarlo";

describe("week-six Monte Carlo model", () => {
  it("repeats a sample sequence for the same seed", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    expect(Array.from({ length: 8 }, a)).toEqual(Array.from({ length: 8 }, b));
  });

  it("maps the hit fraction to the quarter-circle estimate", () => {
    expect(estimatePi(12, 9)).toBe(3);
    expect(estimatePi(0, 0)).toBeNull();
  });

  it("predicts the Bernoulli sampling error and the biased model target", () => {
    expect(piStandardError(100)).toBeCloseTo(0.1642, 3);
    expect(piStandardError(400)).toBeCloseTo((piStandardError(100) ?? 0) / 2, 10);
    expect(biasedPiExpectation(0.95)).toBeCloseTo(Math.PI * 0.95 ** 2, 12);
    expect(biasedPiExpectation(0.95)).toBeLessThan(Math.PI);
  });
});
