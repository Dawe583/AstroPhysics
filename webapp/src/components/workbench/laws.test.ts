import { expect, test } from "vitest";
import { series } from "@/lib/experiments";
import { laws } from "./laws";
import { roots } from "./roots";

// Rounded reference values in the displayed units, at each default input.
const reference: Record<string, number> = {
  "leo-v": 7.673, "leo-g": 8.694, "leo-e": -29.435, "leo-l": 51951,
  "leo-dv": 3.178, "leo-disc": 140.4, "leo-axis": 6945,
  "radar-range": 1498.962, "radio-loss": 152.09, "doppler-radio": -2418.34,
  "dist-mod": 5, "sky-motion": 47.4047, "sky-pair": 20,
  "ab-flux": 0.05755, "bol-mag": 4.74, "edd-lum": 1.26e32,
  "black-temp": 6.17, "virial-speed": 231.87, "disk-temp": 278.3,
  "thermal-width": 4.975,
};

for (const law of laws) {
  test(law.id + " reference", () => {
    expect(law.evaluate(law.range[1]) / reference[law.id]).toBeCloseTo(1, 3);
  });
}

const models = series.flat().concat(laws);
test("distinct calculator IDs", () => {
  expect(new Set(models.map(m => m.id)).size).toBe(models.length);
});
for (const law of models) {
  test(law.id + " inverse recovers input", () => {
    const [min, initial, max] = law.range;
    for (const x of [min, initial, max]) {
      const solutions = roots(law, law.evaluate(x));
      expect(solutions.some(v => Math.abs(v - x) <= 1e-7 * (max - min))).toBe(true);
    }
  });
}
