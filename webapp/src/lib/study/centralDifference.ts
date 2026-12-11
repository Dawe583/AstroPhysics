export const DERIVATIVE_POINT = 1;
export const EXACT_DERIVATIVE = Math.cos(DERIVATIVE_POINT);

/** The notebook's central difference, with unresolved floating-point steps marked separately. */
export function centralDifference(h: number): number | null {
  const left = DERIVATIVE_POINT - h;
  const right = DERIVATIVE_POINT + h;
  if (!(h > 0) || !Number.isFinite(2 * h) || left === DERIVATIVE_POINT || right === DERIVATIVE_POINT) {
    return null;
  }
  const slope = (Math.sin(right) - Math.sin(left)) / (2 * h);
  return Number.isFinite(slope) ? slope : null;
}

export function logError(error: number | null): number | null {
  return error !== null && error > 0 && Number.isFinite(error) ? Math.log10(error) : null;
}

export function derivativeSamples() {
  // The notebook samples 10⁻¹ … 10⁻¹². Quarter decades expose variation between those points.
  return Array.from({ length: 45 }, (_, index) => {
    const exponent = -1 - index / 4;
    const h = 10 ** exponent;
    const slope = centralDifference(h);
    return { exponent, h, slope, error: slope === null ? null : Math.abs(slope - EXACT_DERIVATIVE) };
  });
}
