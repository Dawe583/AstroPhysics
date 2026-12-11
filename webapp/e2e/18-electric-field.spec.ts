import { test, expect } from "./fixtures";

function modelPoint(box: { x: number; y: number; width: number; height: number }, x: number, y: number) {
  return { x: box.x + ((x + 2) / 4) * box.width, y: box.y + ((2 - y) / 4) * box.height };
}

async function openFieldLab(page: import("@playwright/test").Page) {
  await page.goto("/studies");
  const launch = page.getByRole("button", { name: "Otevřít laboratoř elektrického pole" });
  await launch.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Elektrické pole a superpozice" });
  await expect(dialog).toBeVisible();
  return { dialog, launch };
}

test("electric field lab supports keyboard and touch dragging at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { dialog, launch } = await openFieldLab(page);
  await expect(dialog.locator(".katex").first()).toBeVisible();

  const chargeX = dialog.getByRole("slider", { name: "Poloha kladný náboj 1, osa x v metrech" });
  const chargeMarker = dialog.getByRole("button", { name: /Náboj 1, kladný/ });
  await chargeMarker.focus();
  await page.keyboard.press("ArrowRight");
  await expect(chargeX).toHaveValue("-0.6");

  const map = dialog.locator("svg[aria-labelledby='field-map-title field-map-description']");
  const box = await map.boundingBox();
  expect(box).not.toBeNull();
  const start = modelPoint(box!, -0.6, 0);
  const end = modelPoint(box!, -0.2, 0.4);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ id: 1, x: start.x, y: start.y, radiusX: 4, radiusY: 4, force: 1 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ id: 1, x: start.x + 18, y: start.y - 18, radiusX: 4, radiusY: 4, force: 1 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ id: 1, x: end.x, y: end.y, radiusX: 4, radiusY: 4, force: 1 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => chargeX.inputValue()).not.toBe("-0.6");

  await dialog.getByRole("button", { name: "Vrátit předvolbu" }).click();
  await expect(chargeX).toHaveValue("-0.7");
  await dialog.getByRole("button", { name: "Jeden náboj" }).click();
  const probeY = dialog.getByRole("slider", { name: "Souřadnice měřicího bodu y v metrech" });
  await probeY.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowDown");
  await expect(dialog.getByTestId("field-insight")).toContainText("Bodová singularita");
  await expect(dialog.locator("div.nm-inset-sm").filter({ hasText: "|E| [N/C]" })).toContainText("—");
  expect(await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  const layout = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.client);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(launch).toBeFocused();
});

test("electric field lab supports pointer drag and dynamic cancellation at 1440px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const { dialog } = await openFieldLab(page);
  const chargeX = dialog.getByRole("slider", { name: "Poloha kladný náboj 1, osa x v metrech" });
  const map = dialog.locator("svg[aria-labelledby='field-map-title field-map-description']");
  await map.scrollIntoViewIfNeeded();
  const box = await map.boundingBox();
  expect(box).not.toBeNull();
  const start = modelPoint(box!, -0.7, 0);
  const end = modelPoint(box!, -0.2, 0.5);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => chargeX.inputValue()).toBe("-0.2");

  await dialog.getByRole("button", { name: "Vrátit předvolbu" }).click();
  await dialog.getByRole("button", { name: "Dva kladné" }).click();
  const probeY = dialog.getByRole("slider", { name: "Souřadnice měřicího bodu y v metrech" });
  await probeY.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowDown");
  await expect(dialog.getByTestId("field-insight")).toContainText("V tomto bodě se pole ruší");
  await expect(dialog.locator("div.nm-inset-sm").filter({ hasText: "|E| [N/C]" })).toContainText("0");
  await expect(dialog.locator("svg[aria-labelledby='field-map-title field-map-description'] text").filter({ hasText: "E = 0" })).toBeVisible();

  await dialog.getByRole("button", { name: "Dipól" }).click();
  await expect(dialog.getByTestId("field-insight")).toContainText("Potenciál se ruší, pole ne");
  await expect(dialog.locator("svg[aria-labelledby='field-map-title field-map-description'] text").filter({ hasText: "V = 0" })).toBeVisible();
  await expect(dialog.locator(".katex").first()).toBeVisible();
  const layout = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.client);
});
