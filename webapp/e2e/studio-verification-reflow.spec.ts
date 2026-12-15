import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  for (const width of [320, 390]) {
    test(`Studio: verification stays readable after a mass adjustment at 200% (${language}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/viz?tab=studio");
      const studio = page.locator("#viz-panel-studio");
      const tab = studio.locator("#studio-tab-black-hole");
      await expect(tab).toHaveAttribute("aria-selected", "true");
      await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
      await tab.focus();
      const mass = studio.locator("#studio-panel-black-hole").getByRole("slider").nth(1);
      for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
      await expect(mass).toBeFocused();
      await expect(mass).toHaveValue("1");
      await page.keyboard.press("ArrowRight");
      await expect(mass).toHaveValue("1.05");
      await expect(mass).toBeFocused();

      const results = studio.locator('span[lang="en"]');
      await expect(results).toHaveText(Array(5).fill("PASS"));
      await expect(studio.locator('div:has(> span[lang="en"]) .katex-mathml math')).toHaveCount(5);
      const fits = await results.evaluateAll(async badges => {
        await document.fonts.ready;
        const viewport = document.documentElement.clientWidth;
        return document.documentElement.scrollWidth <= viewport + 1 && badges.every(badge => {
          const row = badge.parentElement!;
          const { left, right } = row.getBoundingClientRect();
          return badge.scrollWidth <= badge.clientWidth + 1 && [badge, ...row.querySelectorAll(".katex-base")].every(el => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && box.left >= Math.max(0, left) - 1
              && box.right <= Math.min(viewport, right) + 1;
          });
        });
      });
      expect(fits).toBe(true);
    });
  }
}
