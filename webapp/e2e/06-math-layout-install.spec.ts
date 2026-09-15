import { test, expect } from "@playwright/test";

async function waitForApp(page: import("@playwright/test").Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#main-content [aria-label="Načítání stránky"]')).toHaveCount(0, { timeout: 15000 });
}

test("math: learn revealed formula card renders KaTeX HTML and MathML", async ({ page }) => {
  await waitForApp(page, "/learn");
  await page.getByRole("button", { name: /^Žebříček/ }).click();
  await page.getByRole("button", { name: "Ukázat odpověď" }).click();

  const formula = page.locator(".math-formula").first();
  await expect(formula.locator(".katex")).toBeVisible();
  await expect(formula.locator(".katex-mathml")).toBeAttached();
});

test("math: distance ladder renders block formulas with KaTeX MathML", async ({ page }) => {
  await waitForApp(page, "/ladder");

  const formulas = page.locator(".math-formula.math-formula--display");
  await expect(formulas.first()).toBeVisible();
  await expect(formulas.first().locator(".katex")).toBeVisible();
  await expect(formulas.first().locator(".katex-mathml")).toBeAttached();
  await expect(formulas).toHaveCount(5);
});

test("math: lab calculator formulas render as local block KaTeX formulas", async ({ page }) => {
  await waitForApp(page, "/lab");

  const formulas = page.locator(".math-formula.math-formula--display");
  await expect(formulas.first()).toBeVisible();
  await expect(formulas.first().locator(".katex")).toBeVisible();
  await expect(formulas.first().locator(".katex-mathml")).toBeAttached();
  await expect(formulas).toHaveCount(7);
});
