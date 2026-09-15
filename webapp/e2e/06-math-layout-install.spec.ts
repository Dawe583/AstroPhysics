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


test("math: lab authored relations outside calculators render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/lab");

  await page.getByRole("tab", { name: "Převodník" }).click();
  await expect(page.locator('[aria-label="AB magnituda relation"] .katex')).toBeVisible();
  await expect(page.locator('[aria-label="AB flux ratio relation"] .katex')).toBeVisible();

  await page.getByRole("tab", { name: "Černé těleso" }).click();
  await expect(page.locator('[aria-label="Planckův zákon černého tělesa"] .katex')).toBeVisible();
  await expect(page.locator('[aria-label="Planckova funkce"] .katex')).toBeVisible();
  await expect(page.locator('[aria-label="Wienův posun"] .katex')).toBeVisible();
});

test("math: visualization authored relations render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/viz");

  await expect(page.locator('[aria-label="Moment hybnosti L"] .katex')).toBeVisible();

  await page.getByRole("tab", { name: "Spektrum" }).click();
  await expect(page.locator('[aria-label="Wienův posun spektra"] .katex')).toBeVisible();
});

test("math: learn timeline equations render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/learn");
  await page.getByRole("tab", { name: "Osa" }).click();

  const timelineEquations = page.locator('[aria-label^="Rovnice časové osy:"]');
  await expect(timelineEquations).toHaveCount(4);
  await expect(timelineEquations.first().locator(".katex")).toBeVisible();
  await expect(timelineEquations.first().locator(".katex-mathml")).toBeAttached();
});

test("math: research markdown renders valid TeX and keeps malformed TeX readable", async ({ page }) => {
  await waitForApp(page, "/research");

  await page.getByPlaceholder("Název poznámky").fill("Math markdown coverage");
  await page.getByPlaceholder("Obsah poznámky...").fill(
    "Valid inline $E=mc^2$ and block $$\\lambda_{\\max}=\\frac{b}{T}$$. Bad $\\frac{1}{$. HTML <img src=x onerror=alert(1)>",
  );
  await page.getByRole("button", { name: "Uložit poznámku" }).click();
  await page.getByRole("button", { name: "Náhled Markdown" }).click();

  const preview = page.locator(".kh-preview");
  await expect(preview.locator(".katex")).toHaveCount(2);
  await expect(preview.locator(".katex-mathml").first()).toBeAttached();
  await expect(preview).toContainText("$\\frac{1}{$");
  await expect(preview.locator("img")).toHaveCount(0);
});
