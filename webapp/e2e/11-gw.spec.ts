import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("/gw renders the GWTC subset with a sortable table and derived chirp mass", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Gravitační vlny" })).toBeVisible();
  const rows = page.locator("table.obs-table tbody tr");
  await expect(rows).toHaveCount(17);
  await expect(page.getByRole("heading", { name: /GW150914/ })).toBeVisible();

  const firstMass = await rows.first().locator("td").first().textContent();
  await page.getByRole("button", { name: /Řadit podle m1/ }).click();
  const sortedMass = await rows.first().locator("td").first().textContent();
  expect(sortedMass).not.toBe(firstMass);

  await page.getByRole("button", { name: /GW170817/ }).click();
  await expect(page.getByRole("heading", { name: /GW170817/ })).toBeVisible();
  await expect(page.getByText(/only event here with an electromagnetic counterpart/)).toBeVisible();
});

test("GW170817 remnant caveat and FAR unit yr⁻¹", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /GW170817/ }).click();
  await expect(page.getByText(/převyšuje součet/)).toBeVisible();
  await expect(page.getByText(/není hmotnost černé díry po srážce/)).toBeVisible();
  await expect(page.getByText(/yr⁻¹/)).toBeVisible();
});
