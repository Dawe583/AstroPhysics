import { describe, it, expect } from "vitest";
import { AU, bptEfficiency, iscoRadiusOverM, REARTH, RSUN, getPreset } from "../presets";
import { bptEfficiency as bptEfficiencyAstro, iscoRadiusOverM as iscoRadiusOverMAstro } from "../../astro/compact";

describe("presets ISCO/η se znaménkem spinu", () => {
  it("drží kotvy r(−1) = 9M, r(0) = 6M, η(0) a η(0,998)", () => {
    expect(iscoRadiusOverM(-1)).toBeCloseTo(9, 12);
    expect(iscoRadiusOverM(0)).toBeCloseTo(6, 10);
    expect(iscoRadiusOverM(0.998)).toBeCloseTo(1.2369707, 4);
    expect(bptEfficiency(0)).toBeCloseTo(0.0571909584, 10);
    expect(bptEfficiency(0.998)).toBeCloseTo(0.320994166, 8);
  });

  it("je monotónní ve znaménku a liší se od prográdní větve", () => {
    expect(iscoRadiusOverM(-0.5)).toBeGreaterThan(iscoRadiusOverM(0));
    expect(iscoRadiusOverM(-0.5)).not.toBeCloseTo(iscoRadiusOverM(0.5), 3);
    expect(bptEfficiency(-0.5)).toBeLessThan(bptEfficiency(0));
    expect(bptEfficiency(-0.5)).not.toBeCloseTo(bptEfficiency(0.5), 3);
  });

  it("vyhazuje mimo |a*| <= 1", () => {
    expect(() => iscoRadiusOverM(1.5)).toThrow();
    expect(() => bptEfficiency(-1.5)).toThrow();
  });

  it("souhlasí s astro kopií na mřížce −1..1", () => {
    for (let i = -10; i <= 10; i++) {
      const a = i / 10;
      expect(iscoRadiusOverM(a)).toBeCloseTo(iscoRadiusOverMAstro(a), 12);
      expect(bptEfficiency(a)).toBeCloseTo(bptEfficiencyAstro(a), 12);
    }
  });
});

describe("transit grazing boundary", () => {
  const transit = getPreset("transit");
  const k = REARTH / RSUN;

  function grazingRowAtImpactB(b: number) {
    const rpRs = transit.params.find((d) => d.key === "rpRs")?.value;
    const aAu = transit.params.find((d) => d.key === "aAu")?.value;
    if (rpRs === undefined || aAu === undefined) throw new Error("Missing transit params");
    const inclDeg = (Math.acos((b * RSUN) / (aAu * AU)) * 180) / Math.PI;
    return transit.verify({ rpRs, aAu, inclDeg })[2];
  }

  it("passes a known grazing configuration at b = 1", () => {
    expect(k).toBeGreaterThan(0);
    expect(grazingRowAtImpactB(1).ok).toBe(true);
  });

  it("fails a known no-transit configuration at b = 1 + k + k", () => {
    expect(grazingRowAtImpactB(1 + k + k).ok).toBe(false);
  });
});
