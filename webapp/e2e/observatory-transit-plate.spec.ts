import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  test("Transit plate: readable key and separate illustration credit (" + language + ")", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const plate = page.locator(".transit-art");
    const caption = plate.locator("figcaption");
    await expect(caption).toContainText(language === "en" ? "Illustration · not a TESS image" : "Ilustrace · nikoli snímek TESS");
    await expect(caption).toContainText("TRAPPIST-1 b");
    await expect(plate.locator("svg text")).toHaveCount(0);

    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(async () => { await document.fonts.ready; });
      const fit = await plate.evaluate(figure => {
        const key = figure.querySelector("figcaption")!;
        const box = key.getBoundingClientRect();
        const art = figure.querySelector("svg")!.getBoundingClientRect();
        const frame = figure.getBoundingClientRect();
        const labels = Array.from(key.children);
        return labels.length === 2 && labels.every(label => parseFloat(getComputedStyle(label).fontSize) >= 12)
          && box.top >= art.bottom - 1 && box.bottom <= frame.bottom + 1
          && box.left >= Math.max(0, frame.left) - 1 && box.right <= Math.min(innerWidth, frame.right) + 1
          && key.scrollWidth <= key.clientWidth + 1;
      });
      expect(fit, "Plate key fits at " + width + "px").toBe(true);
    }
  });
}
