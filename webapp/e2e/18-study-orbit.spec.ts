import { test, expect } from "./fixtures";

for (const width of [390, 1440]) {
  const reducedMotion = width === 390 ? "reduce" : "no-preference";

  test.describe(`orbit study exercise at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 }, reducedMotion, hasTouch: width === 390 });

    test("opens from week eight and compares both ends of the orbit", async ({ page }) => {
      await page.goto("/studies");
      const open = page.getByRole("button", { name: "Otevřít orbitální cvičení" });
      await expect(open).toBeVisible();
      await open.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog", { name: "Co se na oběžné dráze zachovává?" });
      await expect(dialog).toBeFocused();
      if (width === 390) {
        await expect.poll(() => page.evaluate(() =>
          !!document.elementFromPoint(innerWidth / 2, innerHeight - 36)?.closest(".nm-modal-backdrop"),
        )).toBe(true);
        const plot = dialog.getByRole("img", { name: /dr[aá]ha/i });
        await expect(plot).toBeVisible();
        expect((await plot.boundingBox())?.width).toBeLessThanOrEqual(210);
      }

      const readout = page.getByRole("region", { name: "Měření na dráze" });
      const measurements = readout.locator("dd annotation");
      await expect(measurements).toHaveCount(4);
      await expect(readout.getByText("Pericentrum")).toBeVisible();
      await expect(measurements.nth(0)).toHaveText(String.raw`0{,}400\,\mathrm{au}`);
      const [, nearSpeed, nearEnergy, nearMomentum] = await measurements.allTextContents();

      const apocenter = page.getByRole("button", { name: "Apocentrum" });
      await apocenter.focus();
      await page.keyboard.press("Enter");
      await expect(apocenter).toBeFocused();
      await expect(apocenter).toHaveAttribute("aria-pressed", "true");
      await expect(readout.getByText("Apocentrum")).toBeVisible();
      await expect(measurements.nth(0)).toHaveText(String.raw`1{,}600\,\mathrm{au}`);
      await expect(measurements.nth(1)).not.toHaveText(nearSpeed);
      await expect(measurements.nth(2)).toHaveText(nearEnergy);
      await expect(measurements.nth(3)).toHaveText(nearMomentum);
      const marker = page.getByTestId("orbit-marker");
      await expect(marker).toHaveCSS("transition-property", reducedMotion === "reduce" ? "none" : "opacity");
      if (reducedMotion === "no-preference") await expect(marker).toHaveCSS("transition-duration", "0.2s");

      const eccentricity = page.getByRole("slider", { name: "Excentricita" });
      await eccentricity.focus();
      await page.keyboard.press("Home");
      await expect(eccentricity).toHaveValue("0");
      await expect(measurements.nth(0)).toHaveText(String.raw`1{,}000\,\mathrm{au}`);
      const pericenter = dialog.getByRole("button", { name: "Pericentrum" });
      if (width === 390) await pericenter.tap();
      else await pericenter.click();
      await expect(measurements.nth(0)).toHaveText(String.raw`1{,}000\,\mathrm{au}`);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const explanation = page.getByText("Zkontrolovat pozorování");
      await explanation.focus();
      await page.keyboard.press("Enter");
      const relation = dialog.getByRole("region", { name: "Měrná energie, měrný moment hybnosti a gravitační parametr" });
      await expect(relation.locator("math")).toBeAttached();
      expect(await dialog.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(await dialog.evaluate((element) => element.clientWidth));
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
    });
  });
}
