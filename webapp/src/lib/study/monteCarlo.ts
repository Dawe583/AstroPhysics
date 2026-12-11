/** Repeatable 32-bit PRNG for the week-six Monte Carlo exercise. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function estimatePi(samples: number, hits: number): number | null {
  if (samples <= 0) return null;
  return 4 * hits / samples;
}

/** Standard error of 4K/N when K is binomial with success probability p. */
export function piStandardError(samples: number, probability = Math.PI / 4): number | null {
  if (samples <= 0) return null;
  return 4 * Math.sqrt(probability * (1 - probability) / samples);
}

/** Expected value of the usual 4K/N estimate when the accepted radius is r. */
export function biasedPiExpectation(radius: number): number {
  return Math.PI * radius * radius;
}
