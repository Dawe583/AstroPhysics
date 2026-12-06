import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("/systems renders the real catalog rows with typed unavailable values", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Systémy" })).toBeVisible();
  const rows = page.locator("table.obs-table").first().locator("tbody tr");
  await expect(rows).toHaveCount(6);
  await expect(page.getByRole("rowheader", { name: "TRAPPIST-1 b" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Proxima Cen b" })).toBeVisible();
  await expect(page.getByText("0.7378", { exact: true })).toBeVisible();
  await expect(page.getByText("nevydáno").first()).toBeVisible();
  await expect(page.getByText(/nikdy nula/)).toBeVisible();
});
