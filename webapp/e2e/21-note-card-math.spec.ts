import { test, expect } from "./fixtures";

test.use({ viewport: { width: 390, height: 900 } });

test("saved note cards render inline math and preserve note source when editing", async ({ page }) => {
  await page.goto("/research");
  const title = "Zápis z výpočtu";
  const source = "Vychází $E=mc^2$. Text <strong>zůstává textem</strong>. " + "a".repeat(160);
  await page.getByRole("textbox", { name: "Název poznámky" }).fill(title);
  await page.getByRole("textbox", { name: "Obsah poznámky" }).fill(source);
  await page.getByRole("button", { name: "Uložit poznámku" }).click();

  const card = page.getByRole("heading", { name: title }).locator("..");
  await expect(card.locator(".katex")).toBeVisible();
  await expect(card.locator("annotation")).toHaveText("E=mc^2");
  await expect(card).toContainText("Text <strong>zůstává textem</strong>.");
  await expect(card.locator("strong")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await card.getByRole("button", { name: "Upravit poznámku" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Obsah upravované poznámky" })).toHaveValue(source);
});
