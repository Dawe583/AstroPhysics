import { test, expect } from "./fixtures";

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

test("L 98-59 S2 product card renders with provenance badges", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /L 98-59 · TESS sektor 2/ })).toBeVisible();
  await expect(page.getByText("307210830").first()).toBeVisible();
  await expect(page.getByText("SPOC").first()).toBeVisible();
  await expect(page.getByText("quoted").first()).toBeVisible();
  await expect(page.getByText("numeric").first()).toBeVisible();
  await expect(page.getByText("derived").first()).toBeVisible();
});

test("L 98-59 light-curve chart has accessible name from artifact", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const chart = page.getByRole("img", { name: /3579/ });
  await expect(chart).toBeVisible();
  const label = await chart.getAttribute("aria-label");
  expect(label).toContain("10");
  expect(label).toContain("BTJD");
});

test("L 98-59 table alternative opens by keyboard and states sampling", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const summary = page.getByText(/Tabulka hodnot \(textová alternativa\)/);
  await expect(summary).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Enter");
  const table = page.locator("table.obs-table").filter({ has: page.locator("caption", { hasText: /Každý 10\./ }) });
  await expect(table).toBeVisible();
  await expect(table.locator("caption")).toContainText(/Každý 10\./);
  expect(await table.locator("tbody tr").count()).toBeGreaterThanOrEqual(300);
});

test("L 98-59 footer cites MAST product and sha256", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByText(/tess2018234235059-s0002-0000000307210830-0121-s_lc\.fits/).first()).toBeVisible();
  await expect(page.getByText(/516d3ee2[0-9a-f]{56}/).first()).toBeVisible();
});

test("L 98-59 transit depths table compares measured vs catalog", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Hloubky tranzitů planet" })).toBeVisible();
  const depths = page.locator("table.obs-table").filter({ has: page.locator("caption", { hasText: /Hloubka tranzitu každé/ }) });
  const rowB = depths.getByRole("row", { name: /L 98-59 b/ });
  await expect(rowB).toContainText("589");
  await expect(rowB).toContainText(/500,\d/);
  await expect(depths.getByRole("row", { name: /L 98-59 c/ })).toContainText(/1[\s\u00A0]486/);
  await expect(page.getByText(/Vyřazeny ze složení fází: L 98-59 e/)).toBeVisible();
});

test("systems page heading order stays clean with science panel", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /L 98-59 · TESS sektor 2/ })).toBeVisible();
  const levels = await page.locator("#main-content").evaluate((root) =>
    [...root.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])),
  );
  let prev = 0;
  for (const lvl of levels) {
    expect(lvl - prev).toBeLessThanOrEqual(1);
    prev = lvl;
  }
  await expect(page.getByRole("heading", { name: /L 98-59 · TESS sektor 2/, level: 2 })).toHaveCount(1);
});
