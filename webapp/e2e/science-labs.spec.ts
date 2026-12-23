import { test, expect } from "./fixtures";

test("dark-matter lab exposes rotation, lensing and detection tabs", async ({ page }) => {
  await page.goto("/dark-matter");
  await expect(page.getByRole("heading", { level: 1, name: "Laboratoř temné hmoty" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Rotační křivka" })).toBeVisible();
  await page.getByRole("tab", { name: "Čočkování" }).click();
  await expect(page.getByRole("img", { name: "Einsteinův poloměr" })).toBeVisible();
  await page.getByRole("tab", { name: "Přímá detekce" }).click();
  await expect(page.getByText(/recent-results/)).toBeVisible();
});

test("compact-objects lab compares EHT presets and labels the bounce", async ({ page }) => {
  await page.goto("/compact-objects");
  await expect(page.getByRole("heading", { level: 1, name: "Kompaktní objekty" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "M87*" })).toBeVisible();
  await page.getByRole("tab", { name: "Odraz bílé díry" }).click();
  await expect(page.getByText(/teoretický model, ne pozorování/)).toBeVisible();
});

test("research archive tab quotes the December findings", async ({ page }) => {
  await page.goto("/research?tab=archiv");
  await expect(page.getByRole("heading", { name: "Archiv a audit" })).toBeVisible();
  await expect(page.getByText("11.36 km", { exact: true })).toBeVisible();
  await expect(page.getByText("0.49 min", { exact: true })).toBeVisible();
});
