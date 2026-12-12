import { test, expect } from "./fixtures";

test("AX39: 'n' jde napsat do vstupu na /tasks a zkratka funguje mimo vstup", async ({ page }) => {
  await page.goto("/tasks");
  const input = page.getByPlaceholder("Nový úkol…");
  await input.click();
  await input.pressSequentially("nana");
  await expect(input).toHaveValue("nana");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("n");
  await expect(input).toBeFocused();

  // Keep the search and open/closed state when switching between both task layouts.
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await input.fill("Atlas 716");
  await input.press("Enter");
  const search = page.getByRole("textbox", { name: "Hledat úkoly" });
  await search.fill("Atlas 716");
  const view = page.getByRole("group", { name: "Zobrazení úkolů" });
  await view.getByRole("button", { name: "Kanban" }).click();
  await expect(page.getByRole("button", { name: /^Splnit úkol/ })).toHaveCount(1);
  await page.getByRole("button", { name: "Splnit úkol Atlas 716" }).press("Enter");
  const done = page.locator(".daily-column").filter({ has: page.getByRole("heading", { name: "Hotovo" }) });
  await expect(done.getByRole("button", { name: "Znovu otevřít úkol Atlas 716" })).toBeVisible();
  await view.getByRole("button", { name: "Seznam" }).click();
  const filters = page.getByRole("group", { name: "Filtrovat úkoly" });
  await filters.getByRole("button", { name: /Otevřené/ }).click();
  await expect(page.getByRole("button", { name: "Znovu otevřít úkol Atlas 716" })).toHaveCount(0);
  await page.getByRole("button", { name: "Zrušit filtry" }).click();
  await expect(search).toBeFocused();
  await expect(page.getByRole("button", { name: "Znovu otevřít úkol Atlas 716" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
