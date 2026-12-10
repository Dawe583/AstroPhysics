export type MassRadiusPlanet = readonly [name: string, massEarth: number, radiusEarth: number, method: string];
export type PcaMethod = "all" | "Transit" | "Radial Velocity";

export interface MassRadiusPcaResult {
  planets: MassRadiusPlanet[];
  count: number;
  meanLogMass: number;
  meanLogRadius: number;
  sdLogMass: number;
  sdLogRadius: number;
  correlation: number;
  covariance: readonly [number, number, number];
  eigenvalues: readonly [number, number];
  components: readonly [readonly [number, number], readonly [number, number]];
  explainedVariance: readonly [number, number];
  scores: Array<readonly [number, number]>;
}

const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;

/** PCA of log10 mass/radius, with population-standardized features and a 2×2 correlation matrix. */
export function computeMassRadiusPca(
  source: readonly MassRadiusPlanet[],
  method: PcaMethod = "all",
): MassRadiusPcaResult | null {
  const planets = source.filter((planet) =>
    (method === "all" || planet[3] === method) &&
    Number.isFinite(planet[1]) && planet[1] > 0 &&
    Number.isFinite(planet[2]) && planet[2] > 0,
  );
  if (planets.length < 2) return null;

  const logMasses = planets.map((planet) => Math.log10(planet[1]));
  const logRadii = planets.map((planet) => Math.log10(planet[2]));
  const meanLogMass = mean(logMasses);
  const meanLogRadius = mean(logRadii);
  const centeredMass = logMasses.map((value) => value - meanLogMass);
  const centeredRadius = logRadii.map((value) => value - meanLogRadius);
  const varianceMass = mean(centeredMass.map((value) => value ** 2));
  const varianceRadius = mean(centeredRadius.map((value) => value ** 2));
  if (!(varianceMass > 0) || !(varianceRadius > 0)) return null;

  const sdLogMass = Math.sqrt(varianceMass);
  const sdLogRadius = Math.sqrt(varianceRadius);
  const standardizedMass = centeredMass.map((value) => value / sdLogMass);
  const standardizedRadius = centeredRadius.map((value) => value / sdLogRadius);
  const correlation = Math.max(-1, Math.min(1, mean(standardizedMass.map((value, index) => value * standardizedRadius[index]))));

  // For a standardized two-feature covariance matrix [[1, r], [r, 1]],
  // the eigenvalues and orthonormal eigenvectors have a closed form.
  const direction = correlation < 0 ? -1 : 1;
  const component1: readonly [number, number] = [Math.SQRT1_2, direction * Math.SQRT1_2];
  const component2: readonly [number, number] = [-direction * Math.SQRT1_2, Math.SQRT1_2];
  const eigenvalues: readonly [number, number] = [1 + Math.abs(correlation), 1 - Math.abs(correlation)];
  const trace = eigenvalues[0] + eigenvalues[1];

  return {
    planets,
    count: planets.length,
    meanLogMass,
    meanLogRadius,
    sdLogMass,
    sdLogRadius,
    correlation,
    covariance: [1, correlation, 1],
    eigenvalues,
    components: [component1, component2],
    explainedVariance: [eigenvalues[0] / trace, eigenvalues[1] / trace],
    scores: standardizedMass.map((mass, index) => {
      const radius = standardizedRadius[index];
      return [mass * component1[0] + radius * component1[1], mass * component2[0] + radius * component2[1]] as const;
    }),
  };
}
