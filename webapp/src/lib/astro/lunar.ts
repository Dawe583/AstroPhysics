import {
  Body,
  EclipseKind,
  GeoMoon,
  GeoVector,
  Illumination,
  KM_PER_AU,
  Libration,
  MoonPhase,
  NextLunarEclipse,
  NextMoonQuarter,
  RotationAxis,
  Rotation_EQD_EQJ,
  SearchLunarEclipse,
  SearchMoonPhase,
  SearchMoonQuarter,
  SiderealTime,
} from "astronomy-engine";
import { Matrix3, Vector3 } from "three";

export const day = 86400000;
export const moonRadius = 1737.4;
export const earthRadius = 6371;
export const meanDistance = 384400;
export const rad = Math.PI / 180;
export const earliest = Date.UTC(1900, 0, 1);
export const latest = Date.UTC(2101, 0, 1) - 1;
export function validTime(t: number) {
  return Number.isFinite(t) && t >= earliest && t <= latest;
}
export function readTime(value: string | null) {
  const ms = value ? Date.parse(value) : NaN;
  return validTime(ms) ? ms : null;
}

export const phaseNames = [
  ["Nov", "New moon"],
  ["Dorůstající srpek", "Waxing crescent"],
  ["První čtvrť", "First quarter"],
  ["Před úplňkem", "Waxing gibbous"],
  ["Úplněk", "Full moon"],
  ["Po úplňku", "Waning gibbous"],
  ["Poslední čtvrť", "Last quarter"],
  ["Ubývající srpek", "Waning crescent"],
] as const;
export function phaseIndex(angle: number) {
  // Reserve the four named instants for about half a day either side.
  const nearest = Math.round(angle / 90);
  return Math.abs(nearest * 90 - angle) < 6
    ? (nearest % 4) * 2
    : Math.floor(angle / 90) * 2 + 1;
}

export function lunation(ms: number) {
  const start = SearchMoonPhase(0, new Date(ms), -32)!.date.getTime();
  let q = SearchMoonQuarter(new Date(start - 60000));
  const times = [start];
  for (let i = 1; i <= 4; i++) {
    q = NextMoonQuarter(q);
    times.push(q.time.date.getTime());
  }
  return times;
}

export function totalEclipse(ms: number) {
  let eclipse = SearchLunarEclipse(new Date(ms));
  while (eclipse.kind !== EclipseKind.Total)
    eclipse = NextLunarEclipse(eclipse.peak);
  const peak = eclipse.peak.date.getTime();
  const half = [eclipse.sd_penum, eclipse.sd_partial, eclipse.sd_total].map(
    (t) => Math.round(t * 60000),
  );
  return [
    ...half.map((t) => peak - t),
    peak,
    ...half.reverse().map((t) => peak + t),
  ];
}

const vector = ({ x, y, z }: { x: number; y: number; z: number }) =>
  new Vector3(x, y, z);
export function lunarPosition(ms: number) {
  return vector(GeoMoon(new Date(ms))).multiplyScalar(KM_PER_AU);
}

// Right handed frames with columns east, north, prime meridian, in EQJ coordinates.
export function basis(north: Vector3, front: Vector3) {
  const east = new Vector3().crossVectors(north, front).normalize();
  const meridian = new Vector3().crossVectors(east, north);
  return new Matrix3().set(
    east.x,
    north.x,
    meridian.x,
    east.y,
    north.y,
    meridian.y,
    east.z,
    north.z,
    meridian.z,
  );
}
// Overlap of the lunar unit disk with the larger circular umbra.
export function shadowCoverage(d: number, r: number) {
  if (d >= 1 + r) return 0;
  if (d <= r - 1) return 1;
  const x = (d * d + 1 - r * r) / (2 * d);
  const a = Math.acos(x),
    b = Math.acos((d - x) / r);
  return (a + r * r * b - d * Math.sqrt(1 - x * x)) / Math.PI;
}

export function skyAt(ms: number) {
  const date = new Date(ms);
  const moon = lunarPosition(ms);
  const sun = vector(GeoVector(Body.Sun, date, true)).multiplyScalar(KM_PER_AU);
  const toSun = sun.clone().normalize();
  const fromMoon = sun.clone().sub(moon).normalize();
  const { elon, elat, diam_deg } = Libration(date);
  const north = vector(RotationAxis(Body.Moon, date).north);
  const near = moon.clone().negate().normalize();
  const moonAxes = basis(
    north,
    near.clone().applyAxisAngle(north, -elon * rad),
  );
  const eq = Rotation_EQD_EQJ(date).rot;
  const pole = new Vector3(...eq[2]);
  const greenwich = new Vector3(...eq[0]).applyAxisAngle(
    pole,
    SiderealTime(date) * 15 * rad,
  );
  const earthAxes = basis(pole, greenwich);
  // Center of Earth's shadow in a plane through the Moon normal to sunlight.
  const behind = -moon.dot(toSun);
  const shadow = toSun
    .clone()
    .multiplyScalar(-behind)
    .sub(moon)
    .divideScalar(moonRadius);
  const penumbra = (behind * 695700) / sun.length() / moonRadius;
  // Astronomy Engine's effective eclipse radius includes 88 km of atmosphere.
  const projectedEarth =
    ((earthRadius + 88) * (1 + behind / sun.length())) / moonRadius;
  const umbra =
    behind > 0 ? shadowCoverage(shadow.length(), projectedEarth - penumbra) : 0;
  const phase = MoonPhase(date);
  return {
    moon,
    north,
    near,
    moonAxes,
    earthAxes,
    pole,
    toSun,
    fromMoon,
    shadow,
    penumbra,
    projectedEarth,
    umbra,
    phase,
    fraction: Illumination(Body.Moon, date).phase_fraction,
    distance: moon.length(),
    elat,
    elon,
    diameter: diam_deg,
  };
}
export type LunarSky = ReturnType<typeof skyAt>;
