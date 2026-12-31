export type Satellite = {
  id: string;
  name: string;
  epoch: number;
  period: number;
  inclination: number;
  eccentricity: number;
  group: string;
};
export type Frame = {
  xyz: Float32Array;
  shadow: Uint8Array;
  track: Float32Array;
  time: number;
  sun: number[];
  id: string;
  speed: number;
  height: number;
  lat: number;
  lon: number;
};
export const groups = [
  "all",
  "stations",
  "science",
  "navigation",
  "starlink",
  "weather",
  "other",
];
