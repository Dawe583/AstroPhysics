import { describe, expect, it } from "vitest";
import { centralDifference, derivativeSamples, logError } from "../centralDifference";

describe("notebook central-difference experiment", () => {
  it("keeps the notebook points and adds only bounded, computed intermediate samples", () => {
    const samples = derivativeSamples();
    expect(samples).toHaveLength(45);
    expect(samples[0].h).toBeCloseTo(0.1, 15);
    expect(samples.at(-1)?.h).toBe(1e-12);
    expect(samples.filter(({ exponent }) => Number.isInteger(exponent)).map(({ exponent }) => exponent))
      .toEqual([-1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12]);

    for (const { h, slope, error } of samples) {
      const direct = (Math.sin(1 + h) - Math.sin(1 - h)) / (2 * h);
      expect(slope).toBe(direct);
      expect(error).toBe(Math.abs(direct - Math.cos(1)));
    }
  });

  it("matches the sine identity and exhibits second-order convergence at the coarse end", () => {
    const coarse = centralDifference(0.1)!;
    const fine = centralDifference(0.01)!;
    expect(coarse).toBeCloseTo(Math.cos(1) * Math.sin(0.1) / 0.1, 14);
    const ratio = Math.abs(coarse - Math.cos(1)) / Math.abs(fine - Math.cos(1));
    expect(ratio).toBeCloseTo(99.95, 1);
  });

  it("keeps unresolved steps and nonpositive or nonfinite errors out of log coordinates", () => {
    expect(centralDifference(Number.EPSILON / 4)).toBeNull();
    for (const h of [0, -1, NaN, Infinity, Number.MAX_VALUE]) expect(centralDifference(h)).toBeNull();
    for (const error of [null, 0, -0.1, NaN, Infinity]) expect(logError(error)).toBeNull();
    expect(logError(1e-9)).toBe(-9);
  });
});
