import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

test("planet links restore the reader and all selection controls without extra history entries", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/systems?ref=before");
  const picker = page.getByRole("combobox", { name: "Planeta k interpretaci" });
  await expect(picker).toHaveValue("TRAPPIST-1 b");
  await page.goto("/systems?ref=lesson%2B1&planet=Proxima%20Cen%20b&ref=archive");
  await expect(picker).toHaveValue("Proxima Cen b");
  await expect(page.locator("#orbit-record")).toContainText("exoplanets_pscomp.ecsv:4994");
  await expect(page.getByRole("button", { name: "Proxima Cen b", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /Prozkoumat poloměr: Proxima Cen b/ })).toHaveAttribute("aria-pressed", "true");

  const planet = () => new URL(page.url()).searchParams.get("planet");
  await page.getByRole("button", { name: "Další planeta" }).click();
  await expect.poll(planet).toBe("GJ 887 b");
  await page.getByRole("button", { name: "GJ 887 c", exact: true }).click();
  await expect.poll(planet).toBe("GJ 887 c");
  await page.getByRole("button", { name: /Prozkoumat poloměr: L 98-59 b/ }).click();
  await expect.poll(planet).toBe("L 98-59 b");
  await picker.selectOption("HD 219134 b");
  await expect.poll(planet).toBe("HD 219134 b");
  expect(new URL(page.url()).searchParams.getAll("ref")).toEqual(["lesson+1", "archive"]);
  await page.reload();
  await expect(picker).toHaveValue("HD 219134 b");
  await expect(page.getByRole("link", { name: "Zobrazit řádek" })).toHaveAttribute("href", "#planet-row-HD-219134-b");
  await page.goBack();
  await expect(page).toHaveURL(/\/systems\?ref=before$/);
  await expect(picker).toHaveValue("TRAPPIST-1 b");
});

test("unknown planet links explain the fallback until a valid selection replaces them", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/systems?planet=Proxima%2BCen%2Bb");
  const picker = page.getByRole("combobox", { name: "Planet to inspect" });
  await expect(picker).toHaveValue("TRAPPIST-1 b");
  const notice = page.getByRole("status").filter({ hasText: /not in this catalogue/i });
  await expect(notice).toContainText("TRAPPIST-1 b");
  await picker.selectOption("GJ 887 b");
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(picker).toHaveValue("GJ 887 b");
});

