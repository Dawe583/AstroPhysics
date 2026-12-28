import { expect, test } from "vitest";
import { elements, worlds } from "../worlds";
import { geometry, track, position } from "./keplerScene";

test("Earth travels near 30 km/s for one sidereal year", () => {
  const orbit = track(...elements.earth);
  expect(orbit.days).toBeCloseTo(365.26, 1);
  expect(orbit.low).toBeCloseTo(29.29, 1);
  expect(orbit.high).toBeCloseTo(30.29, 1);
});
test("presets include all eight planets and close at perihelion", () => {
  expect(worlds).toHaveLength(8);
  for (const { id } of worlds) {
    const [a, e] = elements[id];
    const p = position(a, e, 0),
      q = position(a, e, 0.5);
    expect(p.radius).toBeCloseTo(a * (1 - e), 8);
    expect(q.radius).toBeCloseTo(a * (1 + e), 8);
    expect(p.radius * p.speed).toBeCloseTo(q.radius * q.speed, 7);
    expect(position(a, e, 1)).toEqual(p);
  }
});
test("circular and extreme orbits retain a finite speed scale", () => {
  for (const a of [0.25, 32])
    for (const e of [0, 0.88]) {
      const { speeds, min, max } = track(a, e);
      expect(max).toBeGreaterThan(min);
      expect(speeds.every((v) => v >= min && v <= max)).toBe(true);
    }
});
test("the drawn planet is at the solver distance from the illuminated focus", () => {
  for (const e of [0, 0.48, 0.88]) {
    const { ticks, x, rx } = geometry(2, e, 0);
    ticks.forEach(([px, py], i) => {
      expect((Math.hypot(px - x, py) / rx) * 2).toBeCloseTo(
        position(2, e, i / 60).radius,
        9,
      );
    });
  }
});
