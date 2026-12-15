import { expect, test } from "./fixtures";

test.use({
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
  serviceWorkers: "block",
  launchOptions: async ({ launchOptions }, use) => {
    await use({ ...launchOptions, args: [...(launchOptions.args ?? []), "--blink-settings=defaultFontSize=32"] });
  },
});

for (const language of ["cs", "en"]) {
  for (const width of [320, 390]) {
    test(`Tour offline check stays inside its card at 200% text (${language}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript(lang => {
        localStorage.setItem("astrophysics-language", lang);
        localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ tasks: [], notes: [], projects: [] }));
      }, language);
      await page.goto("/prehled");
      const finish = page.getByRole("button", { name: language === "cs" ? "Ukončit" : "Finish", exact: true });
      const check = page.getByRole("button", { name: language === "cs" ? "Zkontrolovat" : "Check", exact: true });
      await expect(check).toBeVisible();
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await page.evaluate(() => document.fonts.ready);

      await finish.focus();
      await page.keyboard.press("Tab");
      await expect(check).toBeFocused();
      const fits = async () => {
        await expect(check).toBeInViewport({ ratio: 1 });
        expect(await check.evaluate(button => {
          const box = button.getBoundingClientRect();
          const panel = button.parentElement!;
          const card = panel.getBoundingClientRect();
          const style = getComputedStyle(button);
          const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
          const label = document.createRange();
          label.selectNodeContents(button);
          const title = document.createRange();
          title.selectNodeContents(panel.querySelector("h2")!);
          return button.matches(":focus-visible") && ring > 0
            && title.getClientRects().length <= 3
            && box.left - ring >= card.left && box.right + ring <= card.right
            && Array.from(label.getClientRects()).every(line => line.left >= box.left && line.right <= box.right);
        })).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await expect(page.getByTestId("dock-bar")).toBeInViewport({ ratio: 1 });
      };
      await fits();
      await page.keyboard.press("Enter");
      await expect(check.locator("..").getByRole("listitem")).toHaveCount(3);
      await expect(check).toBeFocused();
      await fits();
      await page.keyboard.press("Shift+Tab");
      await expect(finish).toBeFocused();
    });
  }
}
