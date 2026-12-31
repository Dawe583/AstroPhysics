import { expect, test } from "vitest";
import { degreesToRadians, json2satrec } from "satellite.js";
import { forecast, inShadow } from "./passes";

test("Earth screens only the night side within its radius", () => {
  const sun = [1,0,0];
  expect(inShadow({x:7000,y:0,z:0}, sun)).toBe(false);
  expect(inShadow({x:-7000,y:0,z:0}, sun)).toBe(true);
  expect(inShadow({x:-7000,y:6500,z:0}, sun)).toBe(false);
});

test("archived ISS passes above Prague have ordered boundaries and peaks", () => {
  const record = json2satrec({
    OBJECT_NAME:"ISS (ZARYA)", OBJECT_ID:"1998-067A", EPOCH:"2026-12-30T05:10:32.122848",
    MEAN_MOTION:15.50060364, ECCENTRICITY:0.00064275, INCLINATION:51.6326,
    RA_OF_ASC_NODE:49.8177, ARG_OF_PERICENTER:183.1613, MEAN_ANOMALY:176.9336,
    EPHEMERIS_TYPE:0, CLASSIFICATION_TYPE:"U", NORAD_CAT_ID:25544,
    ELEMENT_SET_NO:999, REV_AT_EPOCH:60214, BSTAR:0.00017179874,
    MEAN_MOTION_DOT:0.00009385, MEAN_MOTION_DDOT:0,
  } as Parameters<typeof json2satrec>[0]);
  const start = Date.UTC(2026,11,30);
  const passes = forecast(record, {latitude:degreesToRadians(50.08),
    longitude:degreesToRadians(14.44),height:0}, start);
  expect(passes.length).toBeGreaterThan(0);
  let previous = start;
  for (const {path,peak,solarAltitude} of passes) {
    expect(path[0].time).toBeGreaterThanOrEqual(previous);
    expect(peak.time).toBeGreaterThanOrEqual(path[0].time);
    previous = path[path.length-1].time;
    expect(previous).toBeGreaterThanOrEqual(peak.time);
    expect(previous).toBeLessThanOrEqual(start + 86400000);
    expect(path.every(p=>p.alt>=10 && p.alt<=peak.alt)).toBe(true);
    expect(Math.abs(solarAltitude)).toBeLessThanOrEqual(90);
  }
});
