import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 800 } });

async function leftDock(page: any) {
  const navs = page.locator("nav");
  const n = await navs.count();
  for (let i = 0; i < n; i++) {
    const el = navs.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const box = await el.boundingBox();
    if (box && box.x < 200 && (await el.locator("a,button").count()) === 12) return el; // levy vertikalni dock
  }
  // fallback pro srozumitelnou chybu: desktopova navigace
  return page.locator('nav[aria-label="Hlavn\u00ed navigace"]').first();
}

test("desktop 1280: levy dock ma 12 ikonek", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  const dock = await leftDock(page);
  await expect(dock).toBeVisible();
  const box = await dock.boundingBox();
  expect(box, "levy dock musi existovat").not.toBeNull();
  expect(box!.x, `levy dock musi byt u leveho okraje (x=${box!.x})`).toBeLessThan(200);
  const icons = dock.locator("a,button");
  expect(await icons.count(), "levy dock musi mit 12 ikonek").toBe(12);
  for (let i = 0; i < 12; i++) {
    const el = icons.nth(i);
    await expect(el).toBeVisible();
    const name = (await el.getAttribute("aria-label")) ?? (await el.getAttribute("title")) ?? "";
    expect(name.trim().length, `ikona #${i} musi mit pristupny nazev`).toBeGreaterThan(0);
  }
});

test("desktop 1280: zadny prekryv Topbar/dock/obsah", async ({ page }) => {
  for (const r of ["/", "/studies", "/viz", "/settings"]) {
    await page.goto(r, { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
    const rect = async (loc: any) => loc.evaluate((el: Element) => {
      const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
    });
    const header = await rect(page.locator("header").first());
    // obsahovy box = vnitrni kontejner (main je full-bleed schvalne, offset resi padding)
    const inner = await rect(page.locator("#main-content > *").first());
    const dock = await leftDock(page);
    const dockBox = await rect(dock);
    const padLeft = await page.locator("#main-content").first().evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
    const ov = (a: any, b: any) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) > 1 && Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) > 1;
    expect(ov(header, inner), `Topbar se prekryva s obsahem na ${r}`).toBe(false);
    expect(ov(dockBox, inner), `Dock se prekryva s obsahem na ${r} (dock=${JSON.stringify(dockBox)} obsah=${JSON.stringify(inner)})`).toBe(false);
    expect(inner.left, `obsah musi zacinat za dockem (dock right=${dockBox.right}, obsah left=${inner.left}) na ${r}`).toBeGreaterThanOrEqual(dockBox.right);
    expect(padLeft, `main musi mit levy offset pro dock na ${r}`).toBeGreaterThanOrEqual(dockBox.right - dockBox.left);
    const scroll = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
    expect(scroll.sw, `horizontalni preteceni na ${r}`).toBeLessThanOrEqual(scroll.w);
  }
});

