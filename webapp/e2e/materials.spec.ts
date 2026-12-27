import { test, expect } from "./fixtures";

test("Mobile materials search, examples and orbital period", async ({ page }) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto("/");
  await page.getByRole("link", { name: "Materiály" }).first().click();
  await expect(page.getByRole("heading", { name: "Materiály" })).toBeVisible();
  await page.getByRole("slider").fill("9");
  await expect(page.locator("output")).toContainText("27");
  await page.getByRole("button", { name: "Příklady", exact: true }).click();
  await page.getByRole("searchbox").fill("vzdalenost");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).toContainText("20");
  await page.getByRole("searchbox").fill("xyz987");
  await page.getByRole("button", { name: "Zrušit filtry" }).click();
  await expect(page.locator("article").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
