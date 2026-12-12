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

  // A 260px statistics column used to leave a 21px SVG with no line at 1024px.
  await page.setViewportSize({ width: 1024, height: 840 });
  await expect.poll(async () => chart.evaluate(n => n.getBoundingClientRect().width)).toBeGreaterThan(180);
  await page.getByRole("textbox", { name: "Light-curve CSV data" }).fill("time,mag\n100,12.3\n0,12.1\n1,12.4");
  const frame = page.locator("#lab-panel-analyza .lab-plot");
  const cursor = frame.locator(".lab-probe");
  const reader = frame.getByRole("slider", { name: "Observation" });
  await expect(reader).toHaveAttribute("aria-valuetext", /1 \/ 3.*0.*12\.1 mag/);
  await chart.focus();
  await page.keyboard.press("ArrowRight");
  await expect(reader).toHaveAttribute("aria-valuetext", /2 \/ 3.*1.*12\.4 mag/);
  // A category axis draws the middle record at 50%, not 1%.
  for (const width of [320, 1024, 1080, 1120, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const pos = await cursor.evaluate(node => {
      const probe = node.getBoundingClientRect();
      const bounds = node.parentElement!.getBoundingClientRect();
      return { x: (probe.left + probe.width / 2 - bounds.left) / bounds.width, width: bounds.width, height: bounds.height };
    });
    expect(pos.width).toBeGreaterThan(145);
    expect(pos.height).toBeGreaterThanOrEqual(160);
    expect(pos.x).toBeCloseTo(0.01, 3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await reader.press("End");
  await expect(reader).toHaveAttribute("aria-valuetext", /3 \/ 3.*100.*12\.3 mag/);
  await frame.locator("summary").click();
  await expect(frame.locator("tbody tr")).toHaveCount(3);
  await expect(frame.locator("tbody tr[aria-current]")).toContainText("12.3");
  await page.evaluate(() => { document.documentElement.dataset.highContrast = "true"; });
  await expect(cursor).toHaveCSS("transition-property", "none");
  await reader.press("Home");
  await expect(frame.locator("tbody tr[aria-current] th")).toHaveText("1");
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
  const editor = page.getByRole("textbox", { name: "CSV data světelné křivky" });
  await editor.fill("time,mag\n-1,12.3\n-1,12.4\n0,12.1");
  const reader = page.getByRole("slider", { name: "Pozorování", exact: true });
  await reader.press("ArrowRight");
  await expect(reader).toHaveAttribute("aria-valuetext", /2 \/ 3.*−1.*12,4 mag/);
  await editor.fill("time,mag\n-1,12.3");
  await expect(reader).toHaveAttribute("aria-valuetext", /1 \/ 1.*−1.*12,3 mag/);
  await editor.fill("time,mag");
  await expect(chart).toHaveCount(0);
  await expect(reader).toHaveCount(0);
});
