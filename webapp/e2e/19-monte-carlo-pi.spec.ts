import { expect, test } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

test.describe("week-six Monte Carlo lab", () => {
  test.describe("mobile with reduced motion", () => {
    test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

    test("keeps manual controls, formulas and the plot usable", async ({ page }) => {
      await page.route("**/api/auth/me", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ email: "e2e@example.cz" }) }));
      await page.goto("/studies", { waitUntil: "domcontentloaded" });

      const lab = page.getByRole("region", { name: /Odhadni π náhodnými body/ });
      await expect(lab).toBeVisible();
      await expect(lab.getByRole("button", { name: "Spustit simulaci" })).toBeDisabled();
      await expect(lab.getByRole("button", { name: "Přidat 100 bodů" })).toBeEnabled();
      await expect(lab.locator(".katex").first()).toBeVisible();
      await expect(lab.locator('.katex annotation[encoding="application/x-tex"]').filter({ hasText: /\\sigma/ })).toHaveCount(1);
      await expect(lab.getByTestId("mc-status")).toContainText("Omezený pohyb je zapnutý");

      const manualBatch = lab.getByRole("button", { name: "Přidat 100 bodů" });
      await manualBatch.focus();
      await manualBatch.press("Enter");
      await expect(lab.getByTestId("mc-samples")).toHaveText("100");
      await lab.getByRole("checkbox", { name: "Ukázat systematickou chybu" }).check();
      await expect(lab.getByTestId("mc-samples")).toHaveText("0");
      await expect(lab.getByText(/Více vzorků zmenší náhodnou chybu/)).toBeVisible();
      expect(await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
      await noHorizontalScroll(page);
    });
  });

  test.describe("desktop with animation", () => {
    test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });

    test("starts, pauses and continues with a manual step", async ({ page }) => {
      await page.route("**/api/auth/me", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ email: "e2e@example.cz" }) }));
      await page.goto("/studies", { waitUntil: "domcontentloaded" });
      const lab = page.getByRole("region", { name: /Odhadni π náhodnými body/ });
      const count = lab.getByTestId("mc-samples");

      await lab.getByRole("button", { name: "Spustit simulaci" }).click();
      await expect.poll(async () => Number((await count.textContent())?.replaceAll(",", ""))).toBeGreaterThan(0);
      await lab.getByRole("button", { name: "Pozastavit simulaci" }).click();
      await page.waitForTimeout(250);
      const pausedAt = await count.textContent();
      await expect(lab.getByTestId("mc-status")).toContainText("Simulace čeká");
      await expect(count).toHaveText(pausedAt ?? "");
      await lab.getByRole("button", { name: "Přidat 1 bod" }).click();
      await expect(count).toHaveText(String(Number(pausedAt?.replaceAll(",", "")) + 1));
      expect(await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(false);
      await noHorizontalScroll(page);
    });
  });
});
