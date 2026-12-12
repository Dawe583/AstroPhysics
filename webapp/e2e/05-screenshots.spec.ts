import { test, expect, type Page } from "./fixtures";

const ROUTES = [
  { route: "/", name: "home" },
  { route: "/lab", name: "lab" },
  { route: "/learn", name: "learn" },
  { route: "/install", name: "install" },
] as const;
const MATRIX = [
  { width: 320, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 900 },
  { width: 1440, height: 1000 },
] as const;
const THEMES = ["light", "dark"] as const;
// No page.clock freeze here: it also freezes framer-motion animations. A future
// /prehled visual test would need a Date-only freeze, not a full clock freeze.
const SETTLE_MS = 400; // Longer than the design system's longest declared 300 ms transition.
const SCREENSHOT_OPTIONS = { animations: "disabled", caret: "hide" } as const;

function installStableState(page: Page, theme: "light" | "dark") {
  return page.addInitScript((selectedTheme) => {
    localStorage.setItem("astrophysics-theme", selectedTheme);
    localStorage.setItem("astrophysics-dock-usage", "{}");
    localStorage.setItem("astrophysics-dock-picks", JSON.stringify({
      date: new Date().toISOString().slice(0, 10),
      picks: ["/", "/studies", "/tasks", "/lab"],
    }));
    document.documentElement?.setAttribute("data-theme", selectedTheme);
  }, theme);
}

async function setExplicitTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((selectedTheme) => {
    localStorage.setItem("astrophysics-theme", selectedTheme);
    document.documentElement.dataset.theme = selectedTheme;
  }, theme);
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}

async function waitForStablePage(page: Page, appPage = true) {
  await page.waitForLoadState("networkidle");
  if (appPage) {
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#main-content [aria-label="Načítání stránky"]')).toHaveCount(0, { timeout: 15_000 });
  }
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(SETTLE_MS);
}

for (const theme of THEMES) {
  for (const viewport of MATRIX) {
    for (const { route, name } of ROUTES) {
      test(`visual matrix: ${name} ${viewport.width}x${viewport.height} ${theme}`, async ({ isolatedBrowser: browser }) => {
        const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
        const page = await context.newPage();
        await installStableState(page, theme);
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await setExplicitTheme(page, theme);
        await waitForStablePage(page);

        if (route === "/learn") {
          await page.getByRole("button", { name: /^Žebříček/ }).click();
          await page.getByRole("button", { name: "Ukázat odpověď" }).click();
          await expect(page.locator(".math-formula .katex").first()).toBeVisible();
          // Return from the answer automatically focused below the fold. A full-page
          // capture otherwise freezes the fixed header in the middle of the image.
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          await waitForStablePage(page);
        }

        await expect(page).toHaveScreenshot(`${name}-${viewport.width}x${viewport.height}-${theme}.png`, {
          ...SCREENSHOT_OPTIONS,
          fullPage: true,
        });
        await context.close();
      });
    }
  }
}

for (const viewport of [MATRIX[1], MATRIX[4]]) {
  for (const [name, route] of [
    ["surface", "/lab?tab=star"],
    ["nicer", "/research?tab=nicer"],
    ["orbit", "/viz"],
  ] as const) {
    test(`visual matrix: instrument ${name} ${viewport.width}px`, async ({ isolatedBrowser: browser }) => {
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      const page = await context.newPage();
      await installStableState(page, "dark");
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await setExplicitTheme(page, "dark");
      await waitForStablePage(page);
      await expect(page).toHaveScreenshot(`instrument-${name}-${viewport.width}.png`, SCREENSHOT_OPTIONS);
      await context.close();
    });
  }
}

test("visual states: table, focus, pressed control, install guidance and mobile safe area", async ({ page }) => {
  // 4 sequential screenshot assertions; each matcher may retry up to its 30s timeout.
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await installStableState(page, "light");

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/lab", { waitUntil: "domcontentloaded" });
  await setExplicitTheme(page, "light");
  await waitForStablePage(page);
  await page.getByRole("tab", { name: "Analýza dat" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.locator("td[data-label]").first()).toBeVisible();
  await waitForStablePage(page);
  await expect(page).toHaveScreenshot("state-table-mobile.png", { ...SCREENSHOT_OPTIONS, fullPage: true });

  await page.goto("/install", { waitUntil: "domcontentloaded" });
  await setExplicitTheme(page, "light");
  await waitForStablePage(page);
  await page.evaluate(() => document.documentElement.style.setProperty("--sab", "24px"));
  const dock = page.locator('[data-testid="dock-bar"]');
  await expect(dock).toBeVisible();
  await expect(dock).toHaveCSS("bottom", "36px");
  const dockBox = await dock.boundingBox();
  expect(dockBox).not.toBeNull();
  expect(740 - dockBox!.y - dockBox!.height).toBeCloseTo(36, 1);
  await page.waitForTimeout(SETTLE_MS);
  await expect(page).toHaveScreenshot("state-install-safe-area.png", { ...SCREENSHOT_OPTIONS });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/e2e/fixtures/neu-button.html", { waitUntil: "domcontentloaded" });
  await setExplicitTheme(page, "light");
  await waitForStablePage(page, false);
  const button = page.getByRole("button", { name: "Normal action" });
  await button.focus();
  await expect(button).toBeFocused();
  await page.waitForTimeout(SETTLE_MS);
  const resting = await button.evaluate((element) => ({
    boxShadow: getComputedStyle(element).boxShadow,
    transform: getComputedStyle(element).transform,
  }));
  await expect(page).toHaveScreenshot("state-button-focus.png", { ...SCREENSHOT_OPTIONS });

  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(SETTLE_MS);
  const pressed = await button.evaluate((element) => ({
    boxShadow: getComputedStyle(element).boxShadow,
    transform: getComputedStyle(element).transform,
  }));
  expect(pressed.boxShadow).not.toBe(resting.boxShadow);
  expect(pressed.transform).not.toBe(resting.transform);
  await expect(page).toHaveScreenshot("state-button-pressed.png", { ...SCREENSHOT_OPTIONS });
  await page.mouse.up();
});
