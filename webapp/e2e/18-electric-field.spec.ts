import { test, expect } from "./fixtures";

test("electric field lab works by keyboard and fits at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/studies");

  const launch = page.getByRole("button", { name: "Otevřít laboratoř elektrického pole" });
  await launch.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Elektrické pole a superpozice" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".katex").first()).toBeVisible();
  await page.getByRole("button", { name: "Dva kladné" }).click();

  const y = page.getByRole("slider", { name: "Souřadnice měřicího bodu y v metrech" });
  await y.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowDown");
  await expect(page.getByText("Poloha měřicího bodu y = 0.0 m")).toBeVisible();
  const magnitude = dialog.locator("div.nm-inset-sm").filter({ hasText: "|E| [N/C]" });
  await expect(magnitude).toContainText("0");

  const layout = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.client);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(launch).toBeFocused();
});

test("electric field lab fits and updates at desktop width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/studies");
  await page.getByRole("button", { name: "Otevřít laboratoř elektrického pole" }).click();
  const dialog = page.getByRole("dialog", { name: "Elektrické pole a superpozice" });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Dipól" }).click();
  const x = page.getByRole("slider", { name: "Souřadnice měřicího bodu x v metrech" });
  await x.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Poloha měřicího bodu x = 0.1 m")).toBeVisible();
  const layout = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.client);
});
