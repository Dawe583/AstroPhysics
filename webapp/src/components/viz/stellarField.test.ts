import { describe, expect, it } from "vitest";
import { STAR_PRESETS, mainSequence, giants, dwarfs } from "@/lib/viz/hr";
import { projectStar, closestStar, stepStar } from "./stellarField";

describe("temperature and luminosity plate", () => {
  it("uses a reversed linear temperature scale and a logarithmic luminosity scale", () => {
    expect(projectStar(35000, 300000)).toEqual({ x: 0, y: 0 });
    expect(projectStar(2000, 0.0001)).toEqual({ x: 100, y: 100 });
    expect(projectStar(18500, Math.sqrt(30)).x).toBe(50);
    expect(projectStar(18500, Math.sqrt(30)).y).toBeCloseTo(50, 8);
    for (const p of [...STAR_PRESETS, ...mainSequence(), ...giants(), ...dwarfs()]) {
      const { x, y } = projectStar(p.tempK, p.lum);
      expect(x >= 0 && x <= 100 && y >= 0 && y <= 100).toBe(true);
    }
  });

  it("uses on-screen distances, not dimensionless fractions, in a non-square viewport", () => {
    const points = [{ x: 20, y: 50 }, { x: 50, y: 10 }];
    expect(closestStar(points, 50, 50, 100, 100)).toBe(0);
    expect(closestStar(points, 50, 50, 500, 100)).toBe(1);
    expect(closestStar([{ x: 40, y: 30 }, { x: 40, y: 30 }], 40, 30, 500, 100)).toBe(0);
  });

  it("moves by position with bounded Home/End and larger Page keys", () => {
    expect(stepStar("Home", 15, 20)).toBe(0);
    expect(stepStar("End", 15, 20)).toBe(19);
    expect(stepStar("ArrowLeft", 0, 20)).toBe(0);
    expect(stepStar("ArrowRight", 2, 20)).toBe(3);
    expect(stepStar("PageUp", 15, 20)).toBe(19);
    expect(stepStar("PageDown", 15, 20)).toBe(5);
    expect(stepStar("Tab", 15, 20)).toBeNull();
  });
});
