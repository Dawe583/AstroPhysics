import { describe, expect, it } from "vitest";
import { comovingDistanceMpc, lookbackTimeGyr } from "../cosmology";

const dh = 299792.458 / 70; // Mpc
const th = 3.08567758149137e19 / 70 / (31557600e9); // Gyr

describe("cosmology quadrature: analytic limits and high-redshift stability", () => {
  it.each([1e-8, 0.01, 1, 6, 20, 100, 1100])("matches flat matter-only solutions at z=%s", z => {
    const x = Math.log1p(z);
    const exactDC = -2 * dh * Math.expm1(-0.5 * x);
    const exactT = -(2 / 3) * th * Math.expm1(-1.5 * x);
    expect(Math.abs(comovingDistanceMpc(z, 70, 1, 0) / exactDC - 1)).toBeLessThan(2e-6);
    expect(Math.abs(lookbackTimeGyr(z, 70, 1, 0) / exactT - 1)).toBeLessThan(1e-5);
  });
  // Independent scipy.integrate.quad, flat matter + lambda only, no radiation.
  it.each([[1, 3274.9302947025863, 7.655304228250796],
           [20, 10546.61297936233, 13.111395606924885],
           [1100, 13416.947999653456, 13.283348898817515]])("checks the default model at z=%s", (z, dc, t) => {
    expect(Math.abs(comovingDistanceMpc(z) / dc - 1)).toBeLessThan(1e-6);
    expect(Math.abs(lookbackTimeGyr(z) / t - 1)).toBeLessThan(3e-6);
  });
  it("preserves the zero-redshift and pure-lambda limits", () => {
    expect(comovingDistanceMpc(0)).toBe(0);
    expect(lookbackTimeGyr(0)).toBe(0);
    expect(comovingDistanceMpc(1100, 70, 0, 1) / (1100 * dh)).toBeCloseTo(1, 12);
    expect(lookbackTimeGyr(1100, 70, 0, 1) / (Math.log1p(1100) * th)).toBeCloseTo(1, 12);
  });
  it.each([0, -70, NaN, Infinity])("rejects invalid H0=%s consistently", h0 => {
    for (const z of [0, 1]) {
      expect(() => comovingDistanceMpc(z, h0)).toThrow();
      expect(() => lookbackTimeGyr(z, h0)).toThrow();
    }
  });
  it.each([-0.1, NaN, Infinity])("rejects invalid redshift %s", z => {
    expect(() => comovingDistanceMpc(z)).toThrow();
    expect(() => lookbackTimeGyr(z)).toThrow();
  });
});
