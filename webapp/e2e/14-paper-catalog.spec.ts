import { test, expect } from "@playwright/test";

test("/research catalog filters verified papers and adds one to the library once", async ({ page }) => {
  await page.goto("/research");
  await page.getByRole("tab", { name: "Katalog publikací" }).click();

  const count = page.locator("#main-content").getByRole("status").filter({ hasText: /publikací/ });
  await expect(count).toContainText("220 z 220 publikací");

  const firstCard = page.locator("#main-content ul > li").first();
  const title = (await firstCard.getByRole("heading", { level: 3 }).innerText()).trim();

  await page.getByRole("textbox", { name: "Hledat v katalogu publikací" }).fill("planck");
  await expect(count).not.toContainText("220 z 220");

  await page.getByRole("textbox", { name: "Hledat v katalogu publikací" }).fill("");
  const chip = page.getByRole("group", { name: "Téma" }).getByRole("button").nth(1);
  const chipName = (await chip.innerText()).trim();
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "false");

  const add = page.locator("#main-content ul > li").first().getByRole("button", { name: "Přidat do knihovny" });
  await add.click();
  await expect(page.locator("#main-content ul > li").first().getByRole("button", { name: "V knihovně" })).toBeDisabled();

  await page.getByRole("tab", { name: "Knihovna" }).click();
  await expect(page.getByText(title, { exact: false }).first()).toBeVisible();

  expect(chipName.length).toBeGreaterThan(0);
});
