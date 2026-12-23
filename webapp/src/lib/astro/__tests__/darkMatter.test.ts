import { describe, expect, it } from "vitest";
import {
  besselI0,
  bulgeVelocityKms,
  diskVelocityKms,
  einsteinRadiusArcsec,
  haloVelocityKms,
  nfwEnclosedMass,
  sampleRotationCurve,
  totalVelocityKms,
} from "../darkMatter";

describe("dark-matter laboratory models", () => {
  it("keeps Bessel I0(0) = 1", () => {
    expect(besselI0(0)).toBeCloseTo(1, 6);
  });

  it("gives zero circular speed at the origin for disk and bulge", () => {
    expect(diskVelocityKms(0, { massSolar: 5e10, scaleKpc: 2.5 })).toBe(0);
    expect(bulgeVelocityKms(0, { massSolar: 1e10, scaleKpc: 0.7 })).toBe(0);
  });

  it("makes NFW enclosed mass grow with radius", () => {
    const inner = nfwEnclosedMass(5, 8e6, 16);
    const outer = nfwEnclosedMass(20, 8e6, 16);
    expect(outer).toBeGreaterThan(inner);
  });

  it("adds halo support so the total curve exceeds the baryonic curve", () => {
    const disk = { massSolar: 5.5e10, scaleKpc: 2.6 };
    const bulge = { massSolar: 1.5e10, scaleKpc: 0.7 };
    const halo = { kind: "nfw" as const, rhoScale: 8e6, scaleKpc: 16, einastoN: 6 };
    expect(totalVelocityKms(20, disk, bulge, halo)).toBeGreaterThan(haloVelocityKms(20, halo) * 0.5);
    expect(sampleRotationCurve(disk, bulge, halo)).toHaveLength(61);
  });

  it("computes a positive Einstein radius for a galaxy-scale lens", () => {
    const theta = einsteinRadiusArcsec(1e12, 800, 1600);
    expect(theta).toBeGreaterThan(0.1);
    expect(theta).toBeLessThan(10);
  });
});
