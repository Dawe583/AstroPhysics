// Laboratory frame, c = 1. Mirror separation is one light-second.
// The display repeats one round trip. Mirror spacing is transverse to v.
export function lightClock(percent: number) {
  const beta = Math.min(99, Math.max(0, percent)) / 100;
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const reach = beta * gamma;
  const scale = Math.min(2.4, 1.85 / (reach + 0.22));
  return {
    gamma,
    reach,
    scale,
    at(t: number) {
      const phase = (t / gamma) % 2;
      return { x: reach * (phase - 1), y: 0.5 - Math.abs(phase - 1) };
    },
  };
}
