import { expect, test } from "vitest";
import { day, skyAt } from "./lunar";
import { horizontal, nightTrack } from "./moonHorizon";
import { aim, frame, surfacePoint } from "@/components/space/lunarView";
const solstice = Date.UTC(2026, 5, 21);

test("Prague's rise and set bracket local horizon crossings in the selected UTC day", () => {
  const prague = [50.08, 14.44] as const;
  const { rise, set, samples } = nightTrack(solstice, prague);
  expect(samples).toHaveLength(49);
  expect(samples[24].solar).toBeGreaterThan(58);
  expect(samples[0].solar).toBeLessThan(-10);
  for (const time of [rise, set]) {
    expect(time).toBeGreaterThan(solstice);
    expect(time).toBeLessThan(solstice + day);
    expect(Math.abs(horizontal(time!, prague).altitude)).toBeLessThan(0.5);
  }
  expect(horizontal(rise! + 600000, prague).altitude).toBeGreaterThan(0);
  expect(horizontal(set! + 600000, prague).altitude).toBeLessThan(0);
});
test("the polar sky can have no Moon crossing and no sunset", () => {
  const data = nightTrack(solstice - day, [89.8, 0]);
  expect(data.samples.every((p) => p.altitude > 0)).toBe(true);
  expect(data.samples.every((p) => p.solar > 0)).toBe(true);
  expect(data.rise).toBeNull();
  expect(data.set).toBeNull();
  const following = nightTrack(solstice, [89.8, 0]);
  expect(following.rise).toBeNull();
  expect(following.set).toBeGreaterThan(solstice);
});
test("a surface landmark stays at the center as its world moves, including the lunar far side", () => {
  for (const [moon, lat, lon] of [
    [true, 0.674, 23.473],
    [true, -5.9, 179.4],
    [false, 50.08, 14.44],
  ] as const) {
    for (let i = 0; i < 15; i++) {
      const sky = skyAt(solstice + (i * day) / 3);
      const lens = aim(sky, moon, lat, lon);
      const f = frame(
        sky,
        moon ? "moon" : "earth",
        lens,
        390,
        480,
        false,
        false,
      );
      const v = surfacePoint(lat, lon).applyMatrix3(
        (moon ? f.moonAxes : f.earthAxes).clone().transpose(),
      );
      expect(v.z).toBeCloseTo(1, 6);
    }
  }
});

test("share URLs keep camera orientation and reject invalid zoom or surface ids", async () => {
  const { cameraFromURL, cameraToURL, initialCamera } =
    await import("@/components/space/lunarView");
  const params = new URLSearchParams();
  const camera = {
    lens: { yaw: 1.75, pitch: -0.42, zoom: 1.2 },
    selected: 3,
    actual: false,
    showPlaces: true,
  };
  cameraToURL(params, camera);
  expect(cameraFromURL(params, 6)).toEqual(camera);
  expect(
    cameraFromURL(new URLSearchParams("camera=1,2,Infinity&site=123"), 6),
  ).toEqual(initialCamera);
  expect(
    cameraFromURL(new URLSearchParams("camera=1,2,-1&site=-2"), 0),
  ).toEqual(initialCamera);
});
