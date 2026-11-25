import { test, expect, Page } from "@playwright/test";
import { noHorizontalScroll } from "./helpers";

export const EXPECTED_HREFS = [
  "/", "/studies", "/projects", "/research", "/tasks", "/resources",
  "/roadmap", "/settings", "/lab", "/studio", "/viz", "/ladder", "/learn", "/install",
];

// Novy dock (upgrade kap.2): nav[data-testid=dock-bar] / "Mobilni navigace".
// Stary dock (pred upgradem): nav "Hlavni navigace" s 14 odkazy — test pak FAILNE se zpravou.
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
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
    const dock = await mobileDock(page);
    await expect(dock).toBeVisible();
    const btns = dock.locator("a,button");
    let visible = 0;
    const n = await btns.count();
    for (let i = 0; i < n; i++) if (await btns.nth(i).isVisible()) visible++;
    expect(visible, `mobilni dock musi mit presne 5 viditelnych tlacitek (4 odkazy + stred), nacteno ${visible} z ${n}`).toBe(5);
  });

  test(`mobile ${m.name}: stred ma aria-expanded + tap otevre sheet s 14 polozkami`, async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
    const dock = await mobileDock(page);
    await expect(dock).toBeVisible();
    const center = await dockOpener(dock);
    await expect(center, "stredove tlacitko docku musi mit aria-expanded").toHaveAttribute("aria-expanded", /true|false/);
    expect(await center.getAttribute("aria-expanded")).toBe("false");
    await center.tap().catch(() => center.click());
    const sheet = page.locator('[data-testid="menu-sheet"], [role="dialog"]');
    await expect(sheet.first(), "po tapu na stred se musi otevrit sheet [role=dialog]").toBeVisible({ timeout: 8000 });
    expect(await center.getAttribute("aria-expanded")).toBe("true");
    // 14 polozek: over href (funguje i pro ASCII labely i diakritiku)
    const box = sheet.first();
    const links = box.locator("a[href]");
    for (const href of EXPECTED_HREFS) {
      await expect(box.locator(`a[href="${href}"]`).first(), `sheet musi obsahovat polozku ${href}`).toBeVisible();
    }
    expect(await links.count(), "sheet musi mit 14 polozek").toBe(14);
    // kazda polozka ma pristupny nazev
    const unnamed = await links.evaluateAll((els) =>
      els.filter((el) => !(((el as HTMLElement).innerText ?? "").trim() || (el.getAttribute("aria-label") ?? "").trim())).length);
    expect(unnamed, `${unnamed} polozek sheetu bez nazvu`).toBe(0);
  });

  test(`mobile ${m.name}: zadny horizontalni scroll`, async ({ page }) => {
    for (const r of ["/", "/viz", "/lab", "/learn"]) {
      await page.goto(r, { waitUntil: "domcontentloaded" });
      await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
      await noHorizontalScroll(page);
    }
  });
}
