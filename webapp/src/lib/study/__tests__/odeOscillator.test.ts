import { describe, expect, it } from "vitest";
import { compareOscillator, OSCILLATOR_PERIOD } from "../odeOscillator";

describe("Euler and RK4 on the same harmonic oscillator", () => {
  it("compares both methods to the exact solution on the same time grid", () => {
    const { step, samples } = compareOscillator(16);
    expect(samples).toHaveLength(17);
    expect(samples[0]).toEqual({
      t: 0, exactX: 1,
      euler: { x: 1, v: 0, error: 0 },
      rk4: { x: 1, v: 0, error: 0 },
    });
    expect(samples[4].t).toBeCloseTo(Math.PI / 2);
    expect(samples[4].exactX).toBeCloseTo(0);
    expect(samples[16].t).toBe(OSCILLATOR_PERIOD);
    expect(samples[16].exactX).toBeCloseTo(1);
    expect(samples[1].euler.x).toBe(1);
    expect(samples[1].euler.v).toBe(-step);
    expect(samples[1].rk4.x).toBeCloseTo(1 - step ** 2 / 2 + step ** 4 / 24, 12);
    expect(samples[1].rk4.v).toBeCloseTo(-step + step ** 3 / 6, 12);
  });

  it("measures the final two-coordinate error and resolves both convergence orders", () => {
    const coarse = compareOscillator(64).samples[64];
    const fine = compareOscillator(128).samples[128];
    const exactVelocity = -Math.sin(OSCILLATOR_PERIOD);

    for (const method of ["euler", "rk4"] as const) {
      expect(fine[method].error).toBeCloseTo(
        Math.hypot(fine[method].x - 1, fine[method].v - exactVelocity), 14,
      );
      expect(fine[method].error).toBeLessThan(coarse[method].error);
    }
    expect(coarse.euler.error / fine.euler.error).toBeGreaterThan(1.8);
    expect(coarse.euler.error / fine.euler.error).toBeLessThan(2.4);
    expect(coarse.rk4.error / fine.rk4.error).toBeGreaterThan(15.5);
    expect(coarse.rk4.error / fine.rk4.error).toBeLessThan(16.5);
  });
});
