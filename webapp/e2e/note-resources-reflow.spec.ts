import { expect, test } from "./fixtures";

test.use({
  viewport: { width: 320, height: 820 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
  serviceWorkers: "block",
  launchOptions: async ({ launchOptions }, provide) => {
    await provide({ ...launchOptions, args: [...(launchOptions.args ?? []), "--blink-settings=defaultFontSize=32"] });
  },
});

for (const language of ["cs", "en"]) {
  test("Notes: resource titles and focused links fit at 200% in " + language, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research");
    const links = page.locator(".notebook .ap-charts").getByRole("link");
    await expect(links).toHaveCount(8);
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(() => document.fonts.ready);

    // Check whole sources on real Tab stops, including the wider rail and the grid.
    for (const width of [320, 640, 768]) {
      await page.setViewportSize({ width, height: 820 });
      await page.locator(".research-note .note-actions button").last().focus();
      const clipped: string[] = [];
      for (const link of await links.all()) {
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
        const cut = await link.evaluate(async anchor => {
          await new Promise(requestAnimationFrame);
          const card = anchor.parentElement!;
          const box = card.getBoundingClientRect();
          const strip = card.parentElement!.getBoundingClientRect();
          const target = anchor.getBoundingClientRect();
          const visible = box.left >= strip.left - 1 && box.right <= strip.right + 1 &&
            target.left >= strip.left + 4 && target.right <= strip.right - 4 && target.height >= 44 &&
            anchor.scrollWidth <= anchor.clientWidth + 1;
          return visible ? null : card.querySelector("p")!.textContent;
        });
        if (cut) clipped.push(cut);
      }
      expect.soft(clipped, "Cut sources at " + width).toEqual([]);
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}
