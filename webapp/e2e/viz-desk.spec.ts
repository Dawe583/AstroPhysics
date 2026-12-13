import { test, expect } from "./fixtures";
import { COSMO_PRESETS, scaleFactor } from "../src/lib/viz/cosmology";
import { STAR_PRESETS, mainSequence, giants, dwarfs } from "../src/lib/viz/hr";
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
    const values = panel.locator("details", { hasText: /text alternative|textová alternativa/ });
    await values.locator("summary").click();
    const rows = values.getByRole("table").locator("tbody tr");
    const step = Math.ceil(model.length / 60);
    const sampled = without.filter((_, i) => i % step === 0);
    await expect(rows).toHaveCount(sampled.length);
    if (index % step === 0) await expect(rows.nth(Math.floor(index / step))).toContainText(without[index].intensity.toFixed(3));
    const cells = await rows.locator("td").allTextContents();
    expect(cells.filter((_, i) => i % 2 === 1)).toEqual(sampled.map(p => p.intensity.toFixed(3)));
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

for (const [language, width] of [["cs", 320], ["en", 1366]] as const) {
  const en = language === "en";
  const decimal = (n: number) => n.toFixed(4).replace(".", en ? "." : ",");
  test(`H–R diagram: ${language}, ${width}px, source separation, class filters and a paired reading`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/viz?tab=hr");
    const panel = page.locator("#viz-panel-hr");
    const plot = panel.getByRole("slider", { name: en ? "Star by temperature" : "Hvězda podle teploty" });
    const stars = [...STAR_PRESETS, ...mainSequence(), ...giants(), ...dwarfs()];
    await expect(plot).toHaveAttribute("aria-valuemax", String(stars.length));
    await expect(plot).toHaveAttribute("aria-valuetext", en ? /Sun/ : /Slunce/);
    if (en) {
      const area = (await plot.boundingBox())!;
      const b = STAR_PRESETS.find(s => s.name === "Sirius B")!;
      await plot.hover({ position: {
        x: area.width * (35000 - b.tempK) / (35000 - 2000),
        y: area.height * Math.log(300000 / b.lum) / Math.log(300000 / 0.0001),
      } });
      await expect(panel.getByTestId("star-preview")).toContainText("Sirius B");
      await expect(plot).toHaveAttribute("aria-valuetext", /Sun/);
    }
    await plot.press("Home");
    const temperatures = stars.map(s => s.tempK);
    await expect(panel.getByTestId("star-temperature")).toContainText(String(Math.max(...temperatures)));
    await plot.press("End");
    await expect(panel.getByTestId("star-temperature")).toContainText(String(Math.min(...temperatures)));
    await panel.getByRole("button", { name: "Sirius A", exact: true }).click();
    await panel.getByRole("button", { name: en ? "Pin for comparison" : "Připnout pro srovnání" }).click();
    await panel.getByRole("button", { name: "Sirius B", exact: true }).click();
    await expect(panel.getByTestId("star-temperature")).toContainText("25200");
    await expect(panel.getByTestId("star-quick-reading")).toContainText("Sirius B");
    await expect(panel.getByTestId("star-comparison")).toContainText("15260");
    await expect(panel.getByTestId("star-comparison")).toContainText("Sirius A");
    await panel.locator("summary").click();
    const rows = panel.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(stars.length);
    await panel.getByRole("checkbox", { name: en ? "Synthetic background" : "Syntetické pozadí" }).uncheck();
    await expect(rows).toHaveCount(12);
    await panel.getByRole("button", { name: en ? /White dwarfs/ : /Bílí trpaslíci/ }).click();
    await expect(rows).toHaveCount(4);
    await expect(panel.getByTestId("star-comparison")).toHaveCount(0);
    await expect(panel.getByRole("button", { name: "Sirius A", exact: true })).toHaveCount(0);
    await expect(panel.getByRole("button", { name: "Sirius B", exact: true })).toBeVisible();
    await expect(panel.locator(".katex-error")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`expansion: ${language}, ${width}px, one clock for all five models and an explicit consistency warning`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/viz?tab=cosmo");
    const panel = page.locator("#viz-panel-cosmo");
    const cursor = panel.getByRole("slider", { name: en ? "Integration time" : "Čas integrace" });
    const custom = panel.getByTestId("custom-scale");
    const matter = panel.getByRole("slider", { name: /Ωm/ });
    const vacuum = panel.getByRole("slider", { name: /ΩΛ/ });
    await expect(cursor).toHaveValue("120");
    const ticks = panel.locator(".trace-column > span, .trace-row > span");
    await page.evaluate(() => document.fonts.ready);
    const collisions = await ticks.evaluateAll(elements => {
      const boxes = elements.filter(el => el.clientWidth).map(el => el.getBoundingClientRect());
      return boxes.some((a, i) => boxes.some((b, j) => i < j && Math.min(a.right, b.right) > Math.max(a.left, b.left)
        && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)));
    });
    expect(collisions).toBe(false);
    await expect(custom).toHaveText(decimal(scaleFactor(0.3, 0.7, 120)[120].a));
    await expect(panel.getByTestId("coincident-model")).toContainText("ΛCDM");
    const crossing = panel.getByRole("button", { name: /a ≥ 1/ });
    await crossing.click();
    await expect(cursor).toHaveValue(String(scaleFactor(0.3, 0.7, 120).findIndex(p => p.a >= 1)));
    await cursor.press("Home");
    await expect(custom).toHaveText(decimal(0.05));
    await cursor.press("ArrowRight");
    await expect(custom).toHaveText(decimal(scaleFactor(0.3, 0.7, 120)[1].a));
    await matter.press("End");
    await vacuum.press("End");
    await expect(panel.getByTestId("density-warning")).toBeVisible();
    await expect(panel.getByTestId("coincident-model")).toHaveCount(0);
    await cursor.press("End");
    const series = [scaleFactor(1, 1, 120), ...COSMO_PRESETS.map(p => scaleFactor(p.om, p.ol, 120))];
    await expect(custom).toHaveText(decimal(series[0][120].a));
    await panel.locator("summary").click();
    const rows = panel.getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(121);
    for (let i = 0; i < series.length; i++) {
      expect(await rows.locator("td:nth-of-type(" + (i + 1) + ")").allTextContents()).toEqual(series[i].map(p => decimal(p.a)));
    }
    await panel.getByRole("button", { name: /De Sitter/ }).click();
    await expect(matter).toHaveValue("0");
    await expect(vacuum).toHaveValue("1");
    await expect(panel.getByTestId("coincident-model")).toContainText("De Sitter");
    await expect(crossing).toBeDisabled();
    await expect(panel.getByTestId("density-warning")).toHaveCount(0);
    await expect(panel.locator(".katex-mathml").first()).toBeAttached();
    await expect(panel.locator(".katex-error")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("stellar field: physical coordinates keep hot stars to the left, while touch and list can select the same star", async ({ isolatedBrowser, baseURL }) => {
  const page = await isolatedBrowser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block" });
  try {
    await page.goto("/viz?tab=hr");
    const panel = page.locator("#viz-panel-hr");
    const cursor = panel.getByRole("slider", { name: "Hvězda podle teploty" });
    await cursor.scrollIntoViewIfNeeded();
    const { width, height } = (await cursor.boundingBox())!;
    const b = STAR_PRESETS.find(s => s.name === "Sirius B")!;
    const x = width * (35000 - b.tempK) / (35000 - 2000);
    const y = height * Math.log(300000 / b.lum) / Math.log(300000 / 0.0001);
    await cursor.tap({ position: { x, y } });
    await expect(cursor).toHaveAttribute("aria-valuetext", /Sirius B/);
    const list = panel.getByRole("combobox");
    await list.selectOption({ label: "Vega" });
    await expect(cursor).toHaveAttribute("aria-valuetext", /Vega/);
    await expect(panel.getByTestId("star-temperature")).toContainText("9602");
  } finally { await page.close(); }
});
