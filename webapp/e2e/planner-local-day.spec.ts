import { test, expect } from "./fixtures";

test.use({ timezoneId: "Europe/Prague", serviceWorkers: "block", reducedMotion: "reduce" });

for (const { language, day, offset, tomorrow, hours } of [
  { language: "cs", day: "2026-03-29", offset: "+01:00", tomorrow: "2026-03-30", hours: 23 },
  { language: "en", day: "2026-10-25", offset: "+02:00", tomorrow: "2026-10-26", hours: 25 },
]) {
  const tasks = [
    { title: "Older", due: "2025-12-01" },
    { title: "Due", due: day },
    { title: "Orbit A", due: tomorrow },
    { title: "Orbit B", due: "2026-12-31" },
    { title: "Undated" },
    { title: "Finished", due: day },
  ].map(task => ({ ...task, id: task.title, priority: "medium", done: task.title === "Finished" }));

  test.describe(`Local task day (${language})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.install({ time: new Date(day + "T00:00:00" + offset) });
      await page.addInitScript(({ language, tasks }) => {
        localStorage.setItem("astrophysics-language", language);
        localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ tasks }));
      }, { language, tasks });
    });

    test(`overview rolls over on a ${hours}-hour day without interaction`, async ({ page }) => {
      await page.goto("/prehled");
      const agenda = page.locator(".daily-agenda");
      const date = agenda.locator("time.atlas-kicker");
      const counts = agenda.locator(".daily-switch button span");
      await expect(date).toHaveAttribute("datetime", day);
      await expect(counts).toHaveText(["3", "2"]);
      await page.clock.fastForward((hours * 60 - 5) * 60_000);
      await expect(date).toHaveAttribute("datetime", day);
      await page.clock.fastForward(6 * 60_000);
      await expect(date).toHaveAttribute("datetime", tomorrow);
      await expect(counts).toHaveText(["4", "1"]);
      await expect(agenda.locator(".daily-late")).toContainText("2");
      await expect(agenda.locator("li > span")).toHaveText(["Older", "Due", "Orbit A", "Undated"]);
      await expect(agenda.locator(`time[datetime="${tomorrow}"] span`)).toContainText(language === "en" ? "Today" : "Dnes");
    });

    test("resuming tasks refreshes the active filter without dropping a draft", async ({ page }) => {
      await page.goto("/tasks?filter=upcoming");
      const rows = page.locator(".daily-copy > p");
      const draft = page.locator("#daily-new-task");
      const query = page.locator("#daily-task-search");
      await query.fill("Orbit");
      await draft.fill("Telescope notes");
      await expect(rows).toHaveText(["Orbit A", "Orbit B"]);
      // Jump the wall clock without firing the timer, as on a suspended device.
      await page.clock.setSystemTime(new Date(tomorrow + "T12:00:00Z"));
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await expect(rows).toHaveText(["Orbit B"]);
      await expect(page.locator(".daily-status button span")).toHaveText(["6", "5", "1", "2", "1"]);
      await expect(page).toHaveURL(/tasks\?filter=upcoming$/);
      await expect(query).toHaveValue("Orbit");
      await expect(draft).toHaveValue("Telescope notes");
      await expect(draft).toBeFocused();
    });
  });
}
