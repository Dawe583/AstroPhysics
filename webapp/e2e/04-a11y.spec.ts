import { test, expect, Page } from "./fixtures";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function openSheet(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  const dock = page.locator('nav[data-testid="dock-bar"], nav[aria-label="Mobiln\u00ed navigace"], nav[aria-label="Mobilni navigace"], nav[aria-label="Hlavn\u00ed navigace"]').last();
  await expect(dock).toBeVisible();
  const op = dock.locator('button[data-testid="dock-opener"], button[aria-expanded]');
  const center = (await op.count()) > 0 ? op.first() : (await (async () => {
    const all = dock.locator("a,button"); return all.nth(Math.floor((await all.count()) / 2));
  })());
  await center.tap().catch(() => center.click());
  const sheet = page.locator('[data-testid="menu-sheet"], [role="dialog"]').first();
  await expect(sheet, "sheet se musi otevrit").toBeVisible({ timeout: 8000 });
  return sheet;
}

test("a11y: focus-trap v sheetu (Tab zustava uvnitr)", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const sheet = await openSheet(page);
  const focusables = sheet.locator("a[href],button:not([disabled])");
  expect(await focusables.count(), "sheet musi mit fokusovatelne polozky").toBeGreaterThanOrEqual(12);
  // Don't mask a regression by manually moving focus into the sheet.
  const close = sheet.getByRole("button", { name: "Zavřít menu" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(focusables.last()).toBeFocused();
  await expect(focusables.last()).toBeInViewport({ ratio: 0.98 });
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await expect(close).toBeInViewport({ ratio: 1 });
  const total = await focusables.count();
  for (let i = 0; i < total + 2; i++) await page.keyboard.press("Tab");
  const inside = await page.locator(":focus").evaluate((el) => !!el.closest('[role="dialog"]'));
  expect(inside, "fokus utekl ze sheetu — chybi focus-trap").toBe(true);
});

test("a11y: Esc zavira sheet", async ({ page }) => {
  const sheet = await openSheet(page);
  await page.keyboard.press("Escape");
  await expect(sheet, "Esc musi zavrit sheet").toBeHidden({ timeout: 5000 });
  const opener = page.getByTestId("dock-opener");
  await expect(opener).toBeFocused();

  // Warm the lazy palette, then ensure the mobile modal owns the keyboard.
  const search = page.getByRole("dialog", { name: "Hledat", exact: true });
  for (const key of ["Control+K", "Meta+K"]) {
    await page.keyboard.press(key);
    await expect(search.getByRole("combobox")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(search).toHaveCount(0);
    await expect(opener).toBeFocused();

    await opener.press("Enter");
    const close = page.getByTestId("menu-sheet").getByRole("button", { name: "Zavřít menu" });
    await expect(close).toBeFocused();
    await page.keyboard.press(key);
    await expect(page.locator('[role="dialog"]')).toHaveCount(1);
    await expect(close).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);
  }
});

test("a11y: kontrast + pristupne nazvy + focus-visible + skip-link", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  const bad = await page.locator("button").evaluateAll((els) =>
    els.filter((el) => {
      const t = ((el as HTMLElement).innerText ?? "").trim();
      const a = el.getAttribute("aria-label") ?? el.getAttribute("title") ?? "";
      return t.length === 0 && a.trim().length === 0;
    }).length);
  expect(bad, `${bad} tlacitek bez pristupneho nazvu`).toBe(0);
  const focusCSS = await page.evaluate(() => {
    for (const sh of Array.from(document.styleSheets)) {
      try {
        for (const r of Array.from((sh as CSSStyleSheet).cssRules)) {
          if (r.cssText.includes(":focus-visible")) return r.cssText.slice(0, 300);
        }
      } catch { /* cross-origin */ }
    }
    return "";
  });
  expect(focusCSS.length, "chybi :focus-visible styl").toBeGreaterThan(0);
  await expect(page.locator(".skip-link").first()).toBeAttached();
  const ratio = await page.evaluate(() => {
    const lum = (rgb: number[]) => {
      const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
    };
    const parse = (s: string) => (s.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
    const mainCs = getComputedStyle(document.querySelector("#main-content") ?? document.body);
    const bodyCs = getComputedStyle(document.body);
    const bgRaw = bodyCs.backgroundColor;
    const bg = (bgRaw === "rgba(0, 0, 0, 0)" || bgRaw === "transparent") ? "#e8ebf2" : bgRaw;
    const L1 = lum(parse(mainCs.color)), L2 = lum(parse(bg));
    const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
    return (hi + 0.05) / (lo + 0.05);
  });
  expect(ratio, `kontrast text/pozadi prilis nizky (${ratio})`).toBeGreaterThan(3);
});

test("a11y: reduced-motion stranka pouzitelna", async ({ isolatedBrowser: browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs: string[] = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto("/", { waitUntil: "domcontentloaded" });
  await expect(p.locator("#main-content")).toBeVisible({ timeout: 15000 });
  expect(errs, errs.join("\n")).toEqual([]);
  await ctx.close();
});
