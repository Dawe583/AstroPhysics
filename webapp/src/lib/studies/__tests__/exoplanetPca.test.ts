import { describe, expect, it } from "vitest";
import { computeMassRadiusPca, type MassRadiusPlanet } from "../exoplanetPca";

const planet = (name: string, mass: number, radius: number, method = "Transit"): MassRadiusPlanet =>
  [name, mass, radius, method];

describe("computeMassRadiusPca", () => {
  it("centers and standardizes logarithmic planet features before finding eigenmodes", () => {
    const result = computeMassRadiusPca([
      planet("A", 1, 1),
      planet("B", 10, 2),
      planet("C", 100, 4),
      planet("D", 1000, 8),
    ]);

    expect(result).not.toBeNull();
    expect(result?.count).toBe(4);
    expect(result?.eigenvalues[0]).toBeCloseTo(2, 10);
    expect(result?.eigenvalues[1]).toBeCloseTo(0, 10);
    expect(result?.explainedVariance[0]).toBeCloseTo(1, 10);
    expect(result?.components[0]).toEqual([expect.closeTo(1 / Math.sqrt(2)), expect.closeTo(1 / Math.sqrt(2))]);
    expect(result?.scores.map((row) => row[1])).toEqual([0, 0, 0, 0].map((value) => expect.closeTo(value)));
  });

  it("returns orthogonal components and eigenvalues that sum to covariance trace", () => {
    const result = computeMassRadiusPca([
      planet("A", 1, 1),
      planet("B", 1, 10),
      planet("C", 10, 1),
      planet("D", 10, 10),
    ]);

    expect(result).not.toBeNull();
    expect(result?.eigenvalues).toEqual([expect.closeTo(1), expect.closeTo(1)]);
    expect(result?.components[0][0] * result!.components[1][0] + result!.components[0][1] * result!.components[1][1]).toBeCloseTo(0);
    expect(result?.eigenvalues[0] + result!.eigenvalues[1]).toBeCloseTo(2);
  });

  it("filters by detection method and excludes nonpositive or nonfinite measurements", () => {
    const result = computeMassRadiusPca([
      planet("T1", 1, 1, "Transit"),
      planet("T2", 10, 2, "Transit"),
      planet("R1", 100, 3, "Radial Velocity"),
      planet("R2", 1000, 4, "Radial Velocity"),
      planet("bad", -1, 2, "Transit"),
    ], "Radial Velocity");

    expect(result?.count).toBe(2);
    expect(result?.planets.map((row) => row[0])).toEqual(["R1", "R2"]);
    expect(computeMassRadiusPca([planet("A", 1, 1), planet("B", 10, 0)])).toBeNull();
  });

  it("returns null when fewer than two valid observations or a feature has no spread", () => {
    expect(computeMassRadiusPca([planet("A", 1, 1)])).toBeNull();
    expect(computeMassRadiusPca([planet("A", 1, 1), planet("B", 1, 2)])).toBeNull();
  });
});
