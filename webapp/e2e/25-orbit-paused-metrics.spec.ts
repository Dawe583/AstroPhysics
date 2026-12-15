import { test, expect } from "./fixtures";

test("paused orbit metrics match the selected initial conditions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/viz");

  const simulator = page.getByRole("heading", { name: "Orbitální simulátor (N-těles, canvas 2D)" }).locator("xpath=..");
  await expect(simulator).toBeVisible();
  await expect(simulator.getByRole("button", { name: "Spustit" })).toBeVisible();

  const energy = simulator.locator(".nm-inset").filter({ hasText: "Celková energie" });
  const momentum = simulator.locator(".nm-inset").filter({ hasText: "Moment hybnosti" });
  await expect(energy).toContainText("E = -14.81");
  await expect(momentum).toContainText("447.75");
  const solarEnergy = await energy.innerText();

  await simulator.getByLabel("Preset").selectOption("custom");
  await expect(energy).not.toHaveText(solarEnergy);
  const customEnergy = await energy.innerText();

  const eccentricity = simulator.getByRole("slider", { name: /Excentricita/ });
  await eccentricity.focus();
  await eccentricity.press("Home");
  await expect(simulator.getByText("Excentricita: 0.00")).toBeVisible();
  await expect(energy).not.toHaveText(customEnergy);

  await page.waitForTimeout(200);
  await expect(energy).not.toHaveText("Celková energie E = 0.00");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  await expect(simulator.getByRole("button", { name: "Spustit" })).toBeVisible();
});
