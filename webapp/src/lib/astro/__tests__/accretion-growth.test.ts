import { describe, expect, it } from "vitest";
import { accretionEfoldingTimeYears, accretionGrowthTimeYears, salpeterTimeYears } from "../compact";

// Independent DOP853 numerical integration of dM_BH/dt = (1-η)L/(ηc²)
// with L=λ L_Edd(M), in M_sun and Gyr, with a target mass crossing event.
const examples = [
  [1e8, 1e10, .1, .1, 2.305094449133556],
  [100, 1e9, .1, 1, .806783057198285],
  [100, 1e9, .320994166, 1, 3.4325977400880214],
  [1e5, 1e9, .1, 1, .46101888982763506],
  [100, 1e9, .2, 1, 1.8152618786964003],
];
describe("constant-efficiency Eddington black-hole mass growth", () => {
  it.each(examples)("agrees with an independent ODE: %s to %s, η=%s, λ=%s", (m0,m1,eta,lambda,referenceGyr) => {
    expect(accretionGrowthTimeYears(m0,m1,eta,lambda)/1e9).toBeCloseTo(referenceGyr, 9);
  });
  it("uses retained mass rather than the small-η approximation", () => {
    expect(accretionEfoldingTimeYears(.1)).toBeCloseTo(50054489.97628618, 5);
    expect(salpeterTimeYears(.1)).toBe(45e6); // retain documented legacy approximation
    expect(accretionEfoldingTimeYears(.1) / accretionEfoldingTimeYears(.1,2)).toBeCloseTo(2, 12);
    expect(accretionEfoldingTimeYears(.5) / accretionEfoldingTimeYears(.2)).toBeCloseTo(4, 12);
  });
  it("time is invariant under a common mass-unit scaling", () => {
    expect(accretionGrowthTimeYears(1e8,1e10)/accretionGrowthTimeYears(1,100)).toBeCloseTo(1,12);
  });
  it("handles zero accretion and already attained targets explicitly", () => {
    expect(accretionEfoldingTimeYears(.1,0)).toBe(Infinity);
    expect(accretionGrowthTimeYears(1,2,.1,0)).toBe(Infinity);
    expect(accretionGrowthTimeYears(2,2,.1,0)).toBe(0);
    expect(accretionGrowthTimeYears(2,1,.1,0)).toBe(0);
  });
  it("resolves finite growth times across small and huge mass ratios", () => {
    expect(accretionGrowthTimeYears(1,1+Number.EPSILON)).toBeGreaterThan(0);
    expect(Number.isFinite(accretionGrowthTimeYears(1e-300,1e300))).toBe(true);
    expect(accretionGrowthTimeYears(1,Math.E)/accretionEfoldingTimeYears()).toBeCloseTo(1,12);
  });
  it.each([0,1,-1,NaN,Infinity])("rejects η=%s outside the model", eta => {
    expect(() => accretionEfoldingTimeYears(eta)).toThrow(RangeError);
  });
  it.each([-1,NaN,Infinity])("rejects λ=%s outside the model", lambda => {
    expect(() => accretionEfoldingTimeYears(.1,lambda)).toThrow(RangeError);
  });
  it.each([0,-1,NaN,Infinity])("rejects invalid mass %s", mass => {
    expect(() => accretionGrowthTimeYears(1,mass)).toThrow(RangeError);
    expect(() => accretionGrowthTimeYears(mass,1)).toThrow(RangeError);
  });
});
