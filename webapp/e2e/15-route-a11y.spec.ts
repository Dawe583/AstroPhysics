import { test, expect } from "@playwright/test";

test("404 renders inside the layout with a heading", async ({ page }) => {
  await page.goto("/neexistuje");
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("#main-content")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Stránka nenalezena" })).toBeVisible();
});

test("document title follows the route", async ({ page }) => {
  await page.goto("/gw");
  await expect(page).toHaveTitle("Gravitační vlny · AstroLab");
  await page.goto("/");
  await expect(page).toHaveTitle("Pozorování · AstroLab");
  await page.goto("/neexistuje");
  await expect(page).toHaveTitle("Stránka nenalezena · AstroLab");
});

test("route change moves focus to main", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Vizualizace" }).first().click();
  await expect(page.locator("#main-content")).toBeFocused();
});
