import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test("event deep links survive sorting, keyboard steps and reload without filling browser history", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/systems");
  await expect(page.getByRole("heading", { name: "Systémy" })).toBeVisible();
  await page.goto("/gw?ref=archive&event=GW231123_135430");
  const picker = page.getByRole("combobox", { name: "Vybraná událost" });
  await expect(picker).toHaveValue("GW231123_135430");
  await page.reload();
  await expect(page.getByRole("heading", { name: "GW231123_135430" })).toBeVisible();
  await picker.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(picker).toHaveValue("GW151226");
  await expect(page).toHaveURL(url => url.searchParams.get("event") === "GW151226");
  await picker.selectOption("GW231123_135430");
  await page.getByRole("button", { name: /Řadit podle: primární hmotnost/ }).press("Enter");
  await expect(picker).toHaveValue("GW231123_135430");
  await expect(page.getByRole("button", { name: "Další událost" })).toBeDisabled();
  await page.getByRole("button", { name: "Předchozí událost" }).press("Enter");
  await expect(page).toHaveURL(url => url.searchParams.get("event") === "GW190521" && url.searchParams.get("ref") === "archive");
  await expect(page.getByRole("button", { name: "GW190521" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "GW170817" }).press("Enter");
  await expect(page).toHaveURL(url => url.searchParams.get("event") === "GW170817");
  await expect(page.locator("#gw-detail")).toBeFocused();
  await expect(page.locator(".obs-intervals")).toContainText("1,185 – 1,187");
  await page.goBack();
  await expect(page).toHaveURL(/\/systems$/);
  await page.goForward();
  await expect(picker).toHaveValue("GW170817");
});

test("an unknown event explains the fallback and selecting a row repairs the link", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/gw?event=unknown");
  const notice = page.getByRole("status").filter({ hasText: /event in this link.*GW150914/ });
  await expect(notice).toBeVisible();
  await expect(page.getByRole("button", { name: "GW150914" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "GW231123_135430" }).press("Enter");
  await expect(page).toHaveURL(url => url.searchParams.get("event") === "GW231123_135430");
  await expect(notice).toHaveCount(0);
  const reader = page.locator("#gw-detail");
  await expect(reader).toBeFocused();
  const headerBottom = await page.locator("header.atlas-topbar").evaluate(node => node.getBoundingClientRect().bottom);
  await expect.poll(() => reader.evaluate(node => node.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom);
});

test("/gw renders the GWTC subset with a sortable table and derived chirp mass", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Gravitační vlny" })).toBeVisible();
  const rows = page.locator("table.obs-table tbody tr");
  await expect(rows).toHaveCount(17);
  await expect(page.getByRole("heading", { name: /GW150914/ })).toBeVisible();

  await expect(page.locator('table.obs-table thead th[aria-sort="ascending"]')).toHaveCount(1);
  const firstMass = await rows.first().locator("td").first().textContent();
  const massHeader = page.getByRole("columnheader").filter({ has: page.getByRole("button", { name: /Řadit podle: primární hmotnost ve slunečních hmotnostech/ }) });
  await expect(massHeader.getByRole("button")).toHaveAccessibleName(/m1 \[M⊙\]/);
  await expect(page.getByRole("button", { name: /SNR.*poměr signálu k šumu/ })).toBeVisible();
  await massHeader.getByRole("button").click();
  await expect(massHeader).toHaveAttribute("aria-sort", "ascending");
  await expect(page.locator("table.obs-table thead th[aria-sort]")).toHaveCount(1);
  const sortedMass = await rows.first().locator("td").first().textContent();
  expect(sortedMass).not.toBe(firstMass);
  await massHeader.getByRole("button").click();
  await expect(massHeader).toHaveAttribute("aria-sort", "descending");
  await expect(rows.first().locator("td").first()).not.toHaveText(sortedMass!);

  await page.getByRole("button", { name: /GW170817/ }).click();
  await expect(page.getByRole("heading", { name: /GW170817/ })).toBeVisible();
  await expect(page.getByText(/only event here with an electromagnetic counterpart/)).toBeVisible();
});

