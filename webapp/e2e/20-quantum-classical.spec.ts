import { test, expect } from "./fixtures";

test("Week 11 oscillator lab works by keyboard and at mobile and desktop widths", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/studies");

  const lab = page.getByRole("region", { name: "When does an oscillator behave classically?" });
  await expect(lab).toBeVisible();
  const gap = lab.getByRole("slider", { name: /Quantum gap/ });
  const temperature = lab.getByRole("slider", { name: /Bath temperature/ });
  await gap.focus();
  await page.keyboard.press("End");
  await expect(gap).toHaveValue("500");
  await page.keyboard.press("Home");
  await expect(gap).toHaveValue("5");
  await temperature.focus();
  await page.keyboard.press("End");
  await expect(temperature).toHaveValue("1000");
  await page.getByRole("button", { name: "High T · classical limit" }).click();
  await expect(gap).toHaveValue("10");
  await expect(lab.locator(".nm-inset").filter({ hasText: "Heat capacity / kB" }).locator('[aria-live="polite"]')).toHaveText("1.000");
  await page.getByRole("button", { name: "Low T · quantum regime" }).click();
  await expect(gap).toHaveValue("100");
  await expect(temperature).toHaveValue("10");
  await expect(lab.locator(".nm-inset").filter({ hasText: "Zero-point-inclusive energy / ħω" }).locator('[aria-live="polite"]')).toHaveText("0.500");
  await expect(lab.getByRole("img", { name: /Quantum oscillator heat capacity/ })).toBeVisible();

  await page.getByText("Derivation and limits").click();
  await expect(lab.locator(".katex").first()).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(lab.locator("svg[role=img]")).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
});

test("Week 11 lab follows the Czech language selection", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "cs"));
  await page.goto("/studies");
  await expect(page.getByRole("region", { name: "Kdy se oscilátor chová klasicky?" })).toBeVisible();
  await expect(page.getByText("Kvantová mezera ħω/kB")).toBeVisible();
});