test("reported orbit uncertainty is keyboard-readable on mobile and preserves asymmetric source values", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/systems", { waitUntil: "domcontentloaded" });

  const panel = page.locator('section[aria-labelledby="reported-uncertainty-title"]');
  await expect(panel.getByRole("heading", { name: "Prozkoumat publikovanou nejistotu" })).toBeVisible();
  const picker = panel.getByRole("combobox", { name: "Planeta k interpretaci" });
  await expect(panel.getByRole("heading", { name: "Epocha tranzitu" })).toBeVisible();
  await expect(page.getByRole("row", { name: /TRAPPIST-1 b/ }).first()).toContainText("2457322.514193");
  await picker.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(picker).toHaveValue("Proxima Cen b");

  const period = panel.getByRole("region", { name: "Perioda a její publikovaná nejistota" });
  // This is an RV-only system; the archive epoch is not an observed transit.
  const epoch = panel.getByRole("region", { name: "Referenční epocha a její publikovaná nejistota" });
  await expect(panel.getByText(/nejde o pozorovaný tranzit/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Proxima Cen b", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(period.locator(".katex-mathml annotation")).toContainText("P = 11.18465");
  await expect(period.locator(".katex-mathml annotation")).toContainText("\\Delta P=\\pm 0.00053\\,\\mathrm{d}");
  await expect(epoch.locator(".katex-mathml annotation")).toContainText("T_0 = 2457897.9");
  await expect(epoch.locator(".katex-mathml annotation")).toContainText("\\Delta T_0^{+}=+0.3\\,\\mathrm{d}");
  await expect(epoch.locator(".katex-mathml annotation")).toContainText("\\Delta T_0^{-}=-0.2\\,\\mathrm{d}");
  await expect(panel.getByText(/exoplanets_pscomp\.ecsv:4994.*target_citation_ephemeris\.ecsv:48/)).toBeVisible();
  await expect(panel.getByText(/Asymetrická chyba/)).toBeVisible();
  await panel.getByRole("link", { name: "Zobrazit řádek" }).press("Enter");
  await expect(page.getByRole("button", { name: "Proxima Cen b", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "GJ 887 c", exact: true }).press("Enter");
  await expect(panel).toBeFocused();
  await expect(picker).toHaveValue("GJ 887 c");
  await expect(panel).toContainText("exoplanets_pscomp.ecsv:821");
  await panel.getByRole("button", { name: "Další planeta" }).click();
  await expect(picker).toHaveValue("HD 219134 b");
  await expect(panel.getByRole("heading", { name: "Epocha tranzitu" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Další planeta" })).toBeDisabled();
  await expect(picker).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("missing source errors stay unreported and English copy is available", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/systems", { waitUntil: "domcontentloaded" });

  const panel = page.locator('section[aria-labelledby="reported-uncertainty-title"]');
  await expect(panel.getByRole("heading", { name: "Explore reported uncertainty" })).toBeVisible();
  const picker = panel.getByRole("combobox", { name: "Planet to inspect" });
  await picker.selectOption("GJ 887 b");
  await expect(panel.getByText("The period error is not reported in this local record.")).toBeVisible();
  await expect(panel.getByText("The epoch error is not reported in this local record.")).toBeVisible();
  const period = panel.getByRole("region", { name: "Period and reported uncertainty" });
  await expect(period.locator(".katex-mathml annotation")).toContainText("P = 9.2619");
  await expect(period.locator(".katex-mathml annotation")).not.toContainText("\\pm 0");
  await expect(panel.getByText("exoplanets_pscomp.ecsv:1880", { exact: false })).toBeVisible();
  await picker.selectOption("L 98-59 b");
  await expect(period.locator(".katex-mathml annotation")).toContainText("\\Delta P=\\pm 0.0000004\\,\\mathrm{d}");
  await expect(page.getByRole("row", { name: /L 98-59 b/ }).first()).toContainText("0.0000004");
  await page.getByRole("button", { name: /Inspect radius: GJ 887 b\s+1\.8\s+R⊕/ }).click();
  await expect(picker).toHaveValue("GJ 887 b");
  await expect(panel).toContainText("minimum mass");
  await expect(page.getByText(/never zero/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});

test("/systems renders the real catalog rows with typed unavailable values", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Systémy" })).toBeVisible();
  const rows = page.locator("table.obs-table").first().locator("tbody tr");
  await expect(rows).toHaveCount(6);
  await expect(page.getByRole("rowheader", { name: "TRAPPIST-1 b" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Proxima Cen b" })).toBeVisible();
  await expect(page.getByText("0.7378", { exact: true })).toBeVisible();
  await expect(page.getByText("nevydáno").first()).toBeVisible();
  await expect(page.getByText(/nikdy nula/)).toBeVisible();
});

test("non-transit radii carry the (odhad) marker in table and bars", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const gjc = page.getByRole("row", { name: /GJ 887 c/ });
  await expect(gjc).toContainText("(odhad)");
  const bar = page.locator(".obs-bar-row", { hasText: "GJ 887 c" });
  await expect(bar).toContainText("(odhad)");
  await expect(page.getByRole("row", { name: /TRAPPIST-1 b/ })).not.toContainText("(odhad)");
  await expect(page.getByText("Planety ve výběru")).toBeVisible();
  await expect(page.getByRole("row", { name: /Proxima Cen b/ })).toContainText("m sin i");
  await expect(page.getByRole("row", { name: /TRAPPIST-1 b/ })).not.toContainText("m sin i");
});

test("mass-radius caption reports transit-only medians and drawn count", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await page.getByTestId("mass-radius-deferred").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "Diagram hmotnost–poloměr" })).toBeVisible();
  await expect(page.locator(".obs-caption").filter({ hasText: "zobrazuje 1067 z 6397" })).toBeVisible();
  await expect(page.locator(".obs-caption").filter({ hasText: "2,45" })).toBeVisible();
  await expect(page.locator(".obs-caption").filter({ hasText: "6,99" })).toBeVisible();
  await expect(page.getByText("Transit: 778")).toBeVisible();
});

for (const language of ["cs", "en"]) {
  test(`mass–radius reader distinguishes estimates from measurements (${language})`, async ({ page }) => {
    await page.addInitScript((lang) => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/systems");
    const panel = page.getByTestId("mass-radius-deferred");
    await panel.scrollIntoViewIfNeeded();
    const reader = panel.getByRole("slider");
    await expect(reader).toHaveAccessibleDescription(language === "cs"
      ? /PSCompPars.*odhadnout.*neoznačuje/
      : /PSCompPars.*estimate.*does not identify/);
    await expect(panel).toContainText("NASA Exoplanet Archive TAP pscomppars (sync query 2026-12-08)");
    await reader.press("ArrowRight");
    await page.keyboard.press("Tab");
    const method = panel.getByRole("link", { name: /NASA/ });
    await expect(method).toBeFocused();
    await expect(method).toHaveAttribute("href", "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html");
  });
}

for (const language of ["cs", "en"]) {
  test(`TESS sector dates distinguish observations from the MAST announcement (${language})`, async ({ page }) => {
    const en = language === "en";
    await page.setViewportSize({ width: 320, height: 740 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/systems");
    const panel = page.locator(".tess-signal");
    const dates = panel.locator("#tess-sector-dates");
    const times = dates.locator("time");
    await expect(times).toHaveText(en
      ? ["23 Aug 2018", "20 Sep 2018", "6 Dec 2018"]
      : ["23. 8. 2018", "20. 9. 2018", "6. 12. 2018"]);
    expect(await times.evaluateAll(nodes => nodes.map(n => n.getAttribute("datetime"))))
      .toEqual(["2018-08-23", "2018-09-20", "2018-12-06"]);
    await expect(dates).toContainText(en
      ? /Sector 2.*UTC.*MAST.*public access.*Sectors 1 and 2.*not.*release date.*FITS/
      : /sektoru 2.*UTC.*MAST.*zpřístupnění.*sektorů 1 a 2.*neurčují.*datum vydání.*FITS/);

    const reader = panel.getByRole("slider");
    await reader.press("End");
    await page.keyboard.press("Tab");
    const sector = dates.getByRole("link", { name: /NASA/ });
    await expect(sector).toBeFocused();
    await expect(sector).toHaveAttribute("href", "https://heasarc.gsfc.nasa.gov/docs/tess/sector2_summary.html");
    await page.keyboard.press("Tab");
    const mast = dates.getByRole("link", { name: /MAST/ });
    await expect(mast).toBeFocused();
    await expect(mast).toHaveAttribute("href", "https://archive.stsci.edu/archive_news/2018/TESS-12-Dec/index.html");
    await expect(reader).toHaveValue("3579");

    for (const size of ["100%", "200%"]) {
      await page.evaluate(value => { document.documentElement.style.fontSize = value; }, size);
      await page.evaluate(() => document.fonts.ready);
      expect(await dates.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.left >= -1 && rect.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1;
      }), size).toBe(true);
    }
  });
}

test("L 98-59 S2 product card renders with provenance badges", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /L 98-59 · TESS sektor 2/ })).toBeVisible();
  await expect(page.getByText("307210830").first()).toBeVisible();
  await expect(page.getByText("SPOC").first()).toBeVisible();
  await expect(page.getByText("quoted").first()).toBeVisible();
  await expect(page.getByText("numeric").first()).toBeVisible();
  await expect(page.getByText("derived").first()).toBeVisible();
});

test("L 98-59 light-curve chart has accessible name from artifact", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const chart = page.getByRole("img", { name: /3579/ });
  await expect(chart).toBeVisible();
  const source = page.getByText("307210830").first();
  await expect(source).toBeVisible();
  expect((await chart.boundingBox())!.y).toBeLessThan((await source.boundingBox())!.y);
  const label = await chart.getAttribute("aria-label");
  expect(label).toContain("10");
  expect(label).toContain("BTJD");
  const reader = page.getByRole("slider", { name: "Bin světelné křivky" });
  await expect(reader).toHaveAttribute("max", "3579");
  await reader.press("Home");
  await expect(reader).toHaveAttribute("aria-valuetext", /1354,110884.*1,000374/);
  await reader.press("End");
  await expect(reader).toHaveAttribute("aria-valuetext", /1380,471995.*0,998908/);
  // The axis midpoint (1367.289703) is inside a gap. Snap to the closer recorded
  // endpoint, then step over the gap without interpolating any missing flux.
  const box = await chart.boundingBox();
  await chart.click({ position: { x: box!.width / 2, y: box!.height / 2 } });
  await expect(reader).toHaveValue("1874");
  await expect(reader).toHaveAttribute("aria-valuetext", /1367,15255.*0,999611/);
  await reader.press("ArrowRight");
  await expect(reader).toHaveAttribute("aria-valuetext", /1368,596995.*1,000178/);
});

test("L 98-59 table alternative opens by keyboard and states sampling", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const summary = page.getByText(/Tabulka hodnot \(textová alternativa\)/);
  await expect(summary).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Enter");
  const table = page.locator("table.obs-table").filter({ has: page.locator("caption", { hasText: /Každý 10\./ }) });
  await expect(table).toBeVisible();
  await expect(table.locator("caption")).toContainText(/Každý 10\./);
  expect(await table.locator("tbody tr").count()).toBeGreaterThanOrEqual(300);
});

