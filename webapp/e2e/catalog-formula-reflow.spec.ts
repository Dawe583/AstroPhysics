import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  test(`Catalog: GW170817 math scrolls locally only when needed (${language})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=katalog");
    const panel = page.locator("#research-panel-katalog");
    const zoom = (size: number) => page.evaluate(async root => {
      document.documentElement.style.fontSize = root + "px";
      await document.fonts.ready;
    }, size);
    const fits = () => expect.poll(() => page.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await expect(panel.locator(".katex-mathml math")).toHaveCount(54);
    await zoom(32);
    await fits();
    await expect(panel.locator(".katex-error")).toHaveCount(0);

    const search = panel.locator("#catalog-search");
    await search.fill("10.1038/nature24471");
    const formula = panel.locator(".math-formula--inline");
    const source = panel.locator('a[href="https://arxiv.org/abs/1710.05835"]');
    await expect(formula.locator("math annotation")).toHaveText(
      String.raw`H_0=70{,}0^{+12{,}0}_{-8{,}0}\,\mathrm{km\,s^{-1}\,Mpc^{-1}}`,
    );
    await expect(formula).toHaveAccessibleName(language === "cs"
      ? "Posouvatelný matematický vzorec" : "Scrollable mathematical formula");
    await source.focus();
    await page.keyboard.press("Tab");
    await expect(formula).toBeFocused();
    await expect(formula).toHaveAttribute("tabindex", "0");
    await page.keyboard.press("ArrowRight");
    expect(await formula.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    await page.keyboard.press("ArrowLeft");
    expect(await formula.evaluate(el => el.scrollLeft)).toBe(0);
    await page.setViewportSize({ width: 390, height: 900 });
    await fits();
    await expect(formula).toBeFocused();
    await zoom(16);
    await expect(formula).not.toHaveAttribute("tabindex", "0");
    await expect(formula).toBeFocused();
    await expect(formula.locator("math")).toHaveCount(1);
    await page.keyboard.press("Tab");
    const add = panel.locator("li button").last();
    await expect(add).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(source).toBeFocused();
    await expect(search).toHaveValue("10.1038/nature24471");
  });
}
