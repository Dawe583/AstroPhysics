import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test("a shared GW event survives sorting, keyboard selection and reload without adding history", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const picker = page.getByRole("combobox", { name: "Vybraná událost" });
  const eventId = () => new URL(page.url()).searchParams.get("event");
  await page.goto("/gw?ref=before");
  await expect(picker).toHaveValue("GW150914");
  await page.goto("/gw?ref=lesson%2B1&event=GW231123_135430&ref=archive");
  await expect(picker).toHaveValue("GW231123_135430");
  await expect(page.getByRole("link", { name: "Zobrazit řádek" })).toHaveAttribute("href", "#event-row-GW231123_135430");
  await page.getByRole("button", { name: /Řadit podle: primární hmotnost/ }).click();
  await expect(picker).toHaveValue("GW231123_135430");
  await expect(page.getByRole("button", { name: "Další událost" })).toBeDisabled();
  await page.getByRole("button", { name: "Předchozí událost" }).click();
  await expect.poll(eventId).toBe("GW190521");
  await picker.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(picker).toBeFocused();
  await expect(picker).toHaveValue("GW230529_181500");
  await expect.poll(eventId).toBe("GW230529_181500");
  expect(new URL(page.url()).searchParams.getAll("ref")).toEqual(["lesson+1", "archive"]);
  await page.reload();
  await expect(picker).toHaveValue("GW230529_181500");
  await expect(page.getByRole("button", { name: "GW230529_181500" })).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(page).toHaveURL(/\/gw\?ref=before$/);
  await expect(picker).toHaveValue("GW150914");
});

test("unknown GW links explain the fallback until a row replaces the invalid ID", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/gw?event=GW231123%2B135430");
  const picker = page.getByRole("combobox", { name: "Selected event" });
  await expect(picker).toHaveValue("GW150914");
  const notice = page.getByRole("status").filter({ hasText: /not in this catalogue/i });
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("GW150914");
  await page.getByRole("button", { name: "GW170817" }).click();
  await expect(page).toHaveURL(/\/gw\?event=GW170817$/);
  await expect(notice).toHaveCount(0);
  const detail = page.locator("#gw-detail");
  await expect(detail).toBeFocused();
  const headerBottom = await page.getByRole("banner").evaluate(node => node.getBoundingClientRect().bottom);
  await expect.poll(() => detail.evaluate(node => node.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom);
  await page.reload();
  await expect(picker).toHaveValue("GW170817");
});

for (const language of ["cs", "en"]) {
  test(`GWOSC event record follows the selected release row (${language})`, async ({ page }) => {
    const en = language === "en";
    await page.setViewportSize({ width: 320, height: 740 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    const requested: string[] = [];
    await page.route("https://gwosc.org/**", route => {
      requested.push(route.request().url());
      return route.abort();
    });
    const detail = page.locator("#gw-detail");
    const picker = detail.getByRole("combobox");
    const record = (id: string, version: number) => detail.getByRole("link", {
      name: en ? `GWOSC record: ${id} (version ${version})` : `Záznam GWOSC: ${id} (verze ${version})`,
      exact: true,
    });
    const base = "https://gwosc.org/eventapi/html/GWTC-2.1-confident/";
    await page.goto("/gw?event=GW190521");
    const selected = record("GW190521", 4);
    await expect(selected).toHaveAttribute("href", base + "GW190521/v4/");
    await page.reload();
    await expect(selected).toHaveAttribute("href", base + "GW190521/v4/");
    await detail.getByRole("link", { name: en ? "View row" : "Zobrazit řádek" }).focus();
    await page.keyboard.press("Tab");
    await expect(selected).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(detail.getByRole("link", { name: "GWOSC GWTC-2.1 catalog table" })).toBeFocused();
    await page.getByRole("button", { name: en ? /Sort by: primary mass/ : /Řadit podle: primární hmotnost/ }).click();
    await expect(selected).toBeVisible();
    await picker.press("Home");
    await expect(picker).toHaveValue("GW170817");
    await expect(detail.getByRole("link", { name: /GWOSC/ })).toHaveCount(0);
    await picker.press("ArrowDown");
    await expect(record("GW190425", 3)).toHaveAttribute("href", base + "GW190425/v3/");
    await expect(picker).toBeFocused();
    await page.goto("/gw?event=unknown");
    await expect(record("GW150914", 4)).toHaveAttribute("href", base + "GW150914/v4/");
    expect(requested).toEqual([]);
  });
}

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
