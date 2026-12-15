import { expect, test } from "./fixtures";
import type { Week } from "../src/lib/types";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

const lesson = (id: number, status: Week["status"], number: string): Week => ({
  id, status, number, title: `Lesson ${id}`, goal: `Goal ${id}`, topic: "Topic",
});
const plan = [lesson(2, "todo", "02"), lesson(9, "in-progress", "09"), lesson(37, "in-progress", "04")];
const storage = "astrophysics-dashboard-v3";

for (const [language, width] of [["cs", 320], ["en", 1280]] as const) {
  test(`overview resumes a stable preview without changing the plan (${language})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const data = JSON.stringify({ weeks: plan, tasks: [], projects: [], notes: [] });
    await page.addInitScript(({ language, storage, data }) => {
      if (!localStorage.getItem(storage)) {
        localStorage.setItem(storage, data);
        localStorage.setItem("astrophysics-language", language);
      }
    }, { language, storage, data });

    await page.goto("/prehled");
    const hero = page.getByRole("link", { name: language === "cs" ? "Pokračovat ve studiu" : "Continue studying", exact: true });
    const quick = page.getByRole("link", { name: language === "cs" ? "Rychlý start: pokračovat ve studiu" : "Quick start: continue studying" });
    await expect(hero).toHaveAttribute("href", "/studies?week=9");
    await expect(quick).toHaveAttribute("href", "/studies?week=9");
    await (language === "cs" ? quick : hero).press("Enter");
    const title = page.locator("#study-preview h2");
    await expect(title).toHaveText("Lesson 9");
    const selected = page.locator(".study-keys [aria-pressed=true]");
    await selected.press("ArrowRight");
    await expect(selected).toBeFocused();
    await expect(title).toHaveText("Lesson 37");
    await expect(page).toHaveURL(/\/studies\?week=37$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/prehled$/);
    await page.goForward();
    await expect(title).toHaveText("Lesson 37");
    await page.reload();
    await expect(title).toHaveText("Lesson 37");
    await page.locator(".study-preview button").press("Enter");
    await expect(page.locator("#study-week-37")).toBeFocused();
    expect(await page.evaluate(k => localStorage.getItem(k), storage)).toBe(data);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const [name, weeks, href] of [
  ["todo", [lesson(7, "done", "07"), lesson(30, "todo", "01")], "/studies?week=30"],
  ["complete", [lesson(7, "done", "07")], "/studies"],
  ["empty", [], "/studies"],
] as const) {
  test(`overview continuation for a ${name} plan`, async ({ page }) => {
    await page.addInitScript(({ storage, weeks }) => localStorage.setItem(storage, JSON.stringify({ weeks })), { storage, weeks });
    await page.goto("/prehled");
    await expect(page.locator(".daily-lead a").first()).toHaveAttribute("href", href);
    await expect(page.locator(".daily-focus > a")).toHaveAttribute("href", href);
  });
}
