import { test, expect, Page } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

export const EXPECTED_HREFS = [
  "/", "/studies", "/projects", "/research", "/tasks", "/resources",
  "/roadmap", "/settings", "/lab", "/viz", "/dark-matter", "/compact-objects",
  "/ladder", "/learn", "/install", "/archive", "/gallery", "/sky", "/gw", "/systems", "/prehled", "/materials", "/studio", "/kepler", "/experiments", "/moon", "/workspace", "/mission-control", "/signals", "/connections",
];

// Novy dock (upgrade kap.2): nav[data-testid=dock-bar] / "Mobilni navigace".
// Stary dock (pred upgradem): nav "Hlavni navigace" s 13 odkazy — test pak FAILNE se zpravou.
async function mobileDock(page: Page) {
  const fresh = page.locator('nav[data-testid="dock-bar"], nav[aria-label="Mobiln\u00ed navigace"], nav[aria-label="Mobilni navigace"]');
  if ((await fresh.count()) > 0 && await fresh.first().isVisible().catch(() => false)) return fresh.first();
  return page.locator('nav[aria-label="Hlavn\u00ed navigace"]').last();
}

async function dockOpener(dock: any) {
  const op = dock.locator('button[data-testid="dock-opener"], button[aria-expanded]');
  if ((await op.count()) > 0) return op.first();
  const all = dock.locator("a,button");
  return all.nth(Math.floor((await all.count()) / 2));
}

const MOBILE = [
  { name: "360x740", viewport: { width: 360, height: 740 } },
  { name: "390x844", viewport: { width: 390, height: 844 } },
];

for (const m of MOBILE) {
  test.use({ viewport: m.viewport, hasTouch: true, isMobile: true });

  test(`mobile ${m.name}: dock ma presne 5 viditelnych tlacitek`, async ({ page }) => {
    const english = m.viewport.width === 390;
    await page.setViewportSize(m.viewport);
    await page.addInitScript((lang) => localStorage.setItem("astrophysics-language", lang), english ? "en" : "cs");
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
    const dock = await mobileDock(page);
    await expect(dock).toBeVisible();
    const home = dock.locator('a[href="/"]');
    const lab = dock.locator('a[href="/lab"]');
    await expect(home).toHaveAccessibleName(english ? "Sky" : "Obloha");
    await expect(home).toHaveAccessibleDescription(english ? "Observations" : "Pozorování");
    await expect(home).toHaveAttribute("aria-current", "page");
    await expect(lab).toHaveAccessibleName("Lab");
    await expect(lab).toHaveAccessibleDescription(english ? "Laboratory" : "Laboratoř");
    await expect(page.getByTestId("dock-opener")).toHaveAccessibleName("Menu");
    await expect(page.getByRole("button", { name: english ? "Search" : "Hledat", exact: true })).toBeVisible();
    const btns = dock.locator("a,button");
    let visible = 0;
    const n = await btns.count();
    for (let i = 0; i < n; i++) if (await btns.nth(i).isVisible()) visible++;
    expect(visible, `mobilni dock musi mit presne 5 viditelnych tlacitek (4 odkazy + stred), nacteno ${visible} z ${n}`).toBe(5);
    await lab.press("Enter");
    await expect(lab).toHaveAttribute("aria-current", "page");
    await expect(home).not.toHaveAttribute("aria-current", "page");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test(`mobile ${m.name}: stred ma aria-expanded + tap otevre sheet s 30 polozkami`, async ({ page }) => {
    await page.setViewportSize(m.viewport);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
    const dock = await mobileDock(page);
    await expect(dock).toBeVisible();
    const center = await dockOpener(dock);
    await expect(center, "stredove tlacitko docku musi mit aria-expanded").toHaveAttribute("aria-expanded", /true|false/);
    expect(await center.getAttribute("aria-expanded")).toBe("false");
    await expect(center).not.toHaveAttribute("aria-controls", /.+/);
    await center.tap().catch(() => center.click());
    const sheet = page.locator('[data-testid="menu-sheet"], [role="dialog"]');
    await expect(sheet.first(), "po tapu na stred se musi otevrit sheet [role=dialog]").toBeVisible({ timeout: 8000 });
    expect(await center.getAttribute("aria-expanded")).toBe("true");
    await expect(center).toHaveAttribute("aria-controls", "mobile-menu-sheet");
    // 30 polozek: over href (funguje i pro ASCII labely i diakritiku)
    const box = sheet.first();
    const links = box.locator("a[href]");
    for (const href of EXPECTED_HREFS) {
      await expect(box.locator(`a[href="${href}"]`).first(), `sheet musi obsahovat polozku ${href}`).toBeVisible();
    }
    expect(await links.count(), "sheet musi mit 30 polozek").toBe(EXPECTED_HREFS.length);
    // kazda polozka ma pristupny nazev
    const unnamed = await links.evaluateAll((els) =>
      els.filter((el) => !(((el as HTMLElement).innerText ?? "").trim() || (el.getAttribute("aria-label") ?? "").trim())).length);
    expect(unnamed, `${unnamed} polozek sheetu bez nazvu`).toBe(0);
    await expect(box.locator('a[href="/"]')).toHaveAttribute("aria-current", "page");

    if (m.viewport.width === 360) {
      // The last destination still fits on a small phone with both safe-area insets.
      await page.setViewportSize({ width: 320, height: 660 });
      await page.evaluate(() => {
        document.documentElement.style.setProperty("--sat", "24px");
        document.documentElement.style.setProperty("--sab", "34px");
      });
      await box.locator('a[href="/install"]').scrollIntoViewIfNeeded();
      await expect(box.locator('a[href="/install"]')).toBeInViewport({ ratio: 1 });
      await box.locator('a[href="/research"]').press("Enter");
      await expect(page).toHaveURL(/\/research$/);
      await expect(box).toHaveCount(0);
      await expect(page.locator("#main-content")).toBeFocused();
    } else {
      // A hidden mobile modal must not trap the pointer or focus on a wider screen.
      await page.setViewportSize({ width: 1024, height: 768 });
      await expect(center).toHaveAttribute("aria-expanded", "false");
      await expect(box).toHaveCount(0);
      await expect(page.locator("body")).toHaveCSS("pointer-events", "auto");
      await expect(page.locator('.atlas-rail [aria-current="page"]')).toBeFocused();
    }
  });

  test(`mobile ${m.name}: zadny horizontalni scroll`, async ({ page }) => {
    for (const r of ["/", "/viz", "/lab", "/learn"]) {
      await page.goto(r, { waitUntil: "domcontentloaded" });
      await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
      await noHorizontalScroll(page);
    }
  });
}
