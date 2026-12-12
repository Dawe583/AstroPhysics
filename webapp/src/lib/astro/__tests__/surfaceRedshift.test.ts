import { describe, expect, it } from "vitest";
import { stellarSurface } from "../surfaceRedshift";

describe("Schwarzschild surface redshift", () => {
  it("uses solar mass and km consistently and returns dimensionless observables", () => {
    const value = stellarSurface(1.418, 12);
    expect(value.schwarzschildKm).toBeCloseTo(4.1878352438, 8);
    expect(value.compactness).toBeCloseTo(0.174493135, 8);
    expect(value.redshift).toBeCloseTo(0.239381263, 8);
  });
  it("increases with mass but falls with radius", () => {
    expect(stellarSurface(2, 12).redshift).toBeGreaterThan(stellarSurface(1.4, 12).redshift);
    expect(stellarSurface(1.4, 16).redshift).toBeLessThan(stellarSurface(1.4, 10).redshift);
  });
  it.each([[2, 5], [1, 0], [1, NaN], [Infinity, 12], [-1, 12]])(
    "rejects a nonphysical surface (%s, %s)", (m, r) => expect(() => stellarSurface(m, r)).toThrow(),
  );
});
