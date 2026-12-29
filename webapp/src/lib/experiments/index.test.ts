import { test, expect } from "vitest";
import { series } from "./index";

for (const item of series.flat()) {
  test(item.id, () => {
    const [min, x, max, expected] = item.range;
    expect(min < x && x < max).toBe(true);
    expect(Math.abs(item.evaluate(x) - expected)).toBeLessThan(
      Math.max(1e-10, Math.abs(expected) * 0.002),
    );
    for (let i = 0; i <= 100; i++)
      expect(
        Number.isFinite(item.evaluate(min + ((max - min) * i) / 100)),
      ).toBe(true);
    expect(item.evaluate(min)).not.toBe(item.evaluate(max));
  });
}
test("unique URL keys", () =>
  expect(new Set(series.flat().map((e) => e.id)).size).toBe(
    series.flat().length,
  ));