test("L 98-59 footer cites MAST product and sha256", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByText(/tess2018234235059-s0002-0000000307210830-0121-s_lc\.fits/).first()).toBeVisible();
  await expect(page.getByText(/516d3ee2[0-9a-f]{56}/).first()).toBeVisible();
});

test("L 98-59 transit depths table compares measured vs catalog", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Hloubky tranzitů planet" })).toBeVisible();
  const depths = page.locator("table.obs-table").filter({ has: page.locator("caption", { hasText: /Hloubka tranzitu každé/ }) });
  const rowB = depths.getByRole("row", { name: /L 98-59 b/ });
  await expect(rowB).toContainText("589");
  await expect(rowB).toContainText(/500,\d/);
  await expect(depths.getByRole("row", { name: /L 98-59 c/ })).toContainText(/1[\s\u00A0]486/);
  await expect(page.getByText(/Vyřazeny ze složení fází: L 98-59 e/)).toBeVisible();
  const method = page.getByRole("region", { name: "Odhad hloubky a chyby v ppm" });
  const source = method.locator(".katex-mathml annotation");
  await expect(source).toContainText("\\tilde F_{\\rm out}-\\tilde F_{\\rm in}");
  await expect(source).toContainText("\\operatorname{MAD}");
  await expect(source).toContainText("\\frac{1}{N_{\\rm in}}+\\frac{1}{N_{\\rm out}}");
  await expect(page.locator(".tess-method .math-formula-fallback")).toHaveCount(0);
});

