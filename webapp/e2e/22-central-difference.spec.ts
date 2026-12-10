import { test, expect } from "./fixtures";

for (const width of [390, 1440]) {
  const reducedMotion = width === 390 ? "reduce" : "no-preference";
  test.describe(`central difference at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 }, reducedMotion, hasTouch: width === 390, serviceWorkers: "block" });

    test("opens from week three, changes the measured error and controls the secant", async ({ page }) => {
      await page.goto("/");
      const navigation = page.getByRole("navigation", { name: width === 390 ? "Mobilní navigace" : "Hlavní navigace" });
      const studies = navigation.getByRole("link", { name: "Studium", exact: true });
      await studies.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("heading", { name: "Derivace a integrály" })).toBeVisible();
      const open = page.getByRole("button", { name: "Otevřít centrální diferenci" });
      await open.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog", { name: "Centrální diference: jak zvolit krok" });
      await expect(dialog).toBeFocused();

      const slider = dialog.getByRole("slider", { name: "Velikost kroku" });
      const readout = dialog.getByRole("region", { name: "Měření derivace" });
      const error = readout.locator("dd").last().locator("annotation");
      await expect(error).toHaveText(String.raw`9{,}00\times 10^{-4}`);
      await expect(dialog.getByRole("img", { name: "Absolutní chyba v logaritmických souřadnicích" })).toBeVisible();

      if (width === 390) {
        await expect(dialog.getByRole("button", { name: "Přehrát přiblížení" })).toHaveCount(0);
        await expect.poll(() => page.evaluate(() =>
          !!document.elementFromPoint(innerWidth / 2, innerHeight - 36)?.closest(".nm-modal-backdrop"),
        )).toBe(true);
      } else {
        const marker = dialog.getByTestId("secant-left");
        const initial = Number(await marker.getAttribute("cx"));
        await dialog.getByRole("button", { name: "Přehrát přiblížení" }).click();
        await expect.poll(async () => Number(await marker.getAttribute("cx"))).toBeGreaterThan(initial);
        await dialog.getByRole("button", { name: "Pozastavit" }).click();
        const stopped = await slider.inputValue();
        await page.waitForTimeout(440);
        await expect(slider).toHaveValue(stopped);
      }

      await slider.focus();
      await page.keyboard.press("End");
      await expect(slider).toHaveValue("44");
      await expect(slider).toHaveAttribute("aria-valuetext", "10 na −12");
      await expect(error).not.toHaveText(String.raw`9{,}00\times 10^{-4}`);
      await page.keyboard.press("ArrowLeft");
      await expect(slider).toHaveValue("43");
      await page.keyboard.press("Home");
      await expect(slider).toHaveValue("0");
      await expect(error).toHaveText(String.raw`9{,}00\times 10^{-4}`);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await dialog.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(await dialog.evaluate((el) => el.clientWidth));
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
    });
  });
}
