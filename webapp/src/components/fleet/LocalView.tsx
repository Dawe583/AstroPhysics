import { useState } from "react";
import {
  ecfToLookAngles,
  degreesToRadians,
  radiansToDegrees,
} from "satellite.js";
import type { Frame } from "./types";
export function LocalView({ frame, en }: { frame: Frame; en: boolean }) {
  const [coords, set] = useState<GeolocationCoordinates>();
  const [error, fail] = useState(false);
  const site = {
    latitude: degreesToRadians(coords?.latitude ?? 50.08),
    longitude: degreesToRadians(coords?.longitude ?? 14.44),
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
        {coords ? (en ? "My location" : "Moje poloha") : "Praha"}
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
        {coords ? "Praha" : en ? "Use location" : "Použít moji polohu"}
      </button>
      {error && (
        <p role="status">{en ? "Location unavailable" : "Poloha nedostupná"}</p>
      )}
    </details>
  );
}
