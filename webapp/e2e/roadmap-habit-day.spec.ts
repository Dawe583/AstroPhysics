import { test, expect, type Page } from "./fixtures";

test.use({ timezoneId: "Europe/Prague", serviceWorkers: "block", reducedMotion: "reduce" });

const before = new Date("2026-12-31T23:50:00+01:00");
const after = new Date("2027-01-01T00:01:00+01:00");
const history = { "2026-12-20": true, "2026-12-31": true };

async function openRoadmap(page: Page, language: "cs" | "en") {
  await page.clock.install({ time: before });
  await page.addInitScript(({ history, language }) => {
    localStorage.setItem("astrophysics-language", language);
    const key = "astrophysics-dashboard-v3";
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, JSON.stringify({
      habits: [{ id: "sky", title: "Spectrum", days: history, createdAt: "2026-12-20" }],
      monthlyGoals: ["2026-12", "2027-01"].map(month => ({
        id: month, title: "Goal " + month, month, target: 3, progress: 1, done: false,
      })),
    }));
  }, { history, language });
  await page.goto("/roadmap");
  const panel = page.locator(".journey-habits");
  await expect(panel.getByText("Goal 2026-12", { exact: true })).toBeVisible();
  return panel;
}

async function persisted(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("astrophysics-dashboard-v3")!));
}

for (const mode of ["idle", "resume", "before timer"]) {
  test(`habit check-in preserves yesterday across midnight: ${mode}`, async ({ page }) => {
    const en = mode === "resume";
    const panel = await openRoadmap(page, en ? "en" : "cs");
    const goal = panel.getByRole("textbox", { name: en ? "New goal" : "Nový cíl" });
    const habit = panel.getByRole("textbox", { name: en ? "New habit" : "Nový návyk" });
    await goal.fill("Observe Mars");
    await habit.fill("Sketch the sky");
    const check = panel.locator('button[aria-pressed][aria-label$="Spectrum"]');
    await expect(check).toHaveAttribute("aria-pressed", "true");
    await check.focus();
    if (mode === "idle") {
      await page.clock.fastForward(11 * 60_000);
    } else {
      await page.clock.setSystemTime(after);
      if (mode === "resume") await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
    }
    const beforeClick = await check.getAttribute("aria-pressed");
    await page.keyboard.press("Enter");
    await page.clock.fastForward(250);
    await expect.poll(async () => (await persisted(page)).habits[0].days, { timeout: 1_500 })
      .toEqual({ ...history, "2027-01-01": true });
    if (mode !== "before timer") expect(beforeClick).toBe("false");
    await expect(check).toBeFocused();
    await expect(check).toHaveAttribute("aria-pressed", "true");
    await expect(panel.getByText("Goal 2027-01", { exact: true })).toBeVisible();
    await expect(goal).toHaveValue("Observe Mars");
    await expect(habit).toHaveValue("Sketch the sky");
    await page.reload();
    await expect(check).toHaveAttribute("aria-pressed", "true");
    expect((await persisted(page)).habits[0].days).toEqual({ ...history, "2027-01-01": true });
  });
}

for (const kind of ["goal", "habit"]) {
  test(`saving a ${kind} before the timer fires uses the new local date`, async ({ page }) => {
    const panel = await openRoadmap(page, "en");
    const draft = panel.getByRole("textbox", { name: "New " + kind });
    await draft.fill("Atlas notes");
    await page.clock.setSystemTime(after);
    await page.keyboard.press("Enter");
    await page.clock.fastForward(250);
    if (kind === "goal") {
      await expect.poll(async () => (await persisted(page)).monthlyGoals[0], { timeout: 1_500 })
        .toMatchObject({ title: "Atlas notes", month: "2027-01" });
    } else {
      await expect.poll(async () => (await persisted(page)).habits[0], { timeout: 1_500 })
        .toMatchObject({ title: "Atlas notes", createdAt: "2027-01-01" });
    }
  });
}
