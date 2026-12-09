import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test("/gw renders the GWTC subset with a sortable table and derived chirp mass", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Gravitační vlny" })).toBeVisible();
  const rows = page.locator("table.obs-table tbody tr");
  await expect(rows).toHaveCount(17);
  await expect(page.getByRole("heading", { name: /GW150914/ })).toBeVisible();

  await expect(page.locator('table.obs-table thead th[aria-sort="ascending"]')).toHaveCount(1);
  const firstMass = await rows.first().locator("td").first().textContent();
  const massHeader = page.getByRole("columnheader").filter({ has: page.getByRole("button", { name: /Řadit podle m1/ }) });
  await massHeader.getByRole("button").click();
  await expect(massHeader).toHaveAttribute("aria-sort", "ascending");
  await expect(page.locator("table.obs-table thead th[aria-sort]")).toHaveCount(1);
  const sortedMass = await rows.first().locator("td").first().textContent();
  expect(sortedMass).not.toBe(firstMass);
  await massHeader.getByRole("button").click();
  await expect(massHeader).toHaveAttribute("aria-sort", "descending");
  await expect(rows.first().locator("td").first()).not.toHaveText(sortedMass!);

  await page.getByRole("button", { name: /GW170817/ }).click();
  await expect(page.getByRole("heading", { name: /GW170817/ })).toBeVisible();
  await expect(page.getByText(/only event here with an electromagnetic counterpart/)).toBeVisible();
});

test("GW170817 remnant is unpublished and FAR unit yr⁻¹", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /GW170817/ }).click();
  await expect(page.getByText(/převyšuje součet/)).toHaveCount(0);
  await expect(page.getByText(/yr⁻¹/)).toBeVisible();
});

test("GW190814 class is marked uncertain", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("row", { name: /GW190814/ })).toContainText("(nejistá)");
  await page.getByRole("button", { name: /GW190814/ }).click();
  await expect(page.getByText(/Klasifikace této události je nejistá/)).toBeVisible();
});
