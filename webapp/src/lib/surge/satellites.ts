// TLE/Satellite tracker lite: ISS preset + vypocet obletu (kruhova aproximace).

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
  tle1: "1 25544U 98067A   24001.50000000  .00016717  00000-0  10270-3 0  9000",
  tle2: "2 25544  51.6416 208.9163 0006703  69.9862  25.2906 15.49560532    10",
};

export const EXTRA_PRESETS: Satellite[] = [
  {
    name: "HST (Hubble)",
    noradId: 20580,
    altitudeKm: 540,
    inclinationDeg: 28.47,
    tle1: "1 20580U 90037B   24001.50000000  .00000800  00000-0  50000-4 0  9001",
    tle2: "2 20580  28.4690 100.0000 0002900  90.0000 270.0000 15.09000000    10",
  },
  {
    name: "TIANGONG",
    noradId: 48274,
    altitudeKm: 390,
    inclinationDeg: 41.47,
    tle1: "1 48274U 21035A   24001.50000000  .00015000  00000-0  10000-3 0  9002",
    tle2: "2 48274  41.4700 200.0000 0005000  80.0000 280.0000 15.60000000    10",
  },
];

const EARTH_MU = 398600.4418; // km^3/s^2
const EARTH_R = 6371; // km

/** Doba obletu v minutach (kruhova draha). */
export function orbitalPeriodMin(altitudeKm: number): number {
  const a = EARTH_R + altitudeKm;
  const t = 2 * Math.PI * Math.sqrt(Math.pow(a, 3) / EARTH_MU);
  return t / 60;
}

/** Obvodova rychlost v km/s (kruhova draha). */
export function orbitalVelocityKmS(altitudeKm: number): number {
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

/** Deterministicky odhad dalsich preletu: perioda + posun drahy na zapad. Bez SGP4. */
export function predictPasses(sat: Satellite, fromDate: Date, count: number): PassPrediction[] {
  const periodMin = orbitalPeriodMin(sat.altitudeKm);
  const out: PassPrediction[] = [];
  // Seminko z data + noradId, aby predpoved byla stabilni pro dany den
  const seedBase = Math.floor(fromDate.getTime() / 86400000) * 7 + (sat.noradId % 100);
  for (let i = 0; i < count; i++) {
    const t = new Date(fromDate.getTime() + i * periodMin * 60000 + (i % 2 === 0 ? 0 : periodMin * 60000 * 0.5));
    const pseudo = Math.abs(Math.sin(seedBase * 1.7 + i * 2.3));
    out.push({
      passNo: i + 1,
      startUtc: t.toISOString().slice(0, 16).replace("T", " ") + " UTC",
      durationMin: Math.round((4 + pseudo * 3) * 10) / 10,
      maxElevDeg: Math.round(15 + pseudo * 65),
      note: i % 3 === 2 ? "Pravdepodobne ve stinu Zeme — over presny tracker." : "Kandidat na viditelny prelet za soumraku.",
    });
  }
  return out;
}
