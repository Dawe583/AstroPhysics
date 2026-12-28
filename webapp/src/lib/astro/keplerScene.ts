import { orbitStateFromMeanAnomaly } from "./orbital";

// SI units at the solver boundary. Solar gravitational parameter, JPL DE440.
const mu = 1.3271244004127942e20;
const au = 149597870700;
export function position(a: number, e: number, phase: number) {
  const p = orbitStateFromMeanAnomaly(a * au, e, phase * 2 * Math.PI, mu);
  return {
    radius: p.radius / au,
    speed: Math.hypot(p.vx, p.vy) / 1000,
    angle: p.eccentricAnomaly,
  };
}
export function track(a: number, e: number) {
  const days = (2 * Math.PI * Math.sqrt((a * au) ** 3 / mu)) / 86400;
  const speeds = Array.from(
    { length: 361 },
    (_, i) => position(a, e, i / 360).speed,
  );
  const low = speeds[180],
    high = speeds[0];
  const pad = Math.max((high - low) * 0.1, 0.05);
  return { days, speeds, low, high, min: low - pad, max: high + pad };
}
const rot = (-14 * Math.PI) / 180;
const cos = Math.cos(rot),
  sin = Math.sin(rot);
export function geometry(a: number, e: number, tilt: number) {
  // Orthographic projection. Keep the entire ellipse visible when tilting the plane.
  const k = Math.cos((tilt * Math.PI) / 180);
  const ratio = k * Math.sqrt(1 - e * e);
  const rx = Math.min(321, 172 / Math.hypot(sin, ratio * cos));
  const ry = rx * ratio;
  const x = rx * e;
  function point(angle: number) {
    return [rx * Math.cos(angle), ry * Math.sin(angle)];
  }
  const mark = (phase: number) => point(position(a, e, phase).angle);
  const ticks = Array.from({ length: 60 }, (_, i) => mark(i / 60));
  const slices = [0, 0.5].map((t) => {
    const start = mark(t - 0.055),
      end = mark(t + 0.055);
    return (
      "M" +
      x +
      ",0 L" +
      start +
      " A" +
      rx +
      " " +
      ry +
      " 0 " +
      (Math.cos(position(a, e, 0.055).angle) < 0 ? "1" : "0") +
      " 1 " +
      end +
      "Z"
    );
  });
  return { rx, ry, k, x, ticks, point, slices };
}