test("GW uncertainty intervals follow the selected event", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  const detail = page.getByRole("region", { name: /Detail události/ });
  const picker = detail.getByRole("combobox", { name: "Vybraná událost" });
  await expect(picker.locator("option")).toHaveCount(17);
  await expect(detail.getByRole("link", { name: "GWOSC GWTC-2.1 catalog table" }))
    .toHaveAttribute("href", "https://gwosc.org/eventapi/html/GWTC-2.1-confident/");
  await expect(detail).toContainText("90 %");
  await expect(detail).toContainText("GWOSC GWTC-2.1 catalog table");
  await expect(detail.locator(".obs-intervals .katex-mathml")).toHaveCount(4);
  await page.getByRole("button", { name: "GW170817" }).click();
  await expect(detail).toContainText("arXiv:1811.12907");
  await expect(detail.locator(".obs-intervals")).toContainText("1,186");
  await expect(picker).toHaveValue("GW170817");
  await expect(detail).toBeFocused();
  await expect(detail.locator(".obs-kpi-value").first()).toContainText("1,186");
  await expect(detail.locator(".obs-intervals")).toContainText("1,185 – 1,187");
  await expect(detail.locator(".obs-intervals")).toContainText("25 – 47 Mpc");
  await expect(detail.getByRole("link", { name: "arXiv:1811.12907" })).toHaveAttribute("href", "https://arxiv.org/abs/1811.12907");
  await detail.getByRole("link", { name: "Zobrazit řádek" }).press("Enter");
  await expect(page.getByRole("button", { name: "GW170817" })).toBeFocused();
  await picker.selectOption("GW190521");
  await expect(detail).toContainText("0,99989");
  await expect(page.getByRole("button", { name: "GW190521" })).toHaveAttribute("aria-pressed", "true");
  await picker.selectOption("GW231123_135430");
  await page.evaluate(() => document.fonts.ready);
  const space = await picker.evaluate((select: HTMLSelectElement) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const css = getComputedStyle(select);
    ctx.font = [css.fontWeight, css.fontSize, css.fontFamily].join(" ");
    return select.clientWidth - parseFloat(css.paddingLeft) - ctx.measureText(select.value).width;
  });
  expect(space, "leave space for the native select arrow").toBeGreaterThanOrEqual(24);
  const date = page.getByRole("button", { name: "GW190521" });
  expect(await date.evaluate(n => {
    const text = document.createRange();
    text.selectNodeContents(n);
    return text.getClientRects().length;
  }), "keep the date together in the sticky column").toBe(1);
});

test("GW170817 remnant is unpublished and FAR unit yr⁻¹", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /GW170817/ }).click();
  await expect(page.getByText(/převyšuje součet/)).toHaveCount(0);
  await expect(page.getByRole("img", { name: "za rok" })).toBeVisible();
});

test("GW190814 class is marked uncertain", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("row", { name: /GW190814/ })).toContainText("(nejistá)");
  await page.getByRole("button", { name: /GW190814/ }).click();
  await expect(page.getByText(/Klasifikace této události je nejistá/)).toBeVisible();
});

test("GW chirp-mass details opens and reveals the derived explanation", async ({ page }) => {
  await page.goto("/gw", { waitUntil: "domcontentloaded" });
  const details = page.locator("details.obs-method");
  const summary = details.locator("summary");
  await expect(summary).toHaveText("Co prozradí zrychlování signálu o hmotnosti dvojice?");
  await expect(details).not.toHaveAttribute("open", "");

  await summary.click();
  await expect(details).toHaveAttribute("open", "");
  await expect(details.getByText(/Dosazením katalogových mediánů nemusí vyjít medián rozdělení odvozené veličiny/)).toBeVisible();
  await expect(details.getByText(/procentní rozdíl není významnost neshody/)).toBeVisible();
  await expect(details.getByRole("link", { name: "LIGO a Virgo: fyzika signálu GW150914" })).toBeVisible();
});
