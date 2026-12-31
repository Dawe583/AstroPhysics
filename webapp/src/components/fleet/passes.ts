import {
  ecfToLookAngles, eciToEcf, gstime, jday, propagate,
  radiansToDegrees, sunPos, type SatRec,
} from "satellite.js";

export type Site = { latitude: number; longitude: number; height: number };
export type Sample = { time: number; alt: number; az: number };
export type Pass = {
  path: Sample[];
  peak: Sample;
  lit: boolean;
  solarAltitude: number;
};

export function inShadow(position: {x:number; y:number; z:number}, sun: number[]) {
  const { x, y, z } = position;
  const [sx, sy, sz] = sun;
  const along = (sx*x + sy*y + sz*z) / Math.hypot(sx, sy, sz);
  return along < 0 && x*x + y*y + z*z - along*along < 6378.137 ** 2;
}

// Geometric windows above 10°. Sample at 20 s, refine boundaries to one second.
export function forecast(record: SatRec, site: Site, start: number): Pass[] {
  const passes: Pass[] = [];
  const end = start + 86400000;
  function sample(time: number) {
    const date = new Date(time);
    const state = propagate(record, date);
    if (!state?.position) throw Error("Propagation failed");
    const angle = gstime(date);
    const look = ecfToLookAngles(site, eciToEcf(state.position, angle));
    if (!Number.isFinite(look.elevation)) throw Error("Invalid elevation");
    return { time, alt: radiansToDegrees(look.elevation), az: radiansToDegrees(look.azimuth) };
  }
  function edge(inside: Sample, outside: Sample) {
    while (Math.abs(inside.time - outside.time) > 1000) {
      const mid = sample(Math.round((inside.time + outside.time) / 2));
      if (mid.alt >= 10) inside = mid;
      else outside = mid;
    }
    return inside;
  }
  let path: Sample[] = [];
  let previous: Sample | undefined;
  for (let time = start; time <= end; time += 20000) {
    const point = sample(time);
    if (point.alt >= 10) {
      if (!path.length && previous) path.push(edge(point, previous));
      path.push(point);
    }
    if (path.length && (point.alt < 10 || time === end)) {
      if (point.alt < 10 && previous) path.push(edge(previous, point));
      let peak = path.reduce((a,b) => a.alt >= b.alt ? a : b);
      const near = peak.time;
      for (let t = near - 19000; t <= near + 19000; t += 1000) {
        if (t <= path[0].time || t >= path[path.length-1].time) continue;
        const candidate = sample(t);
        if (candidate.alt > peak.alt) peak = candidate;
      }
      const date = new Date(peak.time);
      const state = propagate(record, date);
      if (!state?.position) throw Error("Missing peak");
      const sun = sunPos(jday(date)).rsun;
      const [x,y,z] = sun.map(v => v * 149597870.7);
      const solarAltitude = radiansToDegrees(ecfToLookAngles(site,
        eciToEcf({x,y,z}, gstime(date))).elevation);
      if (path[path.length-1].time > path[0].time)
        passes.push({ path, peak, solarAltitude, lit: !inShadow(state.position, sun) });
      path = [];
    }
    previous = point;
  }
  return passes;
}
