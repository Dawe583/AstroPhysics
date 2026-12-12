import { test, expect } from "./fixtures";
import fold from "../src/data/trappist1-b-fold.json" with { type: "json" };

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

test("observatory: visible destinations, real scan samples, reset and keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Hlavní navigace" });
  await expect(nav.getByRole("link", { name: "Laboratoř" })).toHaveText("Laboratoř");
  const slider = page.getByRole("slider", { name: "Posun epochy" });
  const scan = fold.epoch_scan;
  const best = scan.offsets_min.indexOf(scan.best.offset_min);
  await expect(slider).toHaveValue(String(best));
  await slider.press("ArrowRight");
  await expect(page.getByTestId("scan-depth")).toContainText(scan.depths_pct[best + 1].toFixed(6).replace(".", ",").replace("-", "−"));
  await slider.press("Home");
  await expect(slider).toHaveValue("0");
  await page.getByRole("button", { name: "Nejhlubší pokles" }).click();
  await expect(slider).toHaveValue(String(best));
});

for (const [language, width] of [["cs", 320], ["en", 1366]] as const) {
  test(`neutron-star lab: ${language}, ${width}px, slider and research return path`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/lab?tab=star&ref=test");
    await expect(page.locator("#lab-tab-star")).toHaveAttribute("aria-selected", "true");
    const lab = page.locator("#lab-panel-star");
    const radius = lab.getByRole("slider", { name: language === "cs" ? "Poloměr" : "Radius" });
    const output = lab.getByTestId("surface-redshift");
    await expect(output).toHaveText(/0[.,]2394/);
    await radius.press("End");
    await expect(output).not.toHaveText(/0[.,]2394/);
    await expect(lab.locator(".katex-mathml").first()).toBeAttached();
    await expect(lab.locator(".katex-error")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await lab.getByRole("link", { name: /NICER/ }).click();
    await expect(page.locator("#nicer-title")).toBeVisible();
    await expect(page.getByRole("img", { name: /J0437/ }).first()).toBeVisible();
    await page.locator("#research-panel-nicer").getByRole("link", { name: /[Ll]aborato/ }).click();
    await expect(lab).toBeVisible();
    await page.locator("#lab-tab-star").press("ArrowLeft");
    await expect(lab).toBeHidden();
  });
}

test("mobile epoch inspector: reset remains reachable above the dock", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Posun epochy" });
  await slider.press("End");
  const reset = page.getByRole("button", { name: "Nejhlubší pokles" });
  await page.keyboard.press("Tab");
  await expect(reset).toBeFocused();
  const dock = page.getByTestId("dock-bar");
  const ctl = await reset.boundingBox();
  const dockBox = await dock.boundingBox();
  expect(ctl!.y + ctl!.height).toBeLessThanOrEqual(dockBox!.y);
  await reset.click();
  await expect(slider).toHaveValue(String(fold.epoch_scan.offsets_min.indexOf(fold.epoch_scan.best.offset_min)));
});

test("model presets and the paired medians chart retain the study comparison", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/lab?tab=star&ref=test");
  const lab = page.locator("#lab-panel-star");
  await lab.getByRole("button", { name: "H4", exact: true }).click();
  await expect(lab.getByTestId("radius-value")).toHaveText(/13,6828/);
  const old = await lab.getByTestId("surface-redshift").textContent();
  await lab.getByRole("button", { name: "SLy", exact: true }).click();
  await expect(lab.getByTestId("radius-value")).toHaveText(/11,7122/);
  await expect(lab.getByTestId("surface-redshift")).not.toHaveText(old!);
  await page.getByRole("tab", { name: "Kalkulačky" }).click();
  expect(new URL(page.url()).searchParams.get("ref")).toBe("test");
  await page.goto("/research?tab=nicer");
  const chart = page.getByRole("figure", { name: /J0437/ });
  await expect(chart).toContainText("14,0438");
  await chart.getByRole("button", { name: "Bez ořezu" }).click();
  await expect(chart).toContainText("14,1786");
  await expect(chart.getByRole("button", { name: "Bez ořezu" })).toHaveAttribute("aria-pressed", "true");
});

