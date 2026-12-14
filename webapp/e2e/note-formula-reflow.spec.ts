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
  test(`Note formula controls fit and keep keyboard editing at 200% text (${language})`, async ({ page }) => {
    await page.addInitScript((lang) => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research");
    const editor = page.locator("#research-panel-poznamky .notebook-leaf .writing-field");
    const source = editor.getByRole("textbox");
    const buttons = editor.getByRole("button");
    await expect(buttons).toHaveCount(3);
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(() => document.fonts.ready);

    // Check both edges: centered flex text can cross the left edge without widening scrollWidth.
    const overflow = await buttons.evaluateAll((items) => items.filter((button) => {
      const box = button.getBoundingClientRect();
      const contents = document.createRange();
      contents.selectNodeContents(button);
      return Array.from(contents.getClientRects()).some((line) =>
        line.left < box.left - 1 || line.right > box.right + 1);
    }).map((button) => button.textContent));
    expect(overflow).toEqual([]);

    for (const [index, expected] of ["\\(x\\)", "\\[\nx\n\\]"].entries()) {
      await source.fill("x");
      await source.press("Control+a");
      await page.keyboard.press("Tab");
      if (index === 1) await page.keyboard.press("Tab");
      await expect(buttons.nth(index)).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(source).toBeFocused();
      await expect(source).toHaveValue(expected);
    }

    for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
    await expect(buttons.last()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(editor.locator(".writing-proof .katex")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(editor.locator(".writing-proof")).toBeHidden();
  });
}
