import { describe, it, expect } from "vitest";
import { eddingtonLuminosityW, iscoRadiusOverM, salpeterTimeYears } from "../compact";
import { ASTRO_CONSTANTS } from "../constants";

function constantValue(symbol: string): number {
  const found = ASTRO_CONSTANTS.find((c) => c.symbol === symbol);
  if (!found) throw new Error(`Chybí konstanta ${symbol}`);
  return found.value;
}

describe("iscoRadiusOverM (LV)", () => {
  it("is 6M for a*=0", () => {
    expect(iscoRadiusOverM(0)).toBeCloseTo(6, 10);
  });

  it("is ~1.24M at a*=0.998 and below the non-spinning value", () => {
    const r = iscoRadiusOverM(0.998);
    expect(r).toBeGreaterThan(1.23);
    expect(r).toBeLessThan(1.25);
    expect(r).toBeLessThan(iscoRadiusOverM(0));
  });

  it("throws on non-finite spin", () => {
    expect(() => iscoRadiusOverM(Number.NaN)).toThrow();
  });
});

describe("eddingtonLuminosityW (LV)", () => {
  it("matches 4πGMmp·c/σT for one solar mass derived from repo constants", () => {
    const solarMassKg = constantValue("M☉");
    const expectedW = (4 * Math.PI * constantValue("G") * solarMassKg * constantValue("mp") * constantValue("c")) / constantValue("σT");
    const actualW = eddingtonLuminosityW(solarMassKg);
    expect(actualW / expectedW).toBeCloseTo(1, 6);
    expect(actualW).toBeGreaterThan(1.25e31);
    expect(actualW).toBeLessThan(1.27e31);
  });
});

describe("salpeterTimeYears (LV)", () => {
  it("is 450 Myr × η at the default Eddington ratio of 1", () => {
    expect(salpeterTimeYears(0.5)).toBe(225e6);
    expect(salpeterTimeYears(0.5)).toBe(salpeterTimeYears(0.5, 1.0));
  });

  it("scales linearly with efficiency", () => {
    expect(salpeterTimeYears(0.5) / salpeterTimeYears(0.25)).toBe(2);
  });

  it("scales inversely with the Eddington ratio", () => {
    expect(salpeterTimeYears(0.5, 2)).toBe(112.5e6);
    expect(salpeterTimeYears(0.1, 1) / salpeterTimeYears(0.1, 10)).toBeCloseTo(10, 8);
  });

  it("clamps tiny Eddington ratios at 1e-9", () => {
    expect(salpeterTimeYears(0.5, 0)).toBe(salpeterTimeYears(0.5, 1e-9));
  });

  it("throws on non-finite efficiency", () => {
    expect(() => salpeterTimeYears(Number.NaN)).toThrow();
  });
});
