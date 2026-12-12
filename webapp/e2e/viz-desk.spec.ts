import { test, expect } from "./fixtures";
import { detectDips, estimatePeriod, fitDepth, synthLightCurve } from "../src/lib/viz/lightcurve";
import { SPEC_LINES, synthSpectrum, wienPeakNm } from "../src/lib/viz/spectrum";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

test("workspaces: direct links, roving tabs, retained context and canonical fallback", async ({ page }) => {
  await page.goto("/viz?ref=lesson&tab=lc");
  await expect(page.locator("#viz-panel-lc")).toBeVisible();
  await page.locator("#viz-tab-lc").press("ArrowRight");
  await expect(page.locator("#viz-tab-spec")).toBeFocused();
  expect(new URL(page.url()).searchParams.get("ref")).toBe("lesson");
  expect(new URL(page.url()).searchParams.get("tab")).toBe("spec");
  await page.reload();
  await expect(page.locator("#viz-panel-spec")).toBeVisible();
  await page.locator("#viz-tab-spec").press("Home");
  await expect(page).toHaveURL(/\/viz\?ref=lesson$/);
  await page.goto("/viz?tab=not-an-instrument");
  await expect(page.locator("#viz-tab-orbits")).toHaveAttribute("aria-selected", "true");
});

for (const [language, width] of [["cs", 320], ["en", 1366]] as const) {
  const en = language === "en";
  const decimal = (n: number, precision: number) => n.toFixed(precision).replace(".", en ? "." : ",");
  test(`photometry: ${language}, ${width}px, all flags and selectable samples agree with the synthetic model`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/viz?tab=lc");
    const panel = page.locator("#viz-panel-lc");
    const model = synthLightCurve();
    const dips = detectDips(model, 0.02);
    const fit = fitDepth(model, dips);
    await expect(panel.getByRole("img", { name: en ? "Synthetic light curve" : "Syntetická světelná křivka" })).toBeVisible();
    const reader = panel.getByRole("slider", { name: en ? "Light curve sample" : "Vzorek světelné křivky" });
    await reader.press("Home");
    await reader.press("ArrowRight");
    await expect(reader).toHaveValue("1");
    await expect(reader).toHaveAttribute("aria-valuetext", new RegExp(decimal(model[1].flux, 6)));
    await reader.press("End");
    await expect(reader).toHaveValue("299");
    await expect(panel.getByTestId("trace-y")).toHaveText(decimal(model[299].flux, 6));
    await panel.getByRole("button", { name: en ? "Next dip" : "Další pokles" }).click();
    await expect(reader).toHaveValue(String(dips[0]));
    await expect(panel.getByTestId("fit-depth")).toContainText(decimal(fit.depth * 100, 2));
    await expect(panel.locator(".katex-mathml")).toContainText("δ");
    await expect(panel.locator(".katex-error")).toHaveCount(0);
    await expect(panel.getByTestId("fit-period")).toContainText(String(estimatePeriod(dips)));
    await expect(panel.getByTestId("fit-baseline")).toHaveText(decimal(fit.baseline, 6));
    await panel.locator("summary").click();
    const rows = panel.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(model.length);
    expect(await rows.locator("td:first-of-type").allTextContents()).toEqual(model.map(p => decimal(p.flux, 6)));
    await expect(panel.locator("tbody tr[aria-current=true]")).toContainText(decimal(model[dips[0]].flux, 6));
    await expect(panel.getByRole("cell", { name: en ? "Dip" : "Pokles", exact: true })).toHaveCount(dips.length);
    const depth = panel.getByRole("slider", { name: en ? "Input depth" : "Zadaná hloubka" });
    await depth.press("End");
    await expect(depth).toHaveValue("0.08");
    const altered = synthLightCurve(300, 40, 0.08);
    await expect(rows.nth(2)).toContainText(decimal(altered[2].flux, 6));
    await panel.getByRole("button", { name: en ? "Reset model" : "Obnovit model" }).click();
    await expect(depth).toHaveValue("0.02");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`spectrum: ${language}, ${width}px, line centres, intensities and out-of-band peaks stay distinct`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/viz?tab=spec");
    const panel = page.locator("#viz-panel-spec");
    const model = synthSpectrum(5778, SPEC_LINES);
    const target = SPEC_LINES.find(l => l.name === "O III")!;
    const index = model.reduce((best, sample, i) =>
      Math.abs(sample.nm - target.nm) < Math.abs(model[best].nm - target.nm) ? i : best, 0);
    const temp = panel.getByRole("slider", { name: en ? "Temperature" : "Teplota" });
    await expect(temp).toHaveValue("5778");
    await expect(panel.getByRole("img", { name: en ? "Synthetic spectrum" : "Syntetické spektrum" })).toBeVisible();
    await expect(panel.locator(".katex-mathml")).toContainText("λ");
    await expect(panel.locator(".katex-error")).toHaveCount(0);
    await panel.getByRole("button", { name: /O III/ }).click();
    const reader = panel.getByRole("slider", { name: en ? "Spectrum sample" : "Vzorek spektra" });
    await expect(reader).toHaveValue(String(index));
    await expect(reader).toHaveAttribute("aria-valuetext", new RegExp(decimal(model[index].nm, 1)));
    await expect(panel.getByTestId("trace-y")).toHaveText(decimal(model[index].intensity, 6));
    await panel.getByRole("checkbox", { name: /O III/ }).uncheck();
    const without = synthSpectrum(5778, SPEC_LINES.filter(l => l !== target));
    await expect(panel.getByTestId("trace-y")).toHaveText(decimal(without[index].intensity, 6));
    await panel.locator("summary").click();
    const rows = panel.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(model.length);
    await expect(rows.nth(index)).toContainText(decimal(without[index].intensity, 6));
    expect(await rows.locator("td").allTextContents()).toEqual(without.map(p => decimal(p.intensity, 6)));
    await panel.getByRole("button", { name: en ? "Continuum only" : "Pouze kontinuum" }).click();
    await expect(panel.getByRole("checkbox", { checked: true })).toHaveCount(0);
    await expect(panel.getByTestId("trace-y")).toHaveText(decimal(synthSpectrum(5778, [])[index].intensity, 6));
    for (const [key, kelvin] of [["End", 12000], ["Home", 3000]] as const) {
      await temp.press(key);
      await expect(panel.getByTestId("wien-peak")).toContainText(decimal(wienPeakNm(kelvin), 1));
      await expect(panel.getByTestId("wien-band")).toContainText(en ? "Outside" : "Mimo");
    }
    await panel.getByRole("button", { name: en ? "Reset model" : "Obnovit model" }).click();
    await expect(temp).toHaveValue("5778");
    await expect(panel.getByRole("checkbox", { name: /O III/ })).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("touch: the entire plot selects a point, including both ends", async ({ isolatedBrowser, baseURL }) => {
  const page = await isolatedBrowser.newPage({ baseURL, viewport: { width: 390, height: 780 }, hasTouch: true, serviceWorkers: "block" });
  try {
    await page.goto("/viz?tab=spec");
    const reader = page.getByRole("slider", { name: "Vzorek spektra" });
    await expect(reader).toBeAttached();
    await page.setViewportSize({ width: 320, height: 740 });
    await page.evaluate(async () => { await document.fonts.ready; });
    const readout = (await page.getByTestId("trace-y").boundingBox())!;
    const dock = (await page.getByTestId("dock-bar").boundingBox())!;
    expect(readout.y + readout.height).toBeLessThanOrEqual(dock.y);
    await reader.scrollIntoViewIfNeeded();
    const { width, height } = (await reader.boundingBox())!;
    await expect(page.getByTestId("trace-y")).toBeInViewport({ ratio: 1 });
    for (const fraction of [0.94, 0.06, 0.5]) {
      await reader.tap({ position: { x: width * fraction, y: height / 3 } });
      expect(Math.abs(Number(await reader.inputValue()) / 239 - fraction)).toBeLessThan(0.012);
    }
  } finally { await page.close(); }
});