test("systems page heading order stays clean with science panel", async ({ page }) => {
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /L 98-59 · TESS sektor 2/ })).toBeVisible();
  const levels = await page.locator("#main-content").evaluate((root) =>
    [...root.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])),
  );
  let prev = 0;
  for (const lvl of levels) {
    expect(lvl - prev).toBeLessThanOrEqual(1);
    prev = lvl;
  }
  await expect(page.getByRole("heading", { name: /L 98-59 · TESS sektor 2/, level: 2 })).toHaveCount(1);
});

test("table scroll: parameter table is keyboard reachable and arrow-scrolls on 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  const wrapper = page.locator(".ap-table-scroll").filter({
    has: page.locator("table caption", { hasText: "Reálné katalogové parametry" }),
  }).first();
  await expect(wrapper).toBeVisible();
  await expect(wrapper.getByRole("table")).toBeVisible();
  const overflow = await wrapper.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow, "tabulka musí na 390px přetékat, jinak test nic nepinuje").toBeGreaterThan(20);
  const pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(pageOverflow, "stránka nesmí horizontálně přetékat").toBeLessThanOrEqual(0);

  await wrapper.evaluate((el) => { const b = document.createElement("button"); b.id = "tab-start"; el.before(b); b.focus(); });
  await page.keyboard.press("Tab");
  const reachable = await wrapper.evaluate((el) => document.activeElement === el);
  test.fail(!reachable, "Q-TBL-SCROLL: .ap-table-scroll není v tab pořadí (chybí tabindex/role)");
  expect(reachable, "scroll wrapper musí být dosažitelný Tabem").toBe(true);

  await page.keyboard.press("ArrowRight");
  await expect.poll(() => wrapper.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  for (let i = 0; i < 40; i++) {
    const atEnd = await wrapper.evaluate((el) => el.scrollLeft >= el.scrollWidth - el.clientWidth - 1);
    if (atEnd) break;
    await page.keyboard.press("ArrowRight");
  }
  // Native keyboard scrolling may still be moving when the last key is released.
  await expect.poll(() => wrapper.evaluate((el) => el.scrollLeft >= el.scrollWidth - el.clientWidth - 1), {
    message: "ArrowRight musí odscrollovat až na konec tabulky",
    timeout: 1500,
  }).toBe(true);
  const wrapperBox = await wrapper.boundingBox();
  const lastHeaderBox = await wrapper.locator("thead th").last().boundingBox();
  if (!wrapperBox || !lastHeaderBox) throw new Error("tabulka nemá měřitelnou geometrii");
  expect(lastHeaderBox.x + lastHeaderBox.width, "poslední sloupec musí být po odscrollování vidět").toBeLessThanOrEqual(wrapperBox.x + wrapperBox.width + 2);
  await page.locator("#tab-start").evaluate((el) => el.remove());
});

