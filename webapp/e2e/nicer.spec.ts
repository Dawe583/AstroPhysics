import { test, expect } from "./fixtures";
import { readFile } from "node:fs/promises";

for (const [language, width] of [["cs", 390], ["en", 1440]] as const) {
  test(`NICER: ${language} reader and export at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=nicer&ref=study");
    const panel = page.locator("#research-panel-nicer");
    await expect(panel.getByRole("heading", { name: /Neutron/ })).toBeVisible();
    await expect(panel.locator("details")).toHaveCount(7);
    for (const summary of (await panel.locator("summary").all()).slice(1)) await summary.click();
    await expect(panel.getByRole("table")).toHaveCount(7);
    await expect(panel.locator(".katex")).toHaveCount(11);
    await expect(panel.locator(".katex-error")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const pending = page.waitForEvent("download");
    await panel.getByRole("button", { name: /Stáhnout|Download/ }).click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe(`David-Sak_NICER_Methods_01_${language}.md`);
    expect((await readFile(await file.path(), "utf8")).match(/^## /gm)).toHaveLength(7);
    await page.locator("#research-tab-nicer").press("ArrowRight");
    await expect(page.locator("#research-tab-knihovna")).toBeFocused();
    expect(new URL(page.url()).searchParams.get("ref")).toBe("study");
    await page.locator("#research-tab-knihovna").press("ArrowLeft");
    await expect(panel).toBeVisible();
  });
}
