import { test, expect } from "./fixtures";

test("light-curve chart has a localized accessible name and description at mobile and desktop sizes", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab");
  await page.getByRole("tab", { name: "Data analysis" }).click();

  const chart = page.getByRole("application", { name: "Light curve chart" });
  await expect(chart).toBeVisible();
  await expect(chart).toHaveAccessibleDescription(
    "Measured magnitude over time; time uses the input data's units. A lower magnitude means a brighter object. Use the arrow keys to move through points.",
  );
  await chart.focus();
  await expect(chart).toBeFocused();
  await page.keyboard.press("ArrowRight");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(chart).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
});

test("light-curve chart name and description follow the Czech language selection", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "cs"));
  await page.goto("/lab");
  await page.getByRole("tab", { name: "Analýza dat" }).click();
  const chart = page.getByRole("application", { name: "Graf světelné křivky" });
  await expect(chart).toBeVisible();
  await expect(chart).toHaveAccessibleDescription(
    "Měřená magnituda v čase; čas používá jednotky vstupních dat. Nižší magnituda znamená jasnější objekt. Šipkami lze procházet body.",
  );
});
