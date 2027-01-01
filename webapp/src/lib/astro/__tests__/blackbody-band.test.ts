import { describe, expect, it } from "vitest";
import { blackbodyBandFraction } from "../spectra";

// Independent scipy.integrate.quad in log(wavelength), using Planck radiance
// and exact-SI Stefan–Boltzmann normalization (not the same integration grid).
const refs = [
  [500, 50, 5000, .16135640384600697],
  [5772, 50, 5000, .9947501498083682],
  [40000, 50, 5000, .9332514603976826],
  [5772, 380, 780, .4649698041780272],
  [3000, 380, 780, .1266958323809267],
  [2.725, 100000, 10000000, .9938356668788135],
  [10000, 500, 500.001, 1.259105890031659e-6],
];
describe("fraction of bolometric blackbody flux", () => {
  it.each(refs)("matches the independent reference T=%s K, λ=%s–%s nm", (T, lo, hi, expected) => {
    const actual = blackbodyBandFraction(T, lo, hi);
    expect(Math.abs(actual / expected - 1)).toBeLessThan(2e-8);
  });
  it("supports the complete spectrum, empty and extreme Wien-tail bands", () => {
    expect(blackbodyBandFraction(5772, 0, Infinity)).toBe(1);
    expect(blackbodyBandFraction(5772, 500, 500)).toBe(0);
    expect(blackbodyBandFraction(500, 1, 2)).toBe(0);
    expect(blackbodyBandFraction(5800, 0.001, 1e9)).toBeCloseTo(1, 9);
  });
  it("is additive over adjacent bands including zero and infinite endpoints", () => {
    for (const T of [2.725, 500, 5772, 40000]) {
      const covered = blackbodyBandFraction(T, 50, 5000) +
        blackbodyBandFraction(T, 0, 50) +
        blackbodyBandFraction(T, 5000, Infinity);
      expect(covered).toBeCloseTo(1, 9);
    }
  });
  it("depends only on the products λT (Wien scaling)", () => {
    expect(blackbodyBandFraction(1000, 300, 6000))
      .toBeCloseTo(blackbodyBandFraction(2000, 150, 3000), 12);
  });
  it.each([0, -1, NaN, Infinity])("rejects invalid temperature %s", T => {
    expect(() => blackbodyBandFraction(T)).toThrow();
  });
  it.each([[-10, 5000], [600, 500], [NaN, 500], [1, NaN], [Infinity, Infinity]])("rejects invalid band %s to %s", (lo, hi) => {
    expect(() => blackbodyBandFraction(5000, lo, hi)).toThrow();
  });
});
