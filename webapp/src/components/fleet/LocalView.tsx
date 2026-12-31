import { useState } from "react";
import {
  ecfToLookAngles,
  degreesToRadians,
  radiansToDegrees,
} from "satellite.js";
import { PassPlanner } from "./PassPlanner";
import type { Frame, Satellite } from "./types";
const cities = [
  ["Praha",50.08,14.44], ["Brno",49.20,16.61], ["Ostrava",49.82,18.26],
  ["Plzeň",49.75,13.38], ["Liberec",50.77,15.06], ["Olomouc",49.59,17.25],
  ["České Budějovice",48.97,14.47], ["Bratislava",48.15,17.11], ["Košice",48.72,21.26],
] as const;

export function LocalView({ frame, en, worker, target, archive, offset }: { frame: Frame; en: boolean; worker: Worker | null; target: Satellite; archive: boolean; offset: number }) {
  const [city, choose] = useState(0);
  const [coords, set] = useState<GeolocationCoordinates>();
  const [error, fail] = useState(false);
  const site = {
    latitude: degreesToRadians(coords?.latitude ?? cities[city][1]),
    longitude: degreesToRadians(coords?.longitude ?? cities[city][2]),
    height: 0,
  };
  const [x, z, y] = frame.track;
  const look = ecfToLookAngles(site, {
    x: x * 6378.137,
    y: -y * 6378.137,
    z: z * 6378.137,
  });
  return (
    <details className="fleet-local">
      <summary>
        {en ? "View from" : "Pohled z místa"} ·{" "}
        {coords ? (en ? "My location" : "Moje poloha") : cities[city][0]}
      </summary>
      <p>
        {look.elevation > 0
          ? en
            ? "Above horizon"
            : "Nad obzorem"
          : en
            ? "Below horizon"
            : "Pod obzorem"}
      </p>
      <output>
        Az {radiansToDegrees(look.azimuth).toFixed(1)}° · Alt{" "}
        {radiansToDegrees(look.elevation).toFixed(1)}° ·{" "}
        {Math.round(look.rangeSat)} km
      </output>
      <small>
        {en
          ? "Sea level, geometric horizon. Sunlight and clouds affect visibility."
          : "Geometrický obzor na úrovni moře. Viditelnost závisí i na osvětlení a počasí."}
      </small>
      {!coords && <label>{en ? "Observing site" : "Pozorovací místo"}
        <select value={city} onChange={event=>choose(+event.target.value)}>
          {cities.map(([name],i)=><option key={name} value={i}>{name}</option>)}
        </select>
      </label>}
      <button
        onClick={() => {
          if (coords) {
            set(undefined);
            return;
          }
          if (!navigator.geolocation) {
            fail(true);
            return;
          }
          navigator.geolocation.getCurrentPosition(
            (p) => {
              set(p.coords);
              fail(false);
            },
            () => fail(true),
            { timeout: 10000 },
          );
        }}
      >
        {coords ? cities[city][0] : en ? "Use location" : "Použít moji polohu"}
      </button>
      <PassPlanner key={[target.id, offset, site.latitude, site.longitude].join(":")}
        place={coords ? (en ? "My location" : "Moje poloha") : cities[city][0]} worker={worker} time={frame.time} target={target} site={site} archive={archive} en={en}/>
      {error && (
        <p role="status">{en ? "Location unavailable" : "Poloha nedostupná"}</p>
      )}
    </details>
  );
}
