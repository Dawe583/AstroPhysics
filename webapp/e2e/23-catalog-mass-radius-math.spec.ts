import { test, expect } from "./fixtures";

test("/research renders mass-radius catalog quantities as searchable accessible math without viewport overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/research");
  await page.getByRole("tab", { name: "Katalog publikací" }).click();

  const search = page.getByRole("textbox", { name: "Hledat v katalogu publikací" });
  const result = page.locator("#main-content ul > li").first();

  await search.fill("1,34 +0,15/−0,16 M_sun");
  await expect(result.getByRole("heading", { level: 3 })).toHaveText(
    "A NICER View of PSR J0030+0451: Millisecond Pulsar Parameter Estimation",
  );
  const radiusMass = result.locator('.katex annotation[encoding="application/x-tex"]').first();
  await expect(radiusMass).toContainText("M=1{,}34^{+0{,}15}_{-0{,}16}");
  await expect(result.locator(".katex math").first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await search.fill("2,01 ± 0,04 M_sun");
  await expect(result.getByRole("heading", { level: 3 })).toHaveText("A Massive Pulsar in a Compact Relativistic Binary");
  await expect(result.locator('.katex annotation[encoding="application/x-tex"]').first()).toContainText("2{,}01\\pm0{,}04\\,M_\\odot");

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(result.locator(".katex math").first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});
