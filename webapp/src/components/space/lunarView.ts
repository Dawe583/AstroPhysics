import { Matrix3, Vector3 } from "three";
import {
  basis,
  earthRadius,
  meanDistance,
  moonRadius,
  rad,
  type LunarSky,
} from "@/lib/astro/lunar";

export type Target = "moon" | "earth" | "orbit";
export type Lens = { yaw: number; pitch: number; zoom: number };
export const defaultLens: Lens = { yaw: 0, pitch: 0, zoom: 1 };
const xAxis = new Vector3(1, 0, 0);
const ecliptic = new Vector3(
  0,
  -Math.sin(23.439 * rad),
  Math.cos(23.439 * rad),
);

export function surfacePoint(latitude: number, longitude: number) {
  const lat = latitude * rad,
    lon = longitude * rad;
  return new Vector3(
    Math.sin(lon) * Math.cos(lat),
    Math.sin(lat),
    Math.cos(lon) * Math.cos(lat),
  );
}

export function aim(
  sky: LunarSky,
  moon: boolean,
  latitude: number,
  longitude: number,
) {
  const axes = (moon ? sky.moonAxes : sky.earthAxes).clone().transpose();
  const subpoint = sky.near
    .clone()
    .multiplyScalar(moon ? 1 : -1)
    .applyMatrix3(axes);
  return {
    yaw: longitude * rad - Math.atan2(subpoint.x, subpoint.z),
    pitch: latitude * rad - Math.asin(subpoint.y),
    zoom: 2.55,
  };
}

export function frame(
  sky: LunarSky,
  target: Target,
  lens: Lens,
  w: number,
  h: number,
  actual: boolean,
  immersive: boolean,
) {
  const orbit = target === "orbit",
    earth = target === "earth";
  const up = orbit ? ecliptic : earth ? sky.pole : sky.north;
  const from = orbit
    ? xAxis.clone().applyAxisAngle(up, -0.5)
    : sky.near.clone().multiplyScalar(earth ? -1 : 1);
  from.applyAxisAngle(up, lens.yaw);
  const right = new Vector3().crossVectors(up, from).normalize();
  const elev = Math.asin(from.dot(up));
  const tilt = Math.max(
    -1.55,
    Math.min(1.55, elev + (orbit ? 0.59 : 0) + lens.pitch),
  );
  from.applyAxisAngle(right, elev - tilt);
  const view = basis(new Vector3().crossVectors(from, right), from);
  const camera = view.clone().transpose();
  const small = w <= 700 && !immersive;
  const center = immersive ? 0.5 : small ? 0.5 : 0.642;
  const cx = w * center,
    cy = h * (small ? 0.425 : 0.49);
  const scale =
    Math.min(
      w * (immersive ? 0.415 : small ? 0.4 : 0.268),
      h * (small ? 0.31 : 0.475),
    ) * lens.zoom;
  const radius =
    Math.min(
      w * (immersive ? 0.39 : small ? 0.336 : 0.202),
      h * (small ? 0.248 : 0.357),
    ) * lens.zoom;
  const hRadius = Math.max(w * 1.15, h * 1.45);
  const horizon = new Vector3(
    -0.055 * w,
    h * (small ? 0.81 : 0.765) + hRadius,
    hRadius,
  );
  const earthDisc = orbit
    ? new Vector3(cx, cy, scale * (actual ? earthRadius / meanDistance : 0.277))
    : earth
      ? new Vector3(cx, cy, radius)
      : horizon;
  function project(v: Vector3) {
    const p = v
      .clone()
      .applyMatrix3(camera)
      .multiplyScalar(scale / meanDistance);
    return p.set(cx + p.x, cy - p.y, p.z);
  }
  const pos = project(sky.moon);
  const moonDisc = orbit
    ? new Vector3(pos.x, pos.y, (earthDisc.z * moonRadius) / earthRadius)
    : earth
      ? horizon
      : new Vector3(cx, cy, radius);
  const local = (axes: Matrix3) => axes.clone().transpose().multiply(view);
  const toEye = (v: Vector3) => v.clone().applyMatrix3(camera);
  return {
    project,
    moonDisc,
    earthDisc,
    scale,
    pos,
    moonAxes: local(sky.moonAxes),
    earthAxes: local(sky.earthAxes),
    sun: toEye(sky.toSun),
    light: toEye(sky.fromMoon),
    shadow: toEye(sky.shadow),
    eclipse: sky.penumbra,
    projectedEarth: sky.projectedEarth,
    moonInFront: orbit ? pos.z >= 0 : !earth,
  };
}
export type Frame = ReturnType<typeof frame>;

export type CameraState = {
  lens: Lens;
  selected: number;
  actual: boolean;
  showPlaces: boolean;
};
export const initialCamera: CameraState = {
  lens: defaultLens,
  selected: -1,
  actual: false,
  showPlaces: false,
};
export function cameraFromURL(
  query: URLSearchParams,
  siteCount: number,
): CameraState {
  const [yaw, pitch, zoom] = (query.get("camera") ?? "").split(",").map(Number);
  const lens =
    [yaw, pitch, zoom].every(Number.isFinite) &&
    Math.abs(yaw) <= 2 * Math.PI &&
    Math.abs(pitch) <= 2.1 &&
    zoom >= 0.6 &&
    zoom <= 4
      ? { yaw, pitch, zoom }
      : defaultLens;
  const site = Number(query.get("site") ?? -1);
  const selected =
    Number.isInteger(site) && site >= 0 && site < siteCount ? site : -1;
  return {
    lens,
    selected,
    actual: query.get("scale") === "true",
    showPlaces: selected >= 0 || query.has("sites"),
  };
}
export function cameraToURL(
  query: URLSearchParams,
  { lens, selected, actual, showPlaces }: CameraState,
) {
  if (actual) query.set("scale", "true");
  if (selected >= 0) query.set("site", String(selected));
  else if (showPlaces) query.set("sites", "1");
  if (lens.yaw || lens.pitch || lens.zoom !== 1) {
    const yaw = Math.atan2(Math.sin(lens.yaw), Math.cos(lens.yaw));
    query.set(
      "camera",
      [yaw, lens.pitch, lens.zoom].map((v) => Number(v.toFixed(5))).join(","),
    );
  }
}
