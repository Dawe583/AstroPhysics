import { describe, expect, it } from "vitest";
import { synthLightCurve } from "@/lib/viz/lightcurve";
import { SPEC_LINES, synthSpectrum } from "@/lib/viz/spectrum";
import { fluxTicks, nearestSample, nextDip } from "./traceProjection";

describe("chart coordinates, not model parameters", () => {
  it("brackets every flux point even at low depth and high noise", () => {
    for (const noise of [0, 0.003, 0.01]) for (const depth of [0.005, 0.02, 0.08]) {
      const values = synthLightCurve(300, 40, depth, 5, noise, 5).map(p => p.flux);
      const ticks = fluxTicks(values);
      expect(ticks[0]).toBeLessThan(Math.min(...values));
      expect(ticks[ticks.length - 1]).toBeGreaterThan(Math.max(...values));
      expect(ticks.length).toBeLessThanOrEqual(7);
      expect(ticks.every((v, i) => i === 0 || ticks[i - 1] < v)).toBe(true);
      expect(new Set(ticks.map(t => t.toFixed(3))).size).toBe(ticks.length);
    }
  });

  it("does not collapse a constant trace", () => {
    expect(fluxTicks([1, 1, 1])).toEqual([0.998, 0.999, 1, 1.001, 1.002]);
  });

  it("chooses a returned wavelength, not an inferred theoretical centre", () => {
    const data = synthSpectrum(5778, SPEC_LINES);
    const wavelengths = data.map(d => d.nm);
    for (const { nm } of SPEC_LINES) {
      const index = nearestSample(wavelengths, nm);
      expect(Math.abs(wavelengths[index] - nm)).toBe(Math.min(...wavelengths.map(w => Math.abs(w - nm))));
    }
    expect(nearestSample([350, 352], 351)).toBe(0);
  });

  it("wraps at the end and steps to the start of each contiguous flagged run", () => {
    const dips = [1, 2, 3, 5, 6, 9, 10];
    expect(nextDip(dips, 1, 1)).toBe(5);
    expect(nextDip(dips, 9, 1)).toBe(1);
    expect(nextDip(dips, 1, -1)).toBe(9);
    expect(nextDip([], 12, 1)).toBe(12);
  });
});
