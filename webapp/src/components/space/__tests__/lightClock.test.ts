import { describe, it, expect } from "vitest";
import { lightClock } from "../lightClock";
describe("transverse light clock", () => {
  it("dilates the period by the Lorentz factor", () => {
    expect(lightClock(0).gamma).toBe(1);
    expect(lightClock(60).gamma).toBeCloseTo(1.25);
  });
  it.each([0, 40, 60, 95, 99])("preserves c in the lab at %i percent", (v) => {
    const { at, gamma } = lightClock(v);
    const a = at(0),
      b = at(gamma),
      c = at(1.5 * gamma);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(gamma);
    expect(Math.hypot(c.x - b.x, c.y - b.y)).toBeCloseTo(gamma / 2);
    expect(at(2 * gamma)).toEqual(a);
  });
});
