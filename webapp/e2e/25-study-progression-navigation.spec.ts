import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

const activeWeek = {
  id: 9,
  number: "09",
  title: "Elektromagnetismus",
  topic: "Maxwellovy rovnice, vlny, záření, polarizace.",
  goal: "Spočítat intenzitu záření a spektrum dipólu.",
  status: "in-progress",
};

async function continueToActiveStudy(page: import("@playwright/test").Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((week) => {
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ weeks: [week] }));
  }, activeWeek);
  await page.goto("/prehled", { waitUntil: "domcontentloaded" });

  const continueLink = page.getByRole("link", { name: "Pokračovat ve studiu", exact: true });
  await expect(continueLink).toHaveAttribute("href", "/studies?week=9#study-week-9");
  await expect(page.getByRole("link", { name: "Rychlý start: pokračovat ve studiu" }))
    .toHaveAttribute("href", "/studies?week=9#study-week-9");
  await continueLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/studies\?week=9#study-week-9$/);

  const weekHeading = page.locator("#study-week-9");
  const openFieldLab = page.getByRole("button", { name: "Otevřít laboratoř elektrického pole" });
  await expect(weekHeading).toBeFocused();
  await expect(openFieldLab).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

  await page.keyboard.press("Tab");
  await expect(openFieldLab).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Elektrické pole a superpozice" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goBack();
  await expect(page).toHaveURL(/\/prehled$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/studies\?week=9#study-week-9$/);
  await expect(weekHeading).toBeFocused();
  await expect(openFieldLab).toBeInViewport();

  await page.goto("/studies?week=9");
  await expect(weekHeading).toBeFocused();
  await expect(openFieldLab).toBeInViewport();
}

test("overview continuation opens and restores the active week-nine exercise on mobile", async ({ page }) => {
  await continueToActiveStudy(page, 390, 844);
});

test("overview continuation opens and restores the active week-nine exercise on desktop", async ({ page }) => {
  await continueToActiveStudy(page, 1440, 900);
});

test("direct Week 6 link targets the Monte Carlo lab above the week cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({
      weeks: [{
        id: 6,
        number: "06",
        title: "Pravděpodobnost a nejistoty",
        topic: "Rozdělení, Bayesova věta, chyby měření, Monte Carlo.",
        goal: "Provést Monte Carlo propagaci nejistot na příkladu.",
        status: "in-progress",
      }],
    }));
  });
  await page.goto("/studies?week=6#study-week-6", { waitUntil: "domcontentloaded" });

  const target = page.locator("#study-week-6");
  await expect(target).toBeFocused();
  const lab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
  await expect(lab).toBeInViewport();
  await expect(lab.getByRole("button", { name: "Přidat 100 bodů" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
