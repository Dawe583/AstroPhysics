import { expect, test } from "./fixtures";

test.use({
  viewport: { width: 320, height: 740 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
  // Exercise native 200% text, including rem-based media queries.
  launchOptions: async ({ launchOptions }, use) => {
    await use({ ...launchOptions, args: [...(launchOptions.args ?? []), "--blink-settings=defaultFontSize=32"] });
  },
});

for (const language of ["cs", "en"]) {
  test(`Lab calculators reflow at 320px with 200% text (${language})`, async ({ page }) => {
    await page.addInitScript((lang) => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/lab");
    const cards = page.locator(".calc-grid .calc-card");
    await expect(cards.locator(".katex")).toHaveCount(9);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");

    const headings = page.locator("main h1, .calc-grid h3");
    await expect(headings).toHaveCount(10);
    const overflow = await headings.evaluateAll((items) => items
      .filter((item) => item.scrollWidth > item.clientWidth + 1)
      .map((item) => item.textContent));
    expect(overflow).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(page.getByTestId("dock-bar")).toBeInViewport({ ratio: 1 });

    const first = cards.first();
    const formula = first.getByRole("region");
    await formula.press("ArrowRight");
    await expect.poll(() => formula.evaluate((item) => item.scrollLeft)).toBeGreaterThan(0);
    await page.keyboard.press("Tab");
    await expect(first.getByRole("spinbutton").first()).toBeFocused();
    const result = first.locator(".calc-result");
    const previous = await result.innerText();
    await page.keyboard.press("ArrowUp");
    await expect(result).not.toHaveText(previous);
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });
}
