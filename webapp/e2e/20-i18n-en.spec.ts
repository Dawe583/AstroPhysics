import { test, expect, type Page } from "./fixtures";

test.use({ serviceWorkers: "block" });

// EN mode must be set before app boot: the init script runs on every
// navigation before main.tsx reads localStorage.
async function gotoEnglish(page: Page, path: string): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-language", "en");
  });
  await page.goto(path, { waitUntil: "domcontentloaded" });
}

test("home renders English chrome in EN mode", async ({ page }) => {
  // Desktop rail nav is lg-only; default viewport would hide it.
  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoEnglish(page, "/");

  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");
  await expect(page).toHaveTitle(/Observations/);

  // Skip link sits off-screen until focused (index.css .skip-link:focus).
  const skip = page.getByRole("link", { name: "Skip to content" });
  await skip.focus();
  await expect(skip).toBeVisible();

  for (const name of ["Laboratory", "Visualization", "Learning", "Studies"]) {
    await expect(page.getByRole("link", { name }).first()).toBeVisible();
  }
});

test("studies streak pill is English in EN mode", async ({ page }) => {
  await gotoEnglish(page, "/studies");
  await expect(page.getByRole("heading", { name: /activity/i })).toBeVisible();

  await expect(page.getByText(/days? in a row/)).toBeVisible();
  const bodyText = await page.locator("body").innerText();
  expect(bodyText).not.toMatch(/v řadě/);
});

test("research dates use English month names in EN mode", async ({ page }) => {
  await gotoEnglish(page, "/research");
  // Sync on a seeded note's EN-rendered date (page h1 stays CS in EN mode).
  await expect(page.getByText(/September 2026/).first()).toBeVisible();

  const czechMonths = [
    "ledna", "února", "března", "dubna", "května", "června",
    "července", "srpna", "září", "října", "listopadu", "prosince",
  ];
  const found = await page.evaluate((months) => {
    const text = document.body.innerText.toLowerCase();
    return months.filter((month) => text.includes(month));
  }, czechMonths);
  expect(found).toEqual([]);
});

test("learn content keeps lang=cs containers while html lang is en", async ({ page }) => {
  // Quiz deck starts with EN-lang glossary cards (lang="en"); the concepts
  // tab is the surface whose CS cards carry lang="cs" containers.
  await gotoEnglish(page, "/learn?tab=concepts");
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");

  // Quiz/glossary content is CS-only by design: containers must carry
  // lang="cs" so screen readers pronounce it correctly (no translation
  // assertion here).
  await expect
    .poll(() => page.evaluate(() => document.querySelectorAll('[lang="cs"]').length))
    .toBeGreaterThan(0);
});

test("runtime language switch updates mounted page headings without reload", async ({ page }) => {
  // Desktop rail nav is lg-only; default viewport would hide it.
  await page.setViewportSize({ width: 1280, height: 900 });
  // Boot in CS (no init language): clear any stored language before app boot.
  await page.addInitScript(() => {
    localStorage.removeItem("astrophysics-language");
  });
  await page.goto("/studies", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /12týdenní plán/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Streak a aktivita/ })).toBeVisible();

  // There is no settings modal or Topbar settings button in this build:
  // the LanguageSelector lives on the /settings page (SettingsBody).
  // Desktop rail link accessible name in CS is "Nastavení".
  await page.getByRole("link", { name: "Nastavení" }).first().click();
  await expect(page.getByRole("heading", { name: /Nastavení/ })).toBeVisible();
  await page.getByRole("button", { name: "English" }).click();

  // WITHOUT reload or further navigation the mounted settings heading
  // must switch live (selector-only `s.t` subscription defect).
  await expect(page.getByRole("heading", { name: /Settings/ })).toBeVisible();

  // User outcome on the studies page after navigating back.
  await page.getByRole("link", { name: "Studies" }).first().click();
  await expect(page.getByRole("heading", { name: /12-week plan/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Streak and activity/i })).toBeVisible();
});

test("learn tabs render English names in EN mode", async ({ page }) => {
  await gotoEnglish(page, "/learn");
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");

  await expect(page.getByText("Education", { exact: true })).toBeVisible();
  await expect(page.getByRole("tablist", { name: "Learning modes" })).toBeVisible();
  for (const name of ["Quizzes", "Glossary", "Particles", "Timeline", "Concepts", "Scientific atlas"]) {
    await expect(page.getByRole("tab", { name })).toBeVisible();
  }

  // The sr-only panel heading and the aria-labelledby target (the tab
  // button) carry the same localized label as the visible tab name.
  await expect(page.locator('[role="tabpanel"] h2').first()).toHaveText("Quizzes");
  const labelledByText = await page.evaluate(() => {
    const panel = document.querySelector('[role="tabpanel"]');
    const id = panel?.getAttribute("aria-labelledby");
    return id ? document.getElementById(id)?.textContent?.trim() ?? null : null;
  });
  expect(labelledByText).toBe("Quizzes");
});
