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
  test("Epoch scan: signed minute labels stay legible at 200% in " + language, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/");
    const slider = page.getByRole("slider", { name: language === "en" ? "Epoch offset" : "Posun epochy" });
    await slider.press("ArrowRight");
    await expect(slider).toHaveValue("622");
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(() => document.fonts.ready);

    for (const width of [320, 390, 480, 1280]) {
      await page.setViewportSize({ width, height: 820 });
      const labels = page.locator(".epoch-grid-col > span:visible");
      await expect(labels).toHaveText(["-900", "-450", "0", "450", "900"]);
      const unreadable = await labels.evaluateAll(async nodes => {
        await new Promise(requestAnimationFrame);
        const plot = document.querySelector(".epoch-plot")!.getBoundingClientRect();
        const legend = document.querySelector(".epoch-legend")!.getBoundingClientRect();
        const title = document.querySelector(".epoch-axis-time")!.getBoundingClientRect();
        const boxes = nodes.map(node => node.getBoundingClientRect());
        return nodes.filter((node, i) => {
          const box = boxes[i];
          const tick = node.parentElement!.getBoundingClientRect();
          return Math.abs((box.left + box.right) / 2 - tick.left) > 1.5 ||
            box.top < Math.max(plot.bottom, legend.bottom) || box.bottom > title.top ||
            box.left < title.left || box.right > title.right ||
            // Even the two middle labels must read as separate signed values.
            boxes.slice(i + 1).some(other =>
              box.right + 4 > other.left && box.top < other.bottom && box.bottom > other.top);
        }).map(node => node.textContent);
      });
      expect.soft(unreadable, width + "px").toEqual([]);
    }
  });
}
