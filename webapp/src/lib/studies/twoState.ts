export interface TwoStateValues {
  excitedProbability: number;
  meanEnergyFraction: number;
  entropyOverBoltzmann: number;
  heatCapacityOverBoltzmann: number;
}

/** Canonical equilibrium for one nondegenerate two-level system, E₀=0, E₁=Δ>0. */
export function twoStateValues(gapOverBoltzmannK: number, temperatureK: number): TwoStateValues {
  if (!Number.isFinite(gapOverBoltzmannK) || gapOverBoltzmannK <= 0) {
    throw new RangeError("The energy gap must be a positive finite value.");
  }
  if (!Number.isFinite(temperatureK) || temperatureK <= 0) {
    throw new RangeError("The absolute temperature must be a positive finite value.");
  }

  const x = gapOverBoltzmannK / temperatureK;
  const boltzmannRatio = Math.exp(-x);
  const excitedProbability = boltzmannRatio / (1 + boltzmannRatio);
  const groundProbability = 1 - excitedProbability;
  const entropyOverBoltzmann =
    (excitedProbability === 0 ? 0 : -excitedProbability * Math.log(excitedProbability)) +
    (groundProbability === 0 ? 0 : -groundProbability * Math.log(groundProbability));

  return {
    excitedProbability,
    meanEnergyFraction: excitedProbability,
    entropyOverBoltzmann,
    heatCapacityOverBoltzmann: x * x * excitedProbability * groundProbability,
  };
}
