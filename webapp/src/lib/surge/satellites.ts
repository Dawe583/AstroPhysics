// Ilustrativní parametry družic a model kruhové dráhy; bez sledování a TLE.

export interface Satellite {
  name: string;
  noradId: number;
  /** Stredni vyska drahy v km */
  altitudeKm: number;
  /** Sklon drahy ve stupnich */
  inclinationDeg: number;
  tle1: string;
  tle2: string;
}

export const ISS_PRESET: Satellite = {
  name: "ISS (ZARYA)",
  noradId: 25544,
  altitudeKm: 420,
  inclinationDeg: 51.64,
  tle1: "",
  tle2: "",
};

export const EXTRA_PRESETS: Satellite[] = [
  {
    name: "HST (Hubble)",
    noradId: 20580,
    altitudeKm: 540,
    inclinationDeg: 28.47,
    tle1: "",
    tle2: "",
  },
  {
    name: "TIANGONG",
    noradId: 48274,
    altitudeKm: 390,
    inclinationDeg: 41.47,
    tle1: "",
    tle2: "",
  },
];

const EARTH_MU = 398600.4418; // km^3/s^2
const EARTH_R = 6371; // km

/** Doba obletu v minutach (kruhova draha). */
export function orbitalPeriodMin(altitudeKm: number): number {
  if (!Number.isFinite(altitudeKm) || altitudeKm < 0) return Number.NaN;
  const a = EARTH_R + altitudeKm;
  const t = 2 * Math.PI * Math.sqrt(Math.pow(a, 3) / EARTH_MU);
  return t / 60;
}

/** Obvodova rychlost v km/s (kruhova draha). */
export function orbitalVelocityKmS(altitudeKm: number): number {
  if (!Number.isFinite(altitudeKm) || altitudeKm < 0) return Number.NaN;
  const a = EARTH_R + altitudeKm;
  return Math.sqrt(EARTH_MU / a);
}

/** Pocet obletu za den. */
export function orbitsPerDay(altitudeKm: number): number {
  return 1440 / orbitalPeriodMin(altitudeKm);
}

export interface PassPrediction {
  passNo: number;
  /** Zacatek preletu (UTC ISO) */
  startUtc: string;
  /** Delka viditelneho preletu v minutach (odhad) */
  durationMin: number;
  /** Maximalni vyska nad obzorem v deg (odhad) */
  maxElevDeg: number;
  note: string;
}

/** No pass prediction without current orbital elements and observer coordinates. */
export function predictPasses(_sat: Satellite, _fromDate: Date, _count: number): PassPrediction[] {
  return [];
}
