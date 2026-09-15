import { test, expect } from "@playwright/test";
import { ROUTES_13, collectConsoleErrors } from "./helpers";

// (1) vsech 13 rout se nacte bez console error
for (const route of ROUTES_13) {
  test(`route ${route} loads without console/page errors`, async ({ page }) => {
    const { errors, pageErrors } = await collectConsoleErrors(page);
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
    // lazy chunks must resolve — no eternal skeleton
    await expect(page.locator('#main-content [aria-label="Na\u010d\u00edt\u00e1n\u00ed str\u00e1nky"]')).toHaveCount(0, { timeout: 15000 });
    expect(errors, `console.error on ${route}:\n` + errors.join("\n")).toEqual([]);
    expect(pageErrors, `pageerror on ${route}:\n` + pageErrors.join("\n")).toEqual([]);
  });
}
