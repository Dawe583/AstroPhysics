import { test, expect } from "./fixtures";

test("Week 10 two-state lab is keyboard accessible and responsive", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/studies");

  const lab = page.getByRole("region", { name: "A two-state system: where does entropy come from?" });
  await expect(lab).toBeVisible();
  const gapSlider = page.getByRole("slider", { name: /Energy gap/ });
  const temperatureSlider = page.getByRole("slider", { name: /Bath temperature/ });
  await expect(gapSlider).toHaveValue("100");
  await gapSlider.focus();
  await page.keyboard.press("End");
  await expect(gapSlider).toHaveValue("500");
  await page.keyboard.press("Home");
  await expect(gapSlider).toHaveValue("5");
  await temperatureSlider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(temperatureSlider).toHaveValue("101");

  await page.getByText("Derive the values").click();
  await expect(lab.locator(".katex").first()).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(lab.locator("svg[role=img]")).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
});

test("Week 10 lab uses the existing Czech translation", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "cs"));
  await page.goto("/studies");
  await expect(page.getByRole("region", { name: "Dvoustavový systém: odkud se bere entropie?" })).toBeVisible();
  await expect(page.getByText("Energetická mezera Δ/kB")).toBeVisible();
});
