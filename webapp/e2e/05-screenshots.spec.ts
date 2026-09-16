import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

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
const OUTPUT_DIR = path.join("test-results", "visual-matrix");

for (const theme of THEMES) {
  for (const viewport of MATRIX) {
    for (const { route, name } of ROUTES) {
      test(`visual matrix: ${name} ${viewport.width}x${viewport.height} ${theme}`, async ({ browser }) => {
        const context = await browser.newContext({ viewport });
        await context.addInitScript((selectedTheme) => {
          localStorage.setItem("astrophysics-theme", selectedTheme);
          document.documentElement.dataset.theme = selectedTheme;
        }, theme);
        const page = await context.newPage();
        await page.goto(route, { waitUntil: "networkidle" });
        await expect(page.locator("#main-content")).toBeVisible({ timeout: 15_000 });
        await expect(page.locator('#main-content [aria-label="Načítání stránky"]')).toHaveCount(0, { timeout: 15_000 });

        if (route === "/learn") {
          await page.getByRole("button", { name: /^Žebříček/ }).click();
          await page.getByRole("button", { name: "Ukázat odpověď" }).click();
          await expect(page.locator(".math-formula .katex").first()).toBeVisible();
        }

        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
        await page.screenshot({
          path: path.join(OUTPUT_DIR, `${name}-${viewport.width}x${viewport.height}-${theme}.png`),
          fullPage: true,
        });
        await context.close();
      });
    }
  }
}

test("visual states: table, focus, pressed control, install guidance and mobile safe area", async ({ page }) => {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/lab", { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: "Analýza dat" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.locator("td[data-label]").first()).toBeVisible();
  await page.screenshot({ path: path.join(OUTPUT_DIR, "state-table-mobile.png"), fullPage: true });

  await page.goto("/install", { waitUntil: "networkidle" });
  const dock = page.locator('[data-testid="dock-bar"]');
  await expect(dock).toBeVisible();
  await expect(dock).toHaveCSS("padding-bottom", /.+/);
  await page.screenshot({ path: path.join(OUTPUT_DIR, "state-install-safe-area.png"), fullPage: true });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/e2e/fixtures/neu-button.html", { waitUntil: "domcontentloaded" });
  const button = page.getByRole("button", { name: "Normal action" });
  await button.focus();
  await expect(button).toBeFocused();
  await page.screenshot({ path: path.join(OUTPUT_DIR, "state-button-focus.png"), fullPage: true });

  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.screenshot({ path: path.join(OUTPUT_DIR, "state-button-pressed.png"), fullPage: true });
  await page.mouse.up();
});
