import { expect, test } from "./fixtures";

test.use({
  viewport: { width: 320, height: 740 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
  launchOptions: async ({ launchOptions }, use) => {
    await use({ ...launchOptions, args: [...(launchOptions.args ?? []), "--blink-settings=defaultFontSize=32"] });
  },
});

for (const language of ["cs", "en"]) {
  test(`Archive sort labels fit and remain keyboard operable at 200% text (${language})`, async ({ page }) => {
    await page.addInitScript((lang) => {
      localStorage.setItem("astrophysics-language", lang);
      localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({
        notes: [
          { id: "n1", title: "Alpha", content: "a", tags: [], date: "2026-09-01", pinned: false },
          { id: "n2", title: "Beta", content: "b", tags: [], date: "2026-09-02", pinned: true },
          { id: "n3", title: "Vega", content: "v", tags: [], date: "2026-09-03", pinned: false },
        ],
      }));
    }, language);
    await page.goto("/research");
    const sort = page.getByRole("group", { name: language === "cs" ? "Seřadit poznámky" : "Sort notes" });
    const buttons = sort.getByRole("button");
    await expect(buttons).toHaveCount(3);
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(() => document.fonts.ready);

    // Check both sides: centered text can extend into a neighbor without widening the page.
    const overflow = await buttons.evaluateAll((items) => items.filter((button) => {
      const box = button.getBoundingClientRect();
      const label = document.createRange();
      label.selectNodeContents(button);
      return Array.from(label.getClientRects()).some((line) =>
        line.left < box.left - 1 || line.right > box.right + 1);
    }).map((button) => button.textContent));
    expect(overflow).toEqual([]);

    const orders = [["Vega", "Beta", "Alpha"], ["Alpha", "Beta", "Vega"], ["Beta", "Vega", "Alpha"]];
    await page.locator("#notebook-search").focus();
    for (const [index, order] of orders.entries()) {
      await page.keyboard.press("Tab");
      await expect(buttons.nth(index)).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(sort.getByRole("button", { pressed: true })).toHaveCount(1);
      await expect(buttons.nth(index)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".research-note > h3")).toHaveText(order);
    }
  });
}
