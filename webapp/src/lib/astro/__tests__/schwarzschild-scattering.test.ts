import { describe, expect, it } from "vitest";
import { schwarzschildScatteringDeflection } from "../blackholes";

// Independent 60-digit elliptic-integral evaluation (mpmath 1.3.0),
// Bisnovatyi-Kogan & Tsupko Eq. (5), (11), with r₀ and b both in GM/c².
const refs = [
  [3.00001, 24.417389248396017561, 5.1961524227932336512],
  [3.001, 15.207929388195205049, 5.1961532879629322968],
  [3.01, 10.610788280962593182, 5.196238262359408091],
  [3.1, 6.0863186850077473263, 5.204106769920009311],
  [4, 2.1841001877275592497, 5.6568542494923801952],
  [6, 1.014875432217572022, 7.3484692283495342946],
  [10, .50023565660779169774, 11.180339887498948482],
  [20, .22187610433890460026, 21.081851067789195547],
  [100, .040795612892803323984, 101.01525445522107491],
  [1000, .0040077981173587123413, 1001.0015025043828895],
  [1e6, 4.0000077809895557236e-6, 1000001.0000015000025],
  [1e9, 4.0000000077809724681e-9, 1000000001.0000000015],
];

describe("Schwarzschild photon scattering", () => {
  it.each(refs)("matches the independent elliptic solution at r₀=%s", (r0, alpha, b) => {
    const actual = schwarzschildScatteringDeflection(r0);
    expect(Math.abs(actual.deflectionRadians / alpha - 1)).toBeLessThan(3e-10);
    expect(Math.abs(actual.impactParameterOverRg / b - 1)).toBeLessThan(2e-15);
  });
  it("approaches 4GM/(c²b) in the weak limit without subtractive cancellation", () => {
    const a = schwarzschildScatteringDeflection(1e12);
    expect(a.deflectionRadians).toBeGreaterThan(0);
    expect(a.deflectionRadians / (4 / a.impactParameterOverRg)).toBeCloseTo(1, 10);
  });
  it("allows multiple turns and increases monotonically toward the critical orbit", () => {
    const values = [10,6,4,3.1,3.01,3.001,3.00001].map(r => schwarzschildScatteringDeflection(r).deflectionRadians);
    expect(values.at(-1)).toBeGreaterThan(4*Math.PI);
    for(let i=1;i<values.length;i++) expect(values[i]).toBeGreaterThan(values[i-1]);
  });
  it("reproduces the leading logarithmic increase near the critical orbit", () => {
    const a = schwarzschildScatteringDeflection(3.0001).deflectionRadians;
    const b = schwarzschildScatteringDeflection(3.00001).deflectionRadians;
    expect(b - a).toBeCloseTo(2 * Math.log(10), 3);
  });
  it.each([3,3.000001,2.9,0,-1,NaN,Infinity])("rejects outside the validated scattering domain: %s", r => {
    expect(() => schwarzschildScatteringDeflection(r)).toThrow(RangeError);
  });
});