test("distance ladder: units are rendered, and the example matches the active parallax", async ({ page }) => {
  await page.goto("/ladder");
  const field = page.getByRole("spinbutton", { name: "Paralaxa [mas]" });
  await expect(field).toHaveValue("100");
  await expect(page.locator("main")).not.toContainText(String.raw`\u00A0`);
  await expect(page.locator("main")).toContainText("100 mas ⇒ 10 pc");
  await field.fill("10");
  await expect(page.locator("main")).toContainText("10 mas ⇒ 100 pc");
  const methods = page.getByRole("tablist", { name: "Metoda měření" });
  await expect(methods.getByRole("tab").first()).toContainText("100 pc");
  await methods.getByRole("tab").first().press("End");
  const hubble = methods.getByRole("tab", { name: /Hubble/ });
  await expect(hubble).toBeFocused();
  await expect(hubble).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  await expect(panel).toHaveCount(1);
  await panel.getByRole("button", { name: /SH0ES/ }).click();
  await expect(hubble).toContainText(/7\s?304\s*km\/s/);
  await expect(panel).toContainText("Riess");
  await hubble.press("Home");
  await expect(field).toHaveValue("10");
  await methods.getByRole("tab").first().press("ArrowRight");
  await expect(panel).toContainText("Feast");
  await expect(panel.locator(".katex-mathml")).toBeAttached();
});

test("orbit desk: circular preset, below-surface warning and unbound arc", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 730 });
  await page.goto("/viz");
  const desk = page.getByRole("region", { name: "Dráha kolem Země" });
  const speed = desk.getByRole("slider", { name: /Rychlost/ });
  await desk.getByRole("button", { name: "Kruhová dráha", exact: true }).click();
  await expect(speed).toHaveValue("1");
  await expect(desk.getByRole("img", { name: /kruhová: e = 0/ })).toBeVisible();
  await speed.press("Home");
  await expect(desk.getByText(/pod povrchem Země/)).toBeVisible();
  await speed.press("End");
  await expect(desk.getByText(/pod povrchem Země/)).toHaveCount(0);
  await expect(desk.getByRole("img", { name: /hyperbola/ }).first()).toBeVisible();
  await desk.getByText("Tabulka vzorků dráhy").first().click();
  await expect(desk.getByRole("table")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("at 320px, resource actions leave their category readable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/resources");
  const card = page.locator("main .nm-raised").filter({ has: page.getByRole("button", { name: /Odebrat zdroj/ }) }).first();
  const remove = card.getByRole("button", { name: /Odebrat zdroj/ });
  await expect(remove).toBeVisible();
  const badge = card.getByText("Kniha", { exact: true });
  await expect(badge).toBeVisible();
  const a = await remove.boundingBox(), b = await badge.boundingBox();
  expect(a!.x >= b!.x + b!.width || a!.y >= b!.y + b!.height).toBe(true);
});

test("mobile settings: labels, contrast, keyboard jumps and restore warnings", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  // Only the isolated test profile sees this synthetic snapshot. Never accept a restore.
  await page.addInitScript(() => localStorage.setItem("astrophysics-dashboard-v3.pre-restore", '{"tasks":[]}'));
  await page.goto("/settings");
  const main = page.locator("main");
  const restoreWarning = async (label: string) => {
    const prompt = page.waitForEvent("dialog").then(async (dialog) => {
      await dialog.dismiss();
      return dialog.message();
    });
    await main.getByRole("button", { name: label, exact: true }).click();
    return prompt;
  };
  expect(await restoreWarning("Obnovit ze zálohy")).toMatch(/nahradí místní data.+Exportovat data/i);
  await expect(main.getByText("Vysoký kontrast", { exact: true })).toHaveCount(1);
  const control = main.getByRole("switch", { name: "Vysoký kontrast" });
  await control.click();
  await expect(page.locator("html")).toHaveAttribute("data-high-contrast", "true");
  await page.reload();
  await expect(control).toBeChecked();
  await main.getByRole("button", { name: "English", exact: true }).click();
  await expect(main.getByRole("switch", { name: "High contrast" })).toBeVisible();

  // Jump from the live English index to the local backup controls by keyboard.
  await page.evaluate(() => document.documentElement.style.setProperty("--sab", "24px"));
  const jump = main.getByRole("navigation", { name: "Settings sections" }).getByRole("link", { name: "Data" });
  await jump.press("Enter");
  await expect(main.getByRole("heading", { name: "Data", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  const download = main.getByRole("button", { name: "Export data" });
  await expect(download).toBeFocused();
  await expect(download).toHaveAccessibleDescription(/JSON/);
  const dock = await page.getByTestId("dock-bar").boundingBox();
  const top = await page.locator(".atlas-topbar").boundingBox();
  const hit = await download.boundingBox();
  expect(hit!.y).toBeGreaterThanOrEqual(top!.y + top!.height);
  expect(hit!.y + hit!.height).toBeLessThanOrEqual(dock!.y);
  await expect(main.getByRole("button", { name: "Reset everything" })).toHaveAccessibleDescription(/sample|default/i);
  expect(await restoreWarning("Restore from backup")).toMatch(/replaces your local data.+Export data/i);
});

test("keyboard tab changes keep both edges of an offscreen learning tab visible", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/learn");
  await page.getByRole("tab", { name: "Kvízy" }).press("End");
  const atlas = page.getByRole("tab", { name: "Vědecký atlas" });
  await expect(atlas).toBeFocused();
  await expect(atlas).toBeInViewport({ ratio: 1 });
  await atlas.press("Home");
  await expect(page.getByRole("tab", { name: "Kvízy" })).toBeInViewport({ ratio: 1 });
});

for (const [path, name] of [["/systems", "Parametry planet"], ["/gw", "Gravitační vlny"]] as const) {
  test(`catalogue ${path}: the object stays identified while moving between columns`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(path);
    const table = page.getByRole("region", { name, exact: true });
    const first = table.getByRole("rowheader").first();
    await expect(first).toBeVisible();
    const before = await first.boundingBox();
    const back = page.getByRole("button", { name: "Předchozí sloupce" });
    await expect(back).toBeDisabled();
    await page.getByRole("button", { name: "Další sloupce" }).click();
    await expect.poll(() => table.evaluate(element => element.scrollLeft)).toBeGreaterThan(30);
    expect((await first.boundingBox())!.x).toBeCloseTo(before!.x, 0);
    await back.click();
    await expect.poll(() => table.evaluate(element => element.scrollLeft)).toBe(0);
  });
}

