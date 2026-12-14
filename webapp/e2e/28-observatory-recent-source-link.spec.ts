import { expect, test } from "./fixtures";
import fold from "../src/data/trappist1-b-fold.json" with { type: "json" };

const sourceName = "GWTC-4.0 (arXiv:2508.18082)";

for (const [language, viewport] of [["cs", { width: 390, height: 844 }], ["en", { width: 1440, height: 900 }]] as const) {
  test(`observatory: BLS scope and result source link at ${viewport.width}px (${language})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // The catalog-window and wide peaks come from the same observation, not two detections.
    const notes = page.locator(".obs-columns");
    const peaks = notes.getByRole("listitem").filter({ hasText: "BLS" });
    const caveat = notes.getByRole("listitem").filter({ hasText: /alias/i });
    const en = language === "en";
    const period = (days: number) => days.toFixed(6).replace(".", en ? "." : ",") + " d";
    await expect(notes.getByRole("heading")).toHaveText(en ? ["What we know", "What remains uncertain"] : ["Co víme", "Co nevíme"]);
    await expect(notes.getByRole("listitem").filter({ hasText: /^Catalog period|^Katalogová perioda/ }))
      .toContainText(period(fold.ephemeris.period_d));
    await expect(notes).toHaveAttribute("lang", language);
    await expect(peaks).toBeVisible();
    await expect(peaks).toContainText(en ? /same TESS Sector 70/i : /stejných datech TESS ze sektoru 70/i);
    await expect(peaks).toContainText(/20\s*s.*±3\s*%.*1–20\s*d/);
    await expect(peaks).not.toContainText(/independen|nezávisl/i);
    await expect(peaks.locator("b")).toHaveText([
      period(fold.bls.near_catalog.best.period_d),
      period(fold.bls.blind_1_20d.best.period_d),
    ]);
    await expect(caveat).toBeVisible();
    await expect(caveat).toContainText(en ? /durations.*alias.*not independent confirmation/i : /délek tranzitu.*alias.*nejde o nezávislé potvrzení/i);
    await expect(page.locator(".obs-source")).toContainText(fold.source);
    await expect(page.locator(".obs-source")).toContainText(fold.sha256);

    const card = page.locator(".obs-kpi").filter({ has: page.getByRole("heading", { name: /GW231123/ }) });
    const source = card.getByRole("link", { name: sourceName });
    await expect(card).toBeVisible();
    await expect(source).toBeVisible();
    await expect(source.locator("svg")).toHaveAttribute("aria-hidden", "true");
    await expect(source.locator("svg path")).toHaveCount(2);

    const layout = await card.evaluate((element) => ({
      cardWidth: element.getBoundingClientRect().width,
      cardScrollWidth: element.scrollWidth,
      sourceRight: element.querySelector("a")!.getBoundingClientRect().right,
      cardRight: element.getBoundingClientRect().right,
      sourceColor: getComputedStyle(element.querySelector("a")!).color,
      cardColor: getComputedStyle(element).backgroundColor,
    }));
    expect(layout.cardScrollWidth).toBeLessThanOrEqual(layout.cardWidth);
    expect(layout.sourceRight).toBeLessThanOrEqual(layout.cardRight);

    await source.focus();
    expect(await source.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("solid");
  });
}

for (const language of ["cs", "en"] as const) {
  test("observatory: separate PandaX limits and source links (" + language + ")", async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: /^PandaX-4T:/ }) });
    await expect(card.getByRole("link")).toHaveCount(2);
    const light = card.getByRole("link", { name: "3 GeV/c² · arXiv:2507.11930", exact: true });
    const standard = card.getByRole("link", { name: "40 GeV/c² · arXiv:2408.00664", exact: true });
    await expect(light).toHaveAttribute("href", "https://arxiv.org/abs/2507.11930");
    await expect(standard).toHaveAttribute("href", "https://arxiv.org/abs/2408.00664");
    await expect(card).toContainText("PRL 135, 211001 (2025)");
    await expect(card).toContainText("PRL 134, 011805 (2025)");
    await expect(card).not.toContainText(/preprint/i);
    const numbers = card.locator(".obs-recent-numbers");
    await expect(numbers).toContainText("1,1×10⁻⁴³ cm² při 3 GeV/c²");
    await expect(numbers).toContainText("1,6×10⁻⁴⁷ cm² při 40 GeV/c²");
    await expect(card).toContainText(/1,54 t·rok patří pouze ke studii s mezí při 40 GeV\/c²/);

    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(async () => { await document.fonts.ready; });
      await light.focus();
      await page.keyboard.press("Tab");
      await expect(standard).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(light).toBeFocused();
      const fits = await card.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        return Array.from(element.querySelectorAll("a")).every(link => {
          const box = link.getBoundingClientRect();
          return box.left >= Math.max(0, bounds.left) - 1 && box.right <= Math.min(innerWidth, bounds.right) + 1
            && link.scrollWidth <= link.clientWidth + 1;
        });
      });
      expect(fits, "PandaX links at " + width + "px").toBe(true);
    }
  });
}
