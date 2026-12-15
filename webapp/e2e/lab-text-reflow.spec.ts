import { expect, test } from "./fixtures";

test.use({
  viewport: { width: 320, height: 740 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
  // Exercise native 200% text, including rem-based media queries.
  launchOptions: async ({ launchOptions }, provide) => {
    await provide({ ...launchOptions, args: [...(launchOptions.args ?? []), "--blink-settings=defaultFontSize=32"] });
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

  test(`Lab constants: keep readings intact and copy by keyboard at 200% (${language})`, async ({ page }) => {
    await page.addInitScript(lang => {
      localStorage.setItem("astrophysics-language", lang);
      Object.defineProperty(navigator, "clipboard", { value: {
        writeText: async (value: string) => { document.body.dataset.copied = value; },
      } });
    }, language);
    await page.goto("/lab?tab=konstanty");
    const panel = page.locator("#lab-panel-konstanty");
    const search = panel.getByRole("textbox", { name: language === "en" ? "Search constants" : "Hledat konstantu" });
    await expect(search).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(() => document.fonts.ready);

    const values = panel.locator(".mono");
    await expect(values).toContainText(["6.67430×10^-11 m³·kg⁻¹·s⁻²", "96485.33212331001 C·mol⁻¹"]);
    const spills = await values.evaluateAll(items => items.filter(value => {
      const card = value.parentElement!;
      if (card.scrollWidth > card.clientWidth + 1 || value.scrollWidth > value.clientWidth + 1) return true;
      // Line breaks between the value and its unit are fine, not inside either one.
      return [...value.childNodes].some(node => {
        if (!node.textContent?.trim()) return false;
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().height > parseFloat(getComputedStyle(value).lineHeight) + 1;
      });
    }).map(item => item.textContent));
    expect(spills).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await panel.press("Tab");
    await expect(search).toBeFocused();
    await page.keyboard.type("Farad");
    const copy = panel.getByRole("button");
    await expect(copy).toHaveCount(1);
    await page.keyboard.press("Tab");
    await expect(copy).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("body")).toHaveAttribute("data-copied", "F = 96485.33212331001");
    await expect(copy).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(search).toBeFocused();
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });
}
