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

for (const language of ["cs", "en"] as const) {
  test("Week 4 PCA: source and filtered readouts at 200% in " + language, async ({ page }) => {
    const en = language === "en";
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/studies");
    const opener = page.getByRole("button", { name: en
      ? "Open the PCA lab for exoplanets" : "Otevřít PCA experiment s exoplanetami" });
    await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: en ? "Exoplanet PCA" : "PCA skutečných exoplanet" });
    await expect(dialog.locator(".katex-mathml math")).toHaveCount(2);
    const filter = dialog.getByRole("combobox");
    await filter.selectOption("Radial Velocity");
    await expect(dialog.locator(".pca-plot circle")).toHaveCount(585);
    await expect(dialog.locator(".pca-scales dd span")).toHaveCount(10);
    await expect(dialog.locator("figcaption")).toContainText(en ? "1,169" : "1 169");
    await expect(dialog.locator("figcaption")).toContainText("585");
    await filter.focus();
    await page.keyboard.press("Tab");
    const link = dialog.getByRole("link", { name: /NASA/ });
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute("href", "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html");
    await expect(link).toBeInViewport();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await expect.poll(() => dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await dialog.locator(".pca-plot").evaluate(svg => {
      const frame = svg.getBoundingClientRect();
      return Array.from(svg.querySelectorAll("text")).every(label => {
        const rect = label.getBoundingClientRect();
        return rect.top >= frame.top - 1 && rect.left >= frame.left - 1
          && rect.bottom <= frame.bottom + 1 && rect.right <= frame.right + 1;
      });
    })).toBe(true);
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  });
}
