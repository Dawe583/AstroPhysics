import { describe, expect, it } from "vitest";
import {
  ergosphereOverM,
  evaporationYears,
  kerrIscoOverM,
  outerHorizonOverM,
  photonOrbitOverM,
  schwarzschildShadowUas,
} from "../kerrGeometry";

describe("Kerr geometry anchors", () => {
  it("recovers Schwarzschild radii at zero spin", () => {
    expect(outerHorizonOverM(0)).toBeCloseTo(2, 12);
    expect(ergosphereOverM(0)).toBeCloseTo(2, 12);
    expect(photonOrbitOverM(0)).toBeCloseTo(3, 12);
    expect(kerrIscoOverM(0)).toBeCloseTo(6, 12);
  });

  it("shrinks the prograde ISCO as spin grows", () => {
    expect(kerrIscoOverM(0.9)).toBeLessThan(kerrIscoOverM(0));
  });

  it("places the M87* Schwarzschild shadow near the published ring scale", () => {
    const shadow = schwarzschildShadowUas(6.5e9, 16.8e6);
    expect(shadow).toBeGreaterThan(30);
    expect(shadow).toBeLessThan(50);
  });

  it("keeps a solar-mass Hawking lifetime far above the age of the universe", () => {
    expect(evaporationYears(1)).toBeGreaterThan(1e60);
  });
});
