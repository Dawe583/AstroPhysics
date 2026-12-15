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

for (const language of ["cs", "en"] as const) {
  test(`NICER: phase example keeps the measured and inferred counts distinct (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/research?tab=nicer");
    const panel = page.locator("#research-panel-nicer");
    const section = panel.locator("details").nth(2);
    await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
    await section.locator("summary").press("Enter");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    const guide = section.getByRole("complementary");
    const toggle = guide.getByRole("button");
    const before = await panel.locator(".radius-gap").innerText();
    await expect(guide).toContainText(language === "cs" ? "ne počet fotonů" : "not photons");
    await expect(guide.locator("time")).toHaveAttribute("datetime", "2024-08-22");
    await toggle.press("Space");
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(guide.getByRole("status")).toContainText(language === "cs" ? "stejných 24" : "same 24");
    expect(await guide.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(await panel.locator(".radius-gap").innerText()).toBe(before);
  });
}
