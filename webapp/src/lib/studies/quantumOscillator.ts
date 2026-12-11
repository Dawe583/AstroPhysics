export interface OscillatorValues {
  dimensionlessGap: number;
  meanOccupation: number;
  thermalEnergyOverKT: number;
  totalEnergyOverGap: number;
  heatCapacityOverBoltzmann: number;
  levelProbabilities: number[];
  probabilityAboveShownLevels: number;
}

/** One 1-D quantum harmonic oscillator in canonical equilibrium; gap is ħω/kB in kelvin. */
export function quantumOscillator(gapTemperatureK: number, temperatureK: number): OscillatorValues {
  if (!Number.isFinite(gapTemperatureK) || gapTemperatureK <= 0) {
    throw new RangeError("The oscillator gap must be a positive finite value.");
  }
  if (!Number.isFinite(temperatureK) || temperatureK <= 0) {
    throw new RangeError("The absolute temperature must be a positive finite value.");
  }

  const dimensionlessGap = gapTemperatureK / temperatureK;
  const ratio = Math.exp(-dimensionlessGap);
  const oneMinusRatio = -Math.expm1(-dimensionlessGap);
  const meanOccupation = ratio / oneMinusRatio;
  const levelProbabilities = Array.from({ length: 5 }, (_, n) => oneMinusRatio * ratio ** n);

  return {
    dimensionlessGap,
    meanOccupation,
    thermalEnergyOverKT: dimensionlessGap * meanOccupation,
    totalEnergyOverGap: 0.5 + meanOccupation,
    heatCapacityOverBoltzmann: (dimensionlessGap / oneMinusRatio) ** 2 * ratio,
    levelProbabilities,
    probabilityAboveShownLevels: ratio ** 5,
  };
}
