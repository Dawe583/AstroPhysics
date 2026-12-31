import { test, expect, type Page } from "./fixtures";

test.use({ viewport: { width: 1280, height: 800 } });

function leftDock(page: Page) {
  return page.getByRole("navigation", { name: "Hlavní navigace" });
}

test("desktop 1280: each of the 30 destinations has its own icon and accessible name", async ({ page }) => {
  await page.goto("/");
  const dock = leftDock(page);
  await expect(dock).toBeVisible();
  expect((await dock.boundingBox())!.x).toBeLessThan(200);
  const links = dock.getByRole("link");
  await expect(links).toHaveCount(30);
  const paths = await links.evaluateAll(items => items.map(item => item.getAttribute("href")));
  expect(new Set(paths).size).toBe(30);
  const drawings = await links.locator("svg").evaluateAll(items => items.map(item => item.innerHTML));
  expect(new Set(drawings).size).toBe(30);
  for (const link of await links.all()) {
    await expect(link).toBeVisible();
    await expect(link).toHaveAccessibleName(/\S/);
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
    const dock = leftDock(page);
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

