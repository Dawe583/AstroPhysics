import { test, expect } from "./fixtures";

test.describe("Week 4 exoplanet PCA on mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

  test("opens from Studies by keyboard, filters the data, and restores focus", async ({ page }) => {
    await page.goto("/studies");
    const opener = page.getByRole("button", { name: "Otevřít PCA experiment s exoplanetami" });
    await opener.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "PCA skutečných exoplanet" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("img", { name: /Hmotnost a poloměr exoplanet/ })).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Od logaritmu k vlastním vektorům" })).toBeVisible();
    await expect(dialog.locator(".katex").first()).toBeVisible();

    const allCount = await dialog.locator("[aria-live='polite'] strong").first().textContent();
    await dialog.getByRole("combobox", { name: "Metoda objevu exoplanet" }).selectOption("Transit");
    await expect(dialog.locator("[aria-live='polite'] strong").first()).not.toHaveText(allCount ?? "");
    await expect(dialog.getByRole("table", { name: "Prvních pět zobrazených exoplanet" })).toBeAttached();
    await expect(page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).resolves.toBe(true);
    const dock = await page.getByTestId("dock-bar").boundingBox();
    expect(dock).not.toBeNull();
    const modalCoversDock = await page.evaluate(({ x, y }) =>
      Boolean(document.elementFromPoint(x, y)?.closest(".nm-modal-backdrop")),
    { x: dock!.x + dock!.width / 2, y: dock!.y + dock!.height / 2 });
    expect(modalCoversDock).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
});

test.describe("Week 4 exoplanet PCA on desktop", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test("shows both eigenmodes and keeps the plot static", async ({ page }) => {
    await page.goto("/studies");
    await page.getByRole("button", { name: "Otevřít PCA experiment s exoplanetami" }).click();
    const dialog = page.getByRole("dialog", { name: "PCA skutečných exoplanet" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/PC1 · λ =/)).toBeVisible();
    await expect(dialog.getByText(/PC2 · λ =/)).toBeVisible();
    await expect(dialog.getByText(/PCA popisuje strukturu tohoto výběru/)).toBeVisible();
    await expect(page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).resolves.toBe(true);
  });
});
