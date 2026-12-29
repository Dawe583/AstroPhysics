import { expect, test } from "vitest";
import { Vector3 } from "three";
import {
  day,
  earthRadius,
  lunarPosition,
  lunation,
  moonRadius,
  phaseIndex,
  rad,
  readTime,
  skyAt,
  totalEclipse,
} from "./lunar";

const april = Date.parse("2024-04-08T18:21Z");
test("lunar events bracket the requested instant and follow the real lunation", () => {
  const phases = lunation(april + day);
  expect(Math.abs(phases[0] - april)).toBeLessThan(2 * 60000);
  expect(phases.map((t) => phaseIndex(skyAt(t).phase))).toEqual([
    0, 2, 4, 6, 0,
  ]);
  expect(skyAt(phases[0]).fraction).toBeLessThan(0.001);
  expect(skyAt(phases[2]).fraction).toBeGreaterThan(0.999);
  expect(phases[4] - phases[0]).toBeGreaterThan(29 * day);
  expect(phases[4] - phases[0]).toBeLessThan(30 * day);
});

test("lunar north, libration, Greenwich and visible portions use the same inertial frame", () => {
  for (let i = 0; i < 30; i++) {
    const s = skyAt(april + i * day);
    expect(s.moonAxes.determinant()).toBeCloseTo(1, 7);
    expect(s.earthAxes.determinant()).toBeCloseTo(1, 7);
    const subEarth = s.near
      .clone()
      .applyMatrix3(s.moonAxes.clone().transpose());
    expect(Math.atan2(subEarth.x, subEarth.z) / rad).toBeCloseTo(s.elon, 4);
    expect(Math.abs(Math.asin(subEarth.y) / rad - s.elat)).toBeLessThan(0.12);
    expect((1 + s.near.dot(s.fromMoon)) / 2).toBeCloseTo(s.fraction, 4);
    expect(s.distance).toBeGreaterThan(350000);
    expect(s.distance).toBeLessThan(410000);
  }
  const noon = skyAt(Date.parse("2025-03-20T12:07Z"));
  expect(
    new Vector3(0, 0, 1).applyMatrix3(noon.earthAxes).dot(noon.toSun),
  ).toBeGreaterThan(0.999);
});

test("the total eclipse in March 2025 is in Earth's umbra, not at every full moon", () => {
  const events = totalEclipse(Date.parse("2025-01-01T00:00Z"));
  expect(Math.abs(events[3] - Date.parse("2025-03-14T06:59Z"))).toBeLessThan(
    120000,
  );
  expect(events).toEqual([...events].sort((a, b) => a - b));
  const s = skyAt(events[3]);
  expect(s.shadow.length() + 1).toBeLessThan(
    earthRadius / moonRadius - s.penumbra,
  );
  expect(skyAt(april).penumbra).toBeLessThan(0);
  expect(skyAt(lunation(april + day)[2]).shadow.length()).toBeGreaterThan(6);
  expect(lunarPosition(events[3]).distanceTo(s.moon)).toBe(0);
});
test("shared observation times stay within supported years", () => {
  expect(readTime("2024-04-08T18:21:00Z")).toBe(april);
  for (const input of ["", null, "NaN", "invalid", "2101-01-01", "1899-12-31"])
    expect(readTime(input)).toBeNull();
});
test("eclipse playback measures umbral area at contact and at maximum", () => {
  const [p1, u1, u2, peak, u3, u4, p4] = totalEclipse(Date.UTC(2025, 2, 1));
  for (const t of [p1, u1, u4, p4]) expect(skyAt(t).umbra).toBeCloseTo(0, 3);
  for (const t of [u2, peak, u3]) expect(skyAt(t).umbra).toBeCloseTo(1, 3);
  const mid = skyAt((u1 + u2) / 2).umbra;
  expect(mid).toBeGreaterThan(0.25);
  expect(mid).toBeLessThan(0.75);
  expect(skyAt(april).umbra).toBe(0);
});
