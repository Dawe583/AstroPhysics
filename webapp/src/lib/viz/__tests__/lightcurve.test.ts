import { describe, it, expect } from "vitest";
import { synthLightCurve, detectDips, fitDepth } from "../lightcurve";

const PERIOD = 40;
const DUR = 5;

function precisionRecall(data: { flux: number }[], detected: number[]) {
  const inTransit = (i: number) => i % PERIOD < DUR;
  const truth = data.map((_, i) => i).filter(inTransit);
  const tp = detected.filter(inTransit).length;
  return {
    precision: detected.length ? tp / detected.length : 0,
    recall: truth.length ? tp / truth.length : 0,
  };
}

describe("detectDips + fitDepth (LV5/LV6)", () => {
  it("recovers most transit points at depth 0.02 / noise 0.003", () => {
    const data = synthLightCurve(300, PERIOD, 0.02, DUR, 0.003);
    const detected = detectDips(data, 0.02);
    const { precision, recall } = precisionRecall(data, detected);
    expect(recall).toBeGreaterThan(0.5);
    expect(precision).toBeGreaterThan(0.8);
    const fit = fitDepth(data, detected);
    expect(Math.abs(fit.depth - 0.02)).toBeLessThan(0.006);
  });

  it("keeps precision at shallow depth 0.005 / noise 0.003 (MAD threshold)", () => {
    const data = synthLightCurve(300, PERIOD, 0.005, DUR, 0.003);
    const detected = detectDips(data, 0.005);
    const { precision } = precisionRecall(data, detected);
    expect(precision).toBeGreaterThan(0.6);
  });

  it("still detects at depth 0.02 / noise 0.01", () => {
    const data = synthLightCurve(300, PERIOD, 0.02, DUR, 0.01);
    const detected = detectDips(data, 0.02);
    const { precision, recall } = precisionRecall(data, detected);
    expect(detected.length).toBeGreaterThan(0);
    expect(precision).toBeGreaterThan(0.8);
    expect(recall).toBeGreaterThan(0.15);
  });

  it("returns empty for depth 0", () => {
    const data = synthLightCurve(300, PERIOD, 0.02, DUR, 0.003);
    expect(detectDips(data, 0)).toEqual([]);
  });
});
