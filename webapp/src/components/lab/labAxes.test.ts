import { describe, expect, it } from "vitest";
import { sampleBlackbody } from "@/lib/astro/spectra";
import { parseLightcurveCsv } from "@/lib/surge/lightcurve";
import { observations, spectrum } from "./labAxes";

describe("measurement coordinates", () => {
  it("uses elapsed time, not row number, retaining equal timestamps in source order", () => {
    const data = parseLightcurveCsv("time,mag\n100,12.3\n0,12.1\n1,12.4\n1,12.2");
    const { points } = observations(data);
    expect(points.map(p => p.x)).toEqual([0, 1, 1, 100]);
    expect(points[0].y).toBeLessThan(points[3].y); // Lower magnitude is brighter.
    expect(points[1].y).toBeGreaterThan(points[2].y);
  });

  it("centres a singleton and preserves narrow Julian date and magnitude differences", () => {
    expect(observations([{ t: -1, mag: 0 }]).points).toEqual([{ x: 50, y: 50 }]);
    const data = observations([{ t: 2451728, mag: 12.000004 }, { t: 2451728.00001, mag: 12.000003 }]);
    expect(data.points).toEqual([{ x: 0, y: 100 }, { x: 100, y: 0 }]);
    for (const axis of [data.x, data.y]) {
      expect(new Set(axis.ticks.map(t => t.label)).size).toBe(axis.ticks.length);
    }
  });

  it.each([500, 5772, 40000])("keeps all Planck samples on logarithmic axes at %i K", temp => {
    const data = sampleBlackbody(temp);
    const plot = spectrum(data);
    expect(plot.x.ticks.map(t => t.label)).toEqual(["50", "100", "200", "500", "1000", "2000", "5000"]);
    expect(plot.points).toHaveLength(120);
    const first = Math.log10(data[0].radiance);
    const span = Math.log10(data[119].radiance) - first;
    plot.points.forEach(({ x, y }, i) => {
      expect(x).toBeCloseTo(i / 119 * 100, 8);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(100);
      expect((y - plot.points[0].y) / (plot.points[119].y - plot.points[0].y))
        .toBeCloseTo((Math.log10(data[i].radiance) - first) / span, 8);
    });
  });
});
