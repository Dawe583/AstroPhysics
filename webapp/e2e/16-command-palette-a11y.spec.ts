import { test, expect, type Page } from "./fixtures";

async function openPalette(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  const opener = page.getByRole("button", { name: "Hledat", exact: true });
  await opener.click();
  const input = page.locator('input[placeholder^="Hledat akce"]');
  await expect(input).toBeFocused();
  return { opener, input };
}

test("AX6: vstup palety ma pristupny nazev", async ({ page }) => {
  const { input } = await openPalette(page);
  await expect(input).toHaveAttribute("aria-label", "Hledat akce, stránky a zdroje");
});

test("AX14: paleta je modalni dialog", async ({ page }) => {
  await openPalette(page);
  const dialog = page.getByRole("dialog", { name: "Hledat", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
});

test("AX14: Escape zavira paletu i bez fokusu ve vstupu", async ({ page }) => {
  const { input } = await openPalette(page);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden({ timeout: 5000 });
});

test("AX14: fokus se po zavreni vraci na otviraci tlacitko", async ({ page }) => {
  const { opener, input } = await openPalette(page);
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden({ timeout: 5000 });
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(input).toBeFocused();
  await page.mouse.click(8, 8);
  await expect(input).toBeHidden({ timeout: 5000 });
  await expect(opener).toBeFocused();
});

test("AX14: Tab a Shift+Tab zustavaji uvnitr palety", async ({ page }) => {
  const { input } = await openPalette(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(input).toBeFocused();
  const inside = await page.locator(":focus").evaluate((el) => !!el.closest('[role="dialog"]'));
  expect(inside, "fokus utekl z palety — chybi focus-trap").toBe(true);
});

test("AX15: combobox/listbox/option + aria-activedescendant", async ({ page }) => {
  await openPalette(page);
  const dialog = page.getByRole("dialog", { name: "Hledat", exact: true });
  const combobox = dialog.getByRole("combobox", { name: "Hledat akce, stránky a zdroje", exact: true });
  await expect(combobox).toBeVisible();
  await expect(combobox).toHaveAttribute("aria-expanded", "true");
  const listbox = dialog.getByRole("listbox");
  await expect(listbox).toBeVisible();
  const listboxId = await listbox.getAttribute("id");
  expect(listboxId).toBeTruthy();
  await expect(combobox).toHaveAttribute("aria-controls", listboxId ?? "");
  await combobox.fill("gr");
  const options = dialog.getByRole("option");
  await expect(options).toHaveCount(2);
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "false");
  const firstId = await options.first().getAttribute("id");
  const secondId = await options.nth(1).getAttribute("id");
  expect(firstId).toBeTruthy();
  expect(secondId).toBeTruthy();
  await expect(combobox).toHaveAttribute("aria-activedescendant", firstId ?? "");
  await page.keyboard.press("ArrowDown");
  await expect(combobox).toHaveAttribute("aria-activedescendant", secondId ?? "");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(combobox).toBeFocused();
});

test("AX15 prazdny vysledek: zadny aktivni descendant, Enter nedela nic", async ({ page }) => {
  const { input } = await openPalette(page);
  await input.fill("zzzqq");
  await expect(page.getByText("Nic nenalezeno")).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "false");
  const descendant = await input.getAttribute("aria-activedescendant");
  expect(descendant).toBeNull();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Hledat", exact: true })).toBeVisible();
  expect(page.url()).toMatch(/\/$/);
});

test("regrese: Enter v palete naviguje a fokus jde na main", async ({ page }) => {
  const { input } = await openPalette(page);
  await input.fill("žebří");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/ladder");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("guard: Ctrl+K otevre paletu a fokus se vraci na otviraci tlacitko", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  const opener = page.getByRole("button", { name: "Hledat", exact: true });
  await expect(opener).toHaveAttribute("aria-keyshortcuts", "Control+k Meta+k");
  await opener.focus();
  await page.keyboard.press("Control+K");
  const input = page.locator('input[placeholder^="Hledat akce"]');
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden({ timeout: 5000 });
  await expect(opener).toBeFocused();
  await page.keyboard.press("Meta+K");
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("P12: Home/End skips to first/last option and keeps it in view", async ({ page }) => {
  const { input } = await openPalette(page);
  const dialog = page.getByRole("dialog", { name: "Hledat", exact: true });
  const options = dialog.getByRole("option");
  await input.fill("a");
  expect(await options.count()).toBeGreaterThanOrEqual(3);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(options.nth(2)).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("Home");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await expect(input).toHaveAttribute("aria-activedescendant", (await options.first().getAttribute("id")) ?? "");

  await page.keyboard.press("End");
  await expect(options.last()).toHaveAttribute("aria-selected", "true");
  await expect(input).toHaveAttribute("aria-activedescendant", (await options.last().getAttribute("id")) ?? "");
  const lastInView = await options.last().evaluate((el) => {
    const box = el.closest('[role="listbox"]') as HTMLElement;
    const itemRect = el.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    return itemRect.top >= boxRect.top - 1 && itemRect.bottom <= boxRect.bottom + 1;
  });
  expect(lastInView, "aktivní volba musí být odscrollovaná v seznamu").toBe(true);
  await expect(input).toBeFocused();
});
