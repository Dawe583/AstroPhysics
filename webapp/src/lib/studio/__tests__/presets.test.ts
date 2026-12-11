import { describe, it, expect } from "vitest";
import { AU, bptEfficiency, iscoRadiusOverM, REARTH, RSUN, getPreset } from "../presets";
import { bptEfficiency as bptEfficiencyAstro, iscoRadiusOverM as iscoRadiusOverMAstro } from "../../astro/compact";

describe("presets ISCO/η na prográdní doméně [0, 1]", () => {
  it("drží prográdní kotvy r(0) = 6M, r(0,998), η(0), η(0,998) a clamp η(1)", () => {
    expect(iscoRadiusOverM(0)).toBeCloseTo(6, 10);
    expect(iscoRadiusOverM(0.998)).toBeCloseTo(1.2369707, 4);
    expect(bptEfficiency(0)).toBeCloseTo(0.0571909584, 10);
    expect(bptEfficiency(0.998)).toBeCloseTo(0.320994166, 8);
    expect(bptEfficiency(1)).toBe(bptEfficiency(0.9998));
  });

  it("je monotónní na prográdní doméně a vyhazuje pro retrográdní spin", () => {
    expect(iscoRadiusOverM(0.5)).toBeLessThan(iscoRadiusOverM(0));
    expect(bptEfficiency(0.5)).toBeGreaterThan(bptEfficiency(0));
    expect(() => iscoRadiusOverM(-0.5)).toThrow(RangeError);
    expect(() => bptEfficiency(-0.5)).toThrow(RangeError);
  });

  it("vyhazuje mimo [0, 1]", () => {
    expect(() => iscoRadiusOverM(1.5)).toThrow(RangeError);
    expect(() => iscoRadiusOverM(-1)).toThrow(RangeError);
    expect(() => bptEfficiency(-1.5)).toThrow(RangeError);
    expect(() => bptEfficiency(Number.NaN)).toThrow();
  });

  it("souhlasí s astro kopií na prográdní mřížce 0..1", () => {
    for (let i = 0; i <= 10; i++) {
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
