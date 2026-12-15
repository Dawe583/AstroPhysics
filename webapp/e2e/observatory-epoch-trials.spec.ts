import { expect, test } from "./fixtures";
import fold from "../src/data/trappist1-b-fold.json" with { type: "json" };

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"] as const) {
  const en = language === "en";
  const trial = en ? "Trial" : "Posun";
  const fieldLabel = en ? "Trial number" : "Číslo posunu";

  test(`epoch reader: keyboard shares one cursor across the page boundary and reset (${language})`, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/?ref=scan");
    const slider = page.getByRole("slider", { name: en ? "Epoch offset" : "Posun epochy" });
    const details = page.locator(".obs-details");
    const toggle = details.locator("summary");
    await slider.press("ArrowRight");
    await toggle.press("Enter");
    const selected = details.getByRole("button", { pressed: true });
    await expect(selected).toHaveAccessibleName(trial + " 623");
    const input = details.getByRole("textbox", { name: fieldLabel });
    await input.fill("16");
    await input.press("Enter");
    await expect(input).toBeFocused();
    await expect(slider).toHaveValue("15");
    await details.getByRole("button", { name: en ? "Back to chart" : "Zpět ke grafu" }).press("Enter");
    await expect(slider).toBeFocused();
    await slider.press("ArrowRight");
    await expect(selected).toHaveAccessibleName(trial + " 17");
    const row = details.getByRole("button", { name: trial + " 18", exact: true });
    await row.press("Space");
    await expect(row).toBeFocused();
    await expect(slider).toHaveValue("17");
    const value = fold.epoch_scan.depths_pct[17].toFixed(6).replace("-", "−");
    await expect(page.getByTestId("scan-depth")).toContainText(en ? value : value.replace(".", ","));
    await toggle.press("Enter");
    await toggle.press("Enter");
    await expect(selected).toHaveAccessibleName(trial + " 18");
    await slider.press("End");
    await expect(selected).toHaveAccessibleName(trial + " 1088");
    await page.getByRole("button", { name: en ? "Deepest dip" : "Nejhlubší pokles" }).press("Enter");
    await expect(selected).toHaveAccessibleName(trial + " 622");
    await expect(page).toHaveURL(/\/\?ref=scan$/);
  });

  test.describe(`epoch reader on phones (${language})`, () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 740 } });
    test("trial selection and local column scrolling at double text", async ({ page }) => {
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/");
      const details = page.locator(".obs-details");
      await details.locator("summary").tap();
      const pane = details.getByRole("region");
      const row = details.getByRole("button", { name: trial + " 623" });
      const hit = await row.boundingBox();
      expect(Math.min(hit!.width, hit!.height)).toBeGreaterThanOrEqual(44);
      await row.tap();
      await expect(row).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("slider")).toHaveValue("622");
      const field = details.getByRole("textbox", { name: fieldLabel });
      await field.fill("1088");
      await details.getByRole("button", { name: en ? "Go" : "Přejít", exact: true }).tap();
      await expect(details.getByRole("button", { pressed: true })).toHaveText("1088");
      await page.evaluate(async () => { await document.fonts.ready; });
      expect(await pane.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
      await page.locator("html").evaluate(el => { el.style.fontSize = "200%"; });
      await details.getByRole("button", { name: en ? "Next columns" : "Další sloupce" }).tap();
      await expect.poll(() => pane.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      await expect(details.getByRole("button", { pressed: true })).toHaveText("1088");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  });
}
