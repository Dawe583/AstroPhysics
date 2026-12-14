import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  test("Catalog topics follow keyboard focus across phone and desktop: " + language, async ({ page }) => {
    const en = language === "en";
    const label = en ? "Topic" : "Téma";
    const all = en ? "All" : "Vše";
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=katalog");
    await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
    const panel = page.locator("#research-panel-katalog");
    const search = panel.getByRole("textbox", { name: en ? "Search the publication catalog" : "Hledat v katalogu publikací" });
    const reset = panel.getByRole("button", { name: en ? "Clear filters" : "Vymazat filtr" }).first();
    const summary = panel.locator("button[aria-controls='catalog-topics']");
    const topics = panel.locator("#catalog-topics");
    const choice = topics.getByRole("button", { name: "dark matter", exact: true });
    const doi = panel.locator('a[href="https://doi.org/10.1086/508162"]');
    const arxiv = panel.locator('a[href="https://arxiv.org/abs/astro-ph/0608407"]');

    await search.fill("10.1086/508162");
    await expect(summary).toHaveAccessibleName(label + ": " + all);
    await expect(summary).toHaveAttribute("aria-expanded", "false");
    await expect(topics).toBeHidden();
    await expect(panel.getByRole("status")).toHaveText(en ? "1 of 281 publications" : "1 z 281 publikací");
    await page.keyboard.press("Tab");
    await expect(reset).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(summary).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(doi).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(arxiv).toBeFocused();

    await summary.focus();
    await page.keyboard.press("Space");
    await expect(topics).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(topics.getByRole("button", { name: all, exact: true })).toBeFocused();
    await choice.focus();
    await page.keyboard.press("Enter");
    await expect(summary).toBeFocused();
    await expect(summary).toHaveAccessibleName(label + ": dark matter");
    await expect(topics).toBeHidden();
    await expect(search).toHaveValue("10.1086/508162");
    await expect(doi).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(summary).toBeHidden();
    await expect(choice).toBeFocused();
    await expect(choice).toBeInViewport();
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await page.setViewportSize({ width: 390, height: 900 });
    await expect(summary).toHaveAttribute("aria-expanded", "true");
    await expect(choice).toBeFocused();
    await expect(choice).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(summary).toBeFocused();
    await expect(summary).toBeInViewport();
    await expect(topics).toBeHidden();
    await page.keyboard.press("Shift+Tab");
    await expect(reset).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(summary).toHaveAccessibleName(label + ": " + all);
    await expect(panel.locator("ul > li")).toHaveCount(281);
  });
}
