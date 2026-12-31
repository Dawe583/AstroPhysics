import {
  json2satrec,
  propagate,
  eciToEcf,
  eciToGeodetic,
  gstime,
  sunPos,
  jday,
  degreesLat,
  degreesLong,
  type SatRec,
} from "satellite.js";
import { forecast, inShadow, type Site } from "./passes";
import type { Satellite } from "./types";
const records: SatRec[] = [],
  items: Satellite[] = [];
const day = 86400000;
function classify(name: string, id: string) {
  if (["25544", "48274"].includes(id)) return "stations";
  if (/^(NOAA|GOES|METEOSAT|METOP|HIMAWARI|FENGYUN|FY-|SUOMI|JPSS|METEOR-M)/i.test(name)) return "weather";
  if (
    /HST|CHANDRA|XMM-NEWTON|SWIFT|FERMI|NUSTAR|IXPE|HINODE|SENTINEL|LANDSAT|AQUA$|TERRA$|NOAA|GOES|SUOMI|TESS|XRISM|EUCLID|ASTROSAT|CHEOPS|COROT|GCOM|ICESAT|HUBBLE/i.test(
      name,
    )
  )
    return "science";
  if (/NAVSTAR|GPS |BEIDOU|GALILEO|GLONASS|COSMOS .*GLO|GSAT0/i.test(name))
    return "navigation";
  return name.startsWith("STARLINK") ? "starlink" : "other";
}
function parse(text: string) {
  const [head, ...lines] = text.trim().split(/\r?\n/),
    keys = head.split(",");
  for (const line of lines) {
    const vals = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    if (vals.length !== keys.length) continue;
    const row = Object.fromEntries(
      keys.map((key, i) => [key, vals[i].replace(/^"|"$/g, "")]),
    );
    const id = row.NORAD_CAT_ID,
      name = row.OBJECT_NAME,
      epoch = Date.parse(row.EPOCH.replace(/Z?$/, "Z"));
    if (!id || !name || !Number.isFinite(epoch) || !(+row.MEAN_MOTION > 0))
      continue;
    try {
      const rec = json2satrec(row as Parameters<typeof json2satrec>[0]);
      if (rec.error) continue;
      records.push(rec);
      items.push({
        id,
        name,
        epoch,
        period: 1440 / +row.MEAN_MOTION,
        inclination: +row.INCLINATION,
        eccentricity: +row.ECCENTRICITY,
        group: classify(name, id),
      });
    } catch {
      continue;
    }
  }
}
let archive = false,
  base = 0;
async function init() {
  try {
    const res = await fetch("/api/fleet", {
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw Error();
    parse(await res.text());
    if (items.length < 100) throw Error();
  } catch {
    records.length = items.length = 0;
    archive = true;
    const res = await fetch("/active-20261230.bin");
    if (!res.ok || !res.body) throw Error();
    parse(
      await new Response(
        res.body.pipeThrough(new DecompressionStream("gzip")),
      ).text(),
    );
  }
  if (!items.length) throw Error();
  const epochs = items.map((x) => x.epoch).sort((a, b) => a - b);
  base = epochs[Math.floor(epochs.length / 2)];
  archive = archive || Math.abs(Date.now() - base) > 3 * day;
  self.postMessage({ items, archive, base });
}
init().catch(() => self.postMessage({ failed: true }));
const R = 6378.137;
function write(
  out: Float32Array,
  i: number,
  p: { x: number; y: number; z: number },
) {
  out[i] = p.x / R;
  out[i + 1] = p.z / R;
  out[i + 2] = -p.y / R;
}
self.onmessage = (event: MessageEvent<{ id: string; offset: number; site?: Site; start?: number }>) => {
  const { id, offset, site, start } = event.data;
  if (site && start !== undefined) {
    const port = event.ports[0];
    try {
      const index = items.findIndex(item => item.id === id);
      const age = start - items[index].epoch;
      if (age < -7*day || age > 6*day) throw Error("Outside epoch window");
      port.postMessage(forecast(records[index], site, start));
    } catch {
      port.postMessage(null);
    } finally {
      port.close();
    }
    return;
  }
  const time = (archive ? base : Date.now()) + offset * 60000,
    date = new Date(time),
    angle = gstime(date);
  const xyz = new Float32Array(items.length * 3);
  const track = new Float32Array(181 * 3);
  const shadow = new Uint8Array(181);
  let speed = 0,
    height = 0,
    lat = 0,
    lon = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (Math.abs(time - item.epoch) > 7 * day) continue;
    try {
      const state = propagate(records[i], date);
      if (!state?.position) continue;
      const p = eciToEcf(state.position, angle);
      if (!Number.isFinite(p.x + p.y + p.z)) continue;
      write(xyz, i * 3, p);
      if (item.id !== id) continue;
      const geo = eciToGeodetic(state.position, angle);
      lat = degreesLat(geo.latitude);
      lon = degreesLong(geo.longitude);
      height = geo.height;
      speed = Math.hypot(state.velocity.x, state.velocity.y, state.velocity.z);
      for (let j = 0; j <= 180; j++) {
        const t = new Date(time + (j * item.period * 60000) / 180);
        const next = propagate(records[i], t);
        if (!next?.position) {
          track.fill(0);
          break;
        }
        // Cylindrical Earth shadow. Both vectors are inertial at sample time.
        shadow[j] = Number(inShadow(next.position, sunPos(jday(t)).rsun));
        write(track, j * 3, eciToEcf(next.position, gstime(t)));
      }
    } catch {
      continue;
    }
  }
  const [x, y, z] = sunPos(jday(date)).rsun;
  const sun = eciToEcf({ x, y, z }, angle);
  self.postMessage({
    xyz,
    track,
    shadow,
    id,
    speed,
    height,
    lat,
    lon,
    time,
    sun: [sun.x, sun.z, -sun.y],
  });
};