test("learning: show or collapse the topic index without resetting the chosen deck", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/learn");
  const show = page.getByRole("button", { name: "Všechna témata", exact: true });
  await expect(show).toHaveAttribute("aria-expanded", "false");
  await show.click();
  const deck = page.getByRole("button", { name: /^Žebříček/ });
  await deck.click();
  await page.getByRole("button", { name: "Sbalit témata" }).click();
  await expect(deck).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Ukázat odpověď" })).toBeVisible();
});

test("note controls are visible on touch without hover, pinning and editing still work", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/research");
  const title = "Orbit demonstration";
  await page.getByRole("textbox", { name: "Název poznámky", exact: true }).fill(title);
  await page.getByRole("textbox", { name: "Obsah poznámky", exact: true }).fill("r = 12");
  await page.getByRole("button", { name: "Uložit poznámku" }).click();
  const pin = page.getByRole("button", { name: "Připnout poznámku " + title });
  await expect(pin).toHaveCSS("opacity", "1");
  await pin.click();
  await expect(page.getByRole("button", { name: "Odepnout poznámku " + title })).toBeVisible();
  const edit = page.getByRole("button", { name: "Upravit poznámku " + title });
  await edit.click();
  await expect(page.getByRole("textbox", { name: "Název upravované poznámky" })).toHaveValue(title);
});

test("contrast: the plot stays visible and touchable when storage is unavailable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: "Vysoký kontrast" });
  await expect(toggle).toBeVisible();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === "astrophysics-high-contrast") throw new Error("Storage unavailable");
      original.call(this, key, value);
    };
  });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-high-contrast", "true");
  await page.getByRole("link", { name: "AstroPhysics", exact: true }).click();
  const scan = page.getByRole("slider", { name: "Posun epochy" });
  await expect(scan).toBeVisible();
  await expect(scan).toHaveCSS("opacity", "0"); // Native hit target must never obscure the SVG.
  await expect(page.locator(".epoch-plot svg")).toBeVisible();
  await scan.press("Home");
  await expect(scan).toHaveValue("0");
  const table = page.getByRole("region", { name: /Srovnání hloubek/ });
  await page.getByRole("button", { name: "Další sloupce" }).click();
  expect(await table.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});

test("calculator explanations render nonbreaking units, not escaped source code", async ({ page }) => {
  await page.goto("/lab");
  const descriptions = page.locator(".calc-caption");
  await expect(descriptions.first()).toBeVisible();
  expect(await descriptions.allTextContents()).toHaveLength(9);
  expect((await descriptions.allTextContents()).join(" ")).not.toContain("\\u00A0");
  await expect(descriptions.filter({ hasText: /11,2\skm\/s/ })).toHaveCount(1);
});
