import { test, expect, type Page } from "./fixtures";

async function gotoMain(page: Page, path = "/") {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
}

async function headingLevels(page: Page): Promise<number[]> {
  return page.locator("#main-content").evaluate((root) =>
    [...root.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])),
  );
}

function assertOutline(levels: number[]) {
  let prev = 0;
  for (const lvl of levels) {
    expect(lvl - prev, `skok nadpisu ${prev} -> ${lvl} v ${levels.join(",")}`).toBeLessThanOrEqual(1);
    prev = lvl;
  }
}

test("AX1 projects +/- buttons have distinct names", async ({ page }) => {
  await gotoMain(page, "/projects");
  const up = page.getByRole("button", { name: /Zvýšit pokrok projektu/ }).first();
  await expect(up).toBeVisible();
  await expect(page.getByRole("button", { name: /Snížit pokrok projektu/ }).first()).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Hledat projekt" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Seřadit projekty" })).toBeVisible();
  const group = page.getByRole("group", { name: "Filtrovat projekty podle stavu" });
  await expect(group.getByRole("button", { name: "Vše" })).toHaveAttribute("aria-pressed", "true");
  await group.getByRole("button", { name: "Aktivní" }).click();
  await expect(group.getByRole("button", { name: "Aktivní" })).toHaveAttribute("aria-pressed", "true");
});

test("AX17 heading order has no skipped level (projects, tasks)", async ({ page }) => {
  await gotoMain(page, "/projects");
  assertOutline(await headingLevels(page));
  await gotoMain(page, "/tasks");
  assertOutline(await headingLevels(page));
  await expect(page.getByRole("heading", { name: "Průběh dneška", level: 2 })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Průběh dneška" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Nový úkol" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Hledat úkoly" })).toBeVisible();
});

test("AX23/AX5 tasks groups, arrows and toggles named", async ({ page }) => {
  await gotoMain(page, "/tasks");
  const prio = page.getByRole("group", { name: "Priorita nového úkolu" });
  await expect(prio.getByRole("button", { name: /Střední/ })).toHaveAttribute("aria-pressed", "true");
  const view = page.getByRole("group", { name: "Zobrazení úkolů" });
  await expect(view.getByRole("button", { name: "Seznam" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("combobox", { name: "Vazba nového úkolu na týden" })).toBeAttached();
  await expect(page.getByRole("button", { name: /Splnit úkol/ }).first()).toBeAttached();
  await expect(page.getByRole("button", { name: /Posunout úkol .* vpřed/ }).first()).toBeAttached();
  await expect(page.getByRole("button", { name: /\? Zobrazit klávesové zkratky/ })).toBeVisible();
});

test("AX24/25 progressbars individually named", async ({ page }) => {
  await gotoMain(page, "/projects");
  await expect(page.getByRole("progressbar", { name: /Pokrok projektu/ }).first()).toBeAttached();
  await gotoMain(page, "/studies");
  await expect(page.getByRole("progressbar", { name: "celkový pokrok bloku" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Splnit úkol/ }).first()).toBeAttached();
  assertOutline(await headingLevels(page));
});

test("AX21 viz tablist: roving tabindex, arrows, tabpanels", async ({ page }) => {
  await gotoMain(page, "/viz");
  const list = page.locator('[aria-label="Vizualizace"]');
  const tabs = list.getByRole("tab");
  await expect(tabs).toHaveCount(6);
  const first = page.locator("#viz-tab-orbits");
  await expect(first).toHaveAttribute("aria-controls", "viz-panel-orbits");
  await expect(first).toHaveAttribute("tabIndex", "0");
  await expect(page.locator("#viz-panel-hr")).toBeHidden();
  await expect(page.locator("#viz-panel-orbits")).toHaveAttribute("aria-labelledby", "viz-tab-orbits");
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#viz-tab-hr")).toBeFocused();
  await expect(page.locator("#viz-tab-hr")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(page.locator("#viz-tab-studio")).toBeFocused();
  await expect(page.locator('[aria-label="Presety"]')).toBeVisible();
  await expect(page.locator("#studio-panel-black-hole")).toBeVisible();
});

test("AX40/AX41 orbit canvas named, MathFormula role img", async ({ page }) => {
  await gotoMain(page, "/viz");
  const canvas = page.locator('canvas[role="img"]');
  await expect(canvas).toHaveAttribute("aria-label", /Orbitální simulátor.*excentricita/);
  expect((await canvas.textContent())?.trim().length).toBeGreaterThan(0);
  await expect(page.locator('span[role="img"][aria-label="Moment hybnosti L"]')).toBeAttached();
});

test("AX21 lab + research tablists wired", async ({ page }) => {
  await gotoMain(page, "/lab");
  await expect(page.locator("#lab-tab-kalkulacky")).toHaveAttribute("aria-controls", "lab-panel-kalkulacky");
  await expect(page.locator("#lab-panel-kalkulacky")).toBeVisible();
  await expect(page.locator("#lab-panel-konstanty")).toBeHidden();
  await gotoMain(page, "/research");
  await expect(page.locator("#research-panel-poznamky")).toBeVisible();
  await page.getByRole("tab", { name: "Katalog publikací" }).click();
  await expect(page.locator("#research-panel-katalog")).toBeVisible();
  await expect(page.locator("#research-panel-katalog")).toHaveAttribute("aria-labelledby", "research-tab-katalog");
  await page.getByRole("tab", { name: "Poznámky" }).click();
  await expect(page.getByRole("textbox", { name: "Název poznámky" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Hledat v poznámkách" })).toBeVisible();
});

test("AX42 NeuTooltip describedby on the button itself", async ({ page }) => {
  await gotoMain(page, "/");
  const search = page.getByRole("button", { name: "Hledat", exact: true });
  await expect(search).toHaveText("Hledat");
  await expect(search).not.toHaveAttribute("aria-describedby", /.+/);
  const shortcut = page.locator("header kbd").filter({ hasText: "Ctrl K" });
  await expect(shortcut).toBeVisible();
  await expect(shortcut).toHaveAttribute("aria-hidden", "true");
  await search.focus();
  await expect(search).toHaveAttribute("aria-describedby", /.+/);
  const describedBy = await search.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  await expect(page.locator(`#${describedBy}`)).toHaveText("Hledat (Ctrl+K)");
  const theme = page.getByRole("button", { name: /Přepnout na/ });
  await theme.focus();
  await expect(search).not.toHaveAttribute("aria-describedby", /.+/);
  const themeDesc = await theme.getAttribute("aria-describedby");
  expect(themeDesc).toBeTruthy();
  await expect(page.locator(`#${themeDesc}`)).toBeVisible();
});

test("AX20 topbar overflow is a disclosure, not a menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoMain(page, "/");
  const trigger = page.getByRole("button", { name: "Další akce" });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(trigger).toHaveAttribute("aria-controls", "topbar-overflow-menu");
  await expect(page.locator('[role="menu"], [role="menuitem"]')).toHaveCount(0);
  await expect(page.locator("#topbar-overflow-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#topbar-overflow-menu")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("AX45 starfield hidden under reduced motion (guard)", async ({ isolatedBrowser: browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await gotoMain(page, "/");
  const canvas = page.locator(".nm-star-canvas");
  if ((await canvas.count()) > 0) {
    await expect(canvas.first()).toBeHidden();
  }
  await context.close();
});
