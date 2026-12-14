import { expect, test } from "./fixtures";

test.use({ viewport: { width: 320, height: 660 }, reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  test(`viz: controls, readings and axis labels fit at 200% text (${language})`, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/viz");
    const desk = page.locator(".viz-page");
    await expect(desk.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });

    for (const id of ["orbits", "hr", "lc", "spec", "cosmo"]) {
      const panel = page.locator(`#viz-panel-${id}`);
      await page.locator(`#viz-tab-${id}`).click();
      await expect(panel).toBeVisible();
      if (id !== "hr") await expect(panel.locator(".katex").first()).toBeVisible();
      const sampleLedger = panel.locator(id === "orbits" ? ".obs-details" : ".trace-reader details");
      await sampleLedger.locator("summary").click();
      await expect(sampleLedger.getByRole("table")).toBeVisible();
      await page.evaluate(async () => { await document.fonts.ready; });

      // The tab strip, equations and sample tables may scroll locally, never the instrument itself.
      const overflow = await desk.locator([
        "h1", "header", "[role=tabpanel]:visible", "button", "label", "summary", "dt", "dd",
        ".trace-reader", ".signal-settings", ".orbit-controls", ".nbody-console",
      ].join(", ")).evaluateAll(elements => elements
        .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
        .map(el => el.id || el.className || el.textContent?.trim().slice(0, 40)));
      expect.soft(overflow, id).toEqual([]);

      if (id === "orbits") continue;
      const major = panel.locator(".trace-column[data-minor=false] > span:visible");
      await expect(major).toHaveCount(id === "spec" ? 5 : 4);
      const ticks = panel.locator(".trace-column > span:visible, .trace-row > span:visible");
      const overlaps = await ticks.evaluateAll(elements => {
        const boxes = elements.map(el => el.getBoundingClientRect());
        return boxes.some((a, i) => boxes.slice(i + 1).some(b =>
          Math.min(a.right, b.right) + 2 > Math.max(a.left, b.left)
          && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)));
      });
      expect.soft(overlaps, id).toBe(false);

      if (id === "hr") {
        // The longest star name is wider than this viewport. It must not pin over the last column.
        const usable = await panel.locator(".trace-table").evaluate(port => {
          port.scrollLeft = port.scrollWidth;
          const cells = port.querySelectorAll("thead th");
          return cells[0].getBoundingClientRect().right <= cells[cells.length - 1].getBoundingClientRect().left;
        });
        expect(usable).toBe(true);
      }
      if (id === "cosmo" || id === "lc") {
        const formula = panel.locator(".signal-method [role=region]");
        await formula.press("ArrowRight");
        expect(await formula.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      }
    }
  });
}
