import {
  Body,
  Equator,
  Horizon,
  Observer,
  SearchRiseSet,
} from "astronomy-engine";
import { day } from "./lunar";

export const locations = [
  ["Praha", "Prague", 50.08, 14.44],
  ["Brno", "Brno", 49.2, 16.61],
  ["Ostrava", "Ostrava", 49.82, 18.26],
  ["Plzeň", "Plzeň", 49.75, 13.38],
  ["Bratislava", "Bratislava", 48.15, 17.11],
  ["Londýn", "London", 51.51, -0.13],
  ["Reykjavík", "Reykjavík", 64.15, -21.94],
  ["New York", "New York", 40.71, -74.01],
  ["Paranal", "Paranal", -24.63, -70.4],
  ["Tokio", "Tokyo", 35.68, 139.65],
  ["Sydney", "Sydney", -33.87, 151.21],
] as const;
export type Coords = readonly [number, number];

export function horizontal(ms: number, coords: Coords) {
  const observer = new Observer(...coords, 0);
  const date = new Date(ms);
  function position(body: Body) {
    const p = Equator(body, date, observer, true, true);
    return Horizon(
      date,
      observer,
      p.ra,
      p.dec,
      body === Body.Moon ? "normal" : undefined,
    );
  }
  const { altitude, azimuth } = position(Body.Moon);
  return { altitude, azimuth, solar: position(Body.Sun).altitude };
}

export function nightTrack(midnight: number, coords: Coords) {
  const observer = new Observer(...coords, 0);
  function event(direction: number) {
    const result = SearchRiseSet(
      Body.Moon,
      observer,
      direction,
      new Date(midnight),
      1,
    );
    return result?.date.getTime() ?? null;
  }
  const samples = Array.from({ length: 49 }, (_, i) =>
    horizontal(midnight + (day * i) / 48, coords),
  );
  return { rise: event(1), set: event(-1), samples };
}