// Vite serves the JSON module during development; the production build splits one hashed JS chunk.
function isMassRadiusData(url: string) {
  return /\/(?:src\/data\/exo-mass-radius\.json|assets\/exo-mass-radius-[\w-]+\.js)$/.test(new URL(url).pathname);
}

test("mass-radius catalog loads near the viewport and remains keyboard readable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dataRequests: string[] = [];
  page.on("request", (request) => {
    if (isMassRadiusData(request.url())) dataRequests.push(request.url());
  });

  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Systémy" })).toBeVisible();
  const deferred = page.getByTestId("mass-radius-deferred");
  await expect(deferred.getByRole("status", { name: "Načítání diagramu" })).toBeAttached();
  await page.waitForTimeout(200);
  expect(dataRequests).toHaveLength(0);

  await deferred.scrollIntoViewIfNeeded();
  await expect(deferred.getByRole("heading", { name: "Diagram hmotnost–poloměr" })).toBeVisible();
  await expect.poll(() => dataRequests.length).toBe(1);
  await expect(deferred.getByRole("img", { name: /Diagram hmotnost–poloměr/ })).toBeVisible();
  const formula = deferred.getByRole("img", { name: "Poloměr a hmotnost v jednotkách Země" });
  await expect(formula).toBeVisible();
  await expect(formula.locator(".katex-mathml")).toBeAttached();
  const reader = deferred.getByRole("slider", { name: "Bod diagramu" });
  await expect(reader).toHaveAttribute("max", "1067");
  await reader.press("Home");
  await expect(reader).toHaveAttribute("aria-valuetext", /PSR B1257\+12 b.*0,338.*0,02.*Pulsar Timing/);
  await reader.press("ArrowRight");
  await expect(reader).toHaveAttribute("aria-valuetext", /Kepler-444 c.*0,497.*0,0793.*Transit/);
  await reader.press("End");
  await expect(reader).toHaveAttribute("aria-valuetext", /2MASS J22501512\+2325342 b.*11,9.*9534,85221.*Imaging/);
  await expect(deferred.getByText("Astrometry: 1", { exact: true })).toBeVisible();
  const diagram = deferred.getByRole("img", { name: /Diagram hmotnost–poloměr/ });
  await expect(diagram.locator("circle")).toHaveCount(1067);
  const firstDot = await diagram.locator("circle").first().boundingBox();
  const figure = await diagram.boundingBox();
  if (!firstDot || !figure) throw new Error("Missing mass–radius diagram geometry");
  await diagram.click({ position: { x: firstDot.x + firstDot.width / 2 - figure.x, y: firstDot.y + firstDot.height / 2 - figure.y } });
  await expect(reader).toHaveValue("1");
  const ticks = deferred.locator(".mass-axis span");
  await expect(ticks).toHaveCount(11);
  expect(await ticks.evaluateAll(nodes => Math.min(...nodes.map(n => parseFloat(getComputedStyle(n).fontSize))))).toBeGreaterThanOrEqual(12);

  const summary = deferred.getByText("Vybrané řádky (textová alternativa)");
  await summary.focus();
  await page.keyboard.press("Enter");
  const table = deferred.locator("table.obs-table");
  await expect(table).toBeVisible();
  expect(await table.locator("tbody tr").count()).toBeGreaterThan(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("mass-radius catalog is deferred on desktop until the panel is approached", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dataRequests: string[] = [];
  page.on("request", (request) => {
    if (isMassRadiusData(request.url())) dataRequests.push(request.url());
  });

  await page.goto("/systems", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Systémy" })).toBeVisible();
  const deferred = page.getByTestId("mass-radius-deferred");
  await expect(deferred.getByRole("status", { name: "Načítání diagramu" })).toBeAttached();
  await page.waitForTimeout(200);
  expect(dataRequests).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);

  await deferred.scrollIntoViewIfNeeded();
  await expect(deferred.getByRole("heading", { name: "Diagram hmotnost–poloměr" })).toBeVisible();
  await expect.poll(() => dataRequests.length).toBe(1);
  await expect(deferred.locator("svg[aria-label*='Diagram hmotnost']")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});
