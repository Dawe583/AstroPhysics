import type { Experiment } from "@/lib/experiments/types";

// Find separate crossings, including non-monotone laws such as beats.
export function roots(m: Experiment, y: number) {
  const [lo, , hi] = m.range;
  if (m.id === "beat")
    return y < 0
      ? []
      : [...new Set([440 - y, 440 + y])].filter((x) => x >= lo && x <= hi);
  const result: number[] = [];
  const f = (x: number) => m.evaluate(x) - y;
  let prev = lo;
  for (let i = 1; i <= 256; i++) {
    let a = prev,
      b = (prev = i === 256 ? hi : lo + ((hi - lo) * i) / 256);
    if (f(a) * f(b) > 0) continue;
    for (let j = 0; j < 52; j++) {
      const mid = (a + b) / 2;
      if (f(a) * f(mid) <= 0) b = mid;
      else a = mid;
    }
    const x = f(a) === 0 ? a : f(b) === 0 ? b : (a + b) / 2;
    if (
      Math.abs(f(x)) <= 1e-8 * Math.max(Math.abs(y), 1e-20) &&
      !result.some((v) => Math.abs(v - x) < (hi - lo) * 1e-10)
    )
      result.push(x);
  }
  return result;
}
