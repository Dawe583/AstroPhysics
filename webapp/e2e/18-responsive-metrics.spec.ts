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

    // Inspecting a phase must not mark it complete or advance the curriculum.
    await page.goto("/roadmap");
    const phases = page.getByRole("tablist", { name: "Fáze studia" });
    const master = phases.getByRole("tab", { name: /Magistr/ });
    await expect(master).toHaveAttribute("aria-selected", "true");
    const current = page.getByRole("tabpanel");
    await expect(current).toContainText("Geometrie");
    await master.press("End");
    await expect(current).toContainText("Vlastní výzkum");
    await page.getByRole("button", { name: "První nesplněná fáze" }).click();
    await expect(master).toBeFocused();
    await expect(current.getByRole("button", { name: "Označit jako splněno" })).toHaveAttribute("aria-pressed", "false");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`project controls fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Projekty" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Hledat projekt" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Seřadit projekty" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const search = page.getByRole("textbox", { name: "Hledat projekt" });
    await search.fill("astroPy");
    await expect(page.getByRole("status").filter({ hasText: "Výsledky" })).toContainText("1 / 5");
    await page.getByRole("button", { name: "Seznam", exact: true }).click();
    const card = page.locator(".catalogue-project").filter({ hasText: "Astrodata" });
    await expect(card).toBeVisible();
    for (const label of await card.locator(".catalogue-status button > span").all()) {
      // A broken word such as 'Pozastavi / t' still fits the page and the button.
      expect(await label.evaluate(el => el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1)).toBe(true);
    }
    await card.getByRole("button", { name: /Zvýšit pokrok/ }).click();
    await expect(card.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");
    await card.getByRole("button", { name: "Aktivovat" }).click();
    await expect(card.getByRole("button", { name: "Aktivovat" })).toBeDisabled();
    await search.fill("zzzz-no-match");
    await page.getByRole("button", { name: "Zrušit filtry" }).click();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    await page.reload();
    await expect(card.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");
    await expect(card.getByRole("button", { name: "Aktivovat" })).toBeDisabled();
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
    const search = page.getByRole("textbox", { name: "Hledat zdroj" });
    await search.fill("stsci.edu");
    await expect(page.getByRole("heading", { name: "Kepler dataset" })).toBeVisible();
    await page.getByRole("button", { name: "Seznam", exact: true }).click();
    await page.getByRole("button", { name: /^Knihy/ }).click();
    await expect(page.getByText("Žádné zdroje neodpovídají filtrům")).toBeVisible();
    const add = page.getByRole("button", { name: "Přidat nový zdroj" });
    await add.press("Enter");
    const title = page.getByRole("textbox", { name: "Název zdroje" });
    await expect(title).toBeFocused();
    await title.fill("Papírový atlas");
    await title.press("Enter");
    await expect(add).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(page.getByRole("heading", { name: "Papírový atlas" })).toBeVisible();
    await page.reload();
    const trash = page.getByRole("button", { name: "Odebrat zdroj Papírový atlas" });
    page.once("dialog", dialog => dialog.dismiss());
    await trash.click();
    await expect(trash).toBeVisible();
    page.once("dialog", dialog => dialog.accept());
    await trash.click();
    await expect(trash).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Spacetime and Geometry/ })).toBeFocused();
  });

  test(`prehled fits at ${width}px settled (reduced motion)`, async ({ isolatedBrowser: browser }) => {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    try {
      // Only a new task in this isolated browser; never rely on a seeded future date.
      await page.goto("/tasks");
      await page.getByLabel("Termín splnění").fill("2099-12-31");
      const title = page.getByRole("textbox", { name: "Nový úkol" });
      await title.fill("Kontrola dalekohledu");
      await title.press("Enter");
      await expect(page.getByRole("button", { name: "Splnit úkol Kontrola dalekohledu" })).toBeVisible();
      await page.goto("/prehled", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "AstroPhysics Study Lab" })).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const entry = page.getByRole("button", { name: "Splnit úkol Kontrola dalekohledu" });
      await expect(entry).toHaveCount(0);
      await page.getByRole("button", { name: /^Později/ }).click();
      await expect(entry).toBeVisible();
      await page.getByRole("link", { name: "Otevřít úkoly" }).click();
      await expect(page).toHaveURL(/tasks\?filter=upcoming/);
      await expect(page.getByRole("button", { name: /^Později/ })).toHaveAttribute("aria-pressed", "true");
      await expect(entry).toBeVisible();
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
