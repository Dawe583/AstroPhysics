import { describe, expect, it } from "vitest";
import { kopparapuHZInner, kopparapuHZOuter } from "../exo";

// Independent evaluation of Kopparapu et al. (2014), Eq. 4 / Table 1.
// Entries are d [AU] / sqrt(L/L_sun) at the named temperatures.
// These are model values, not observational measurements.
const references = [
  [2600, 1.0466192877580889, 2.118747640520564],
  [3000, 1.0414550230671422, 2.0717683545489525],
  [4000, 1.0273662682005626, 1.9463378148738304],
  [5000, 0.9921218176464636, 1.7954434792836746],
  [5780, 0.9504432475203352, 1.6760038078849773],
  [6500, 0.9100409908938212, 1.5812021301361014],
  [7200, 0.8782872214614382, 1.5151018991057164],
];

describe("Kopparapu 2014 conservative habitable-zone fit", () => {
  it.each(references)("reproduces both reference limits at T=%s K", (temperature, inner, outer) => {
    expect(kopparapuHZInner(1, temperature)).toBeCloseTo(inner, 11);
    expect(kopparapuHZOuter(1, temperature)).toBeCloseTo(outer, 11);
  });
  it("preserves the default solar temperature and sqrt(L) scaling", () => {
    expect(kopparapuHZInner(1)).toBeCloseTo(references[4][1], 12);
    expect(kopparapuHZOuter(1)).toBeCloseTo(references[4][2], 12);
    expect(kopparapuHZInner(0.01, 3000)).toBeCloseTo(references[1][1] / 10, 12);
    expect(kopparapuHZOuter(0.01, 3000)).toBeCloseTo(references[1][2] / 10, 12);
  });
  it("maintains ordered, positive limits across the calibrated range", () => {
    for (let t = 2600; t <= 7200; t += 10) {
      expect(kopparapuHZInner(1, t)).toBeGreaterThan(0);
      expect(kopparapuHZOuter(1, t)).toBeGreaterThan(kopparapuHZInner(1, t));
    }
  });
  it.each([2599, 7201, NaN, Infinity, -Infinity])("rejects uncalibrated or invalid Teff=%s", temperature => {
    expect(() => kopparapuHZInner(1, temperature)).toThrow(RangeError);
    expect(() => kopparapuHZOuter(1, temperature)).toThrow(RangeError);
  });
  it.each([0, -1, NaN, Infinity])("rejects invalid luminosity=%s", luminosity => {
    expect(() => kopparapuHZInner(luminosity)).toThrow();
    expect(() => kopparapuHZOuter(luminosity)).toThrow();
  });
});
