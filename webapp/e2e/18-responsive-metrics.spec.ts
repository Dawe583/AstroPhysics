import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

for (const width of [320, 390]) {
  test(`study metrics do not cause horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/studies", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "12týdenní plán" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByText("Dokončeno", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("V běhu", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("K zahájení", { exact: true }).first()).toBeVisible();

    // Previewing moves focus, not progress; opening a hidden week clears the filter.
    const index = page.getByRole("group", { name: "Náhled týdne" });
    const first = index.getByRole("button").first();
    const last = index.getByRole("button").last();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    const original = await last.getAttribute("aria-label");
    await first.press("End");
    await expect(last).toBeFocused();
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(last).toHaveAttribute("aria-label", original!);
    const title = await page.locator(".study-preview h2").innerText();
    const filters = page.getByRole("group", { name: "Filtrovat týdny podle stavu" });
    await filters.getByRole("button", { name: "Dokončeno" }).click();
    await expect(page.getByText("Žádné týdny neodpovídají filtru")).toBeVisible();
    await page.getByRole("button", { name: "Přejít na týden 12" }).press("Enter");
    await expect(filters.getByRole("button", { name: "Vše" })).toHaveAttribute("aria-pressed", "true");
    const heading = page.locator("#study-week-12");
    await expect(heading).toBeFocused();
    await expect(heading).toHaveText(title);
    await expect(heading).toBeInViewport({ ratio: 1 });
  });

  test(`project controls fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Projekty" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Hledat projekt" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Seřadit projekty" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`research controls fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/research", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Výzkum" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Poznámky" })).toBeVisible();
    await expect(page.getByPlaceholder("Hledat v poznámkách…")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`resources page fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/resources", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Zdroje a literatura" })).toBeVisible();
    const remove = page.getByRole("button", { name: /^Odebrat zdroj/ }).first();
    await expect(remove).toBeVisible();
    const box = await remove.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(43.9);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`prehled fits at ${width}px settled (reduced motion)`, async ({ isolatedBrowser: browser }) => {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    try {
      await page.goto("/prehled", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "AstroPhysics Study Lab" })).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    } finally {
      await context.close();
    }
  });
}

test("resources delete action is visible to keyboard users on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/resources", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Zdroje a literatura" })).toBeVisible();
  const remove = page.getByRole("button", { name: /^Odebrat zdroj/ }).first();
  await remove.focus();
  await expect(remove).toHaveCSS("opacity", "1");
});
