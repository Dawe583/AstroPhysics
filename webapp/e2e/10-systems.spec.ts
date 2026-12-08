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

test("non-transit radii carry the (odhad) marker in table and bars", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const gjc = page.getByRole("row", { name: /GJ 887 c/ });
  await expect(gjc).toContainText("(odhad)");
  const bar = page.locator(".obs-bar-row", { hasText: "GJ 887 c" });
  await expect(bar).toContainText("(odhad)");
  await expect(page.getByRole("row", { name: /TRAPPIST-1 b/ })).not.toContainText("(odhad)");
  await expect(page.getByText("Planety ve výběru")).toBeVisible();
  await expect(page.getByRole("row", { name: /Proxima Cen b/ })).toContainText("m sin i");
  await expect(page.getByRole("row", { name: /TRAPPIST-1 b/ })).not.toContainText("m sin i");
});

test("mass-radius caption reports transit-only medians and drawn count", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Mass–radius diagram" })).toBeVisible();
  await expect(page.locator(".obs-caption").filter({ hasText: "Zobrazeno 1050" })).toBeVisible();
  await expect(page.locator(".obs-caption").filter({ hasText: "2,45" })).toBeVisible();
  await expect(page.locator(".obs-caption").filter({ hasText: "6,99" })).toBeVisible();
  await expect(page.getByText("Transit: 792")).toBeVisible();
});
