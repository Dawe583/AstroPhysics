import { test, expect } from "@playwright/test";
import fs from "node:fs";

const MATRIX = [
  { w: 360, h: 740 }, { w: 390, h: 844 }, { w: 768, h: 1024 }, { w: 1280, h: 800 },
];
const THEMES = ["light", "dark"] as const;

// (5) screenshot diff matice 360/390/768/1280 light+dark do e2e/screenshots/
for (const t of THEMES) {
  for (const v of MATRIX) {
    test(`shot ${v.w}x${v.h} ${t}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
      await ctx.addInitScript((theme) => {
        try {
          localStorage.setItem("astrophysics-theme", theme);
          document.documentElement.dataset.theme = theme;
        } catch { /* ignore */ }
      }, t);
      const page = await ctx.newPage();
      await page.goto("/", { waitUntil: "networkidle" });
      await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
      await page.waitForTimeout(600);
      fs.mkdirSync("e2e/screenshots", { recursive: true });
      await page.screenshot({ path: `e2e/screenshots/home-${v.w}x${v.h}-${t}.png`, fullPage: true });
      await ctx.close();
    });
  }
}
