import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test("Hubble-tension measurements render as accessible math without changing source text on mobile and desktop", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem("astrophysics-language", "cs"));
    await page.goto("/ladder", { waitUntil: "domcontentloaded" });

    const planck = page.getByRole("img", { name: "H₀ (Planck): 67,36 ± 0,54 km/s/Mpc" });
    const shoes = page.getByRole("img", { name: "H₀ (SH0ES): 73,04 ± 1,04 km/s/Mpc" });
    await expect(planck.locator("math")).toBeAttached();
    await expect(shoes.locator("math")).toBeAttached();
    await expect(planck.locator('annotation[encoding="application/x-tex"]')).toContainText("H_0");
    await expect(page.locator("p").filter({ hasText: "Přepínač" }).locator(".katex-mathml math")).toHaveCount(3);
    await expect(planck).toContainText("67,36");
    await expect(shoes).toContainText("73,04");
    await expect(page.locator("body")).toContainText("v tom žije celá Hubble tension.");
    await expect(page.locator("body")).toContainText("Riess et al. (SH0ES)");
    await expect(page.locator("body")).toContainText("Planck Collaboration");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
