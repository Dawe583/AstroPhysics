import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  test(`Research: the full active tab stays visible after text enlargement (${language})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=katalog&ref=reader");
    const catalog = page.locator("#research-tab-katalog");
    const sources = page.locator("#research-tab-zdroje");
    const rail = page.getByRole("tablist", { name: language === "cs" ? "Výzkumné prostředí" : "Research workspace" });
    const selected = rail.getByRole("tab", { selected: true });
    const check = () => expect.poll(() => selected.evaluate(tab => {
      const strip = tab.closest('[role="tablist"]')!;
      const inner = tab.getBoundingClientRect();
      const outer = strip.getBoundingClientRect();
      const before = strip.parentElement!.hasAttribute("data-before") ? 23 : 0;
      const after = strip.parentElement!.hasAttribute("data-after") ? 23 : 0;
      return inner.left >= outer.left + before - 1 && inner.right <= outer.right - after + 1 &&
        tab.scrollWidth <= tab.clientWidth + 1 && inner.height >= 44;
    })).toBe(true);
    await expect(catalog).toHaveAttribute("aria-selected", "true");
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "32px";
      await document.fonts.ready;
    });
    await check();
    expect(await rail.getByRole("tab").evaluateAll(tabs => tabs.length === 9 && tabs.every(tab => {
      const box = tab.getBoundingClientRect();
      return box.height >= 44 && box.width >= 44 && tab.scrollWidth <= tab.clientWidth + 1 &&
        box.width <= tab.parentElement!.clientWidth - 46 && tab.querySelector("svg")!.getBoundingClientRect().width >= 16;
    }))).toBe(true);
    await catalog.press("ArrowRight");
    await expect(sources).toBeFocused();
    await check();
    await sources.press("ArrowLeft");
    await expect(catalog).toBeFocused();
    await check();
    await page.setViewportSize({ width: 390, height: 900 });
    await check();
    await expect(catalog).toBeFocused();
    await catalog.press("End");
    await expect(page.locator("#research-tab-export")).toBeFocused();
    await check();
    await page.keyboard.press("Home");
    await expect(page.locator("#research-tab-poznamky")).toBeFocused();
    await check();
    expect(new URL(page.url()).searchParams.get("ref")).toBe("reader");
  });
}
