import { expect, test } from "./fixtures";

test.use({
  viewport: { width: 568, height: 320 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
  serviceWorkers: "block",
  launchOptions: async ({ launchOptions }, provide) => {
    await provide({ ...launchOptions, args: [...(launchOptions.args ?? []), "--blink-settings=defaultFontSize=32"] });
  },
});

for (const language of ["cs", "en"]) {
  test("Research: Copy text focus clears the header and dock in " + language, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=zdroje");
    const panel = page.locator("#research-panel-zdroje");
    const input = panel.getByRole("textbox");
    const copy = panel.getByRole("button", { name: language === "cs" ? "Kopírovat text" : "Copy text" });
    await expect(input).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(() => document.fonts.ready);

    await page.locator("#research-tab-zdroje").press("Tab");
    await expect(panel).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(input).toBeFocused();
    for (const key of ["Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      await expect(copy).toBeFocused();
      const bounds = await copy.evaluate(async button => {
        await new Promise(requestAnimationFrame);
        const box = button.getBoundingClientRect();
        const header = document.querySelector(".atlas-topbar")!.getBoundingClientRect();
        const dock = document.querySelector(".atlas-dock")!.getBoundingClientRect();
        const style = getComputedStyle(button);
        const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        return {
          focused: button.matches(":focus-visible") && parseFloat(style.outlineWidth) > 0,
          above: box.top - ring - header.bottom,
          below: dock.top - box.bottom - ring,
          target: button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
        };
      });
      expect.soft(bounds.focused && bounds.target, key).toBe(true);
      expect.soft(Math.min(bounds.above, bounds.below), key).toBeGreaterThanOrEqual(0);
      if (key === "Tab") {
        await page.keyboard.press("Tab");
        await expect(panel.getByRole("link").first()).toBeFocused();
      }
    }
  });
}
