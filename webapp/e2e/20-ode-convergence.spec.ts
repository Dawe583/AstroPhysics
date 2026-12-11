import { test, expect } from "./fixtures";

for (const width of [390, 1440]) {
  const reducedMotion = width === 390 ? "reduce" : "no-preference";
  test.describe(`ODE exercise at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 }, reducedMotion, hasTouch: width === 390 });

    test("compares both methods and lets the learner inspect the steps", async ({ page }) => {
      await page.goto("/studies");
      const open = page.getByRole("button", { name: "Otevřít srovnání Euler a RK4" });
      await expect(open).toBeVisible();
      await open.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog", { name: "Euler a RK4: globální chyba" });
      await expect(dialog).toBeFocused();

      const table = dialog.getByRole("table", { name: "Globální chyba" });
      const errorCells = (name: string) => table.getByRole("row", { name: new RegExp(name) }).getByRole("cell");
      const finalError = (name: string) => errorCells(name).last().locator("annotation");
      await expect(finalError("Euler")).toBeAttached();
      await expect(finalError("RK4")).toBeAttached();
      const before = await Promise.all([finalError("Euler").textContent(), finalError("RK4").textContent()]);
      const size = dialog.getByRole("combobox", { name: "Velikost kroku" });
      await size.focus();
      await page.keyboard.press("ArrowDown");
      await expect(size).toHaveValue("32");
      await expect(finalError("Euler")).not.toHaveText(before[0]!);
      await expect(finalError("RK4")).not.toHaveText(before[1]!);

      const timeline = dialog.getByRole("slider", { name: "Krok průběhu" });
      await expect(timeline).toHaveValue("32");
      const reset = dialog.getByRole("button", { name: "Na začátek" });
      if (width === 390) {
        await expect(dialog.getByRole("button", { name: "Přehrát" })).toHaveCount(0);
        await reset.tap();
        await expect(errorCells("Euler").first().locator("annotation")).toHaveText("0");
        await expect(errorCells("RK4").first().locator("annotation")).toHaveText("0");
        await timeline.focus();
        await page.keyboard.press("ArrowRight");
        await expect(timeline).toHaveValue("1");
        await expect(errorCells("Euler").first().locator("annotation")).not.toHaveText("0");
        await expect.poll(() => page.evaluate(() =>
          !!document.elementFromPoint(innerWidth / 2, innerHeight - 36)?.closest(".nm-modal-backdrop"),
        )).toBe(true);
      } else {
        await dialog.getByRole("button", { name: "Přehrát" }).click();
        await expect.poll(async () => Number(await timeline.inputValue())).toBeGreaterThan(0);
        await dialog.getByRole("button", { name: "Pozastavit" }).click();
        const paused = Number(await timeline.inputValue());
        expect(paused).toBeLessThan(32);
        await page.waitForTimeout(400);
        await expect(timeline).toHaveValue(String(paused));
        await dialog.getByRole("button", { name: "Přehrát" }).click();
        await expect.poll(async () => Number(await timeline.inputValue())).toBeGreaterThan(paused);
        await reset.click();
        await expect(timeline).toHaveValue("0");
      }

      await expect(dialog.getByRole("img", { name: "Průběh polohy harmonického oscilátoru" })).toBeVisible();
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
    });
  });
}
