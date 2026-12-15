import { expect, test } from "./fixtures";
import { noHorizontalScroll } from "./helpers";
import fold from "../src/data/trappist1-b-fold.json" with { type: "json" };

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

const scan = fold.epoch_scan;
const best = scan.offsets_min.indexOf(scan.best.offset_min);
const signed = (value: number, precision: number) =>
  (value < 0 ? "−" : "+") + Math.abs(value).toFixed(precision);

test("epoch table: the entire signed scan is readable, once per trial, in source order", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Epoch offset" });
  await slider.press("Home");
  const reader = page.locator(".obs-details");
  await reader.locator("summary").click();
  const next = reader.getByRole("button", { name: "Next trials" });
  const previous = reader.getByRole("button", { name: "Previous trials" });
  await expect(previous).toBeDisabled();
  const rows = reader.locator("tbody tr");
  for (let first = 0; first < scan.n_trials; first += 16) {
    if (first) await next.click();
    await expect(slider).toHaveValue(String(first));
    const actual = await rows.evaluateAll(items => items.map(row =>
      Array.from(row.querySelectorAll("th, td"), cell => cell.textContent?.trim())));
    const expected = scan.offsets_min.slice(first, first + 16).map((offset, index) => [
      String(first + index + 1), signed(offset, 5), signed(scan.depths_pct[first + index], 6),
      scan.errors_pct[first + index].toFixed(6),
    ]);
    expect(actual).toEqual(expected);
  }
  await expect(next).toBeDisabled();
  await expect(next).toBeFocused();
  await previous.click();
  await expect(slider).toHaveValue(String(scan.n_trials - 32));
});

test("epoch table: keyboard selection, page boundaries and reset track the same data cursor", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Posun epochy" });
  const reader = page.locator(".obs-details");
  const toggle = reader.locator("summary");
  await toggle.press("Enter");
  const chosen = reader.getByRole("button", { pressed: true });
  await expect(chosen).toHaveAccessibleName("Vzorek " + (best + 1));
  const input = reader.getByRole("textbox", { name: "Číslo vzorku" });
  await input.fill("16");
  await input.press("Enter");
  await expect(slider).toHaveValue("15");
  await expect(input).toBeFocused();
  await reader.getByRole("link", { name: "Zobrazit v grafu" }).press("Enter");
  await expect(slider).toBeFocused();
  await slider.press("ArrowRight");
  await expect(chosen).toHaveAccessibleName("Vzorek 17");
  const trial = reader.getByRole("button", { name: "Vzorek 18", exact: true });
  await trial.press("Enter");
  await expect(trial).toBeFocused();
  await expect(slider).toHaveValue("17");
  await expect(page.getByTestId("scan-depth")).toContainText(
    scan.depths_pct[17].toFixed(6).replace(".", ",").replace("-", "−"));
  await toggle.press("Enter");
  await toggle.press("Enter");
  await expect(chosen).toHaveAccessibleName("Vzorek 18");
  await slider.press("End");
  await expect(chosen).toHaveAccessibleName("Vzorek " + scan.n_trials);
  await page.getByRole("button", { name: "Nejhlubší pokles" }).click();
  await expect(slider).toHaveValue(String(best));
  await expect(chosen).toHaveAccessibleName("Vzorek " + (best + 1));
  await expect(reader.getByRole("status")).toContainText("+154,20528");
  await expect(reader.getByRole("status")).toContainText("−0,961041 ± 0,098803");
});

test("epoch table: invalid numbers cannot round, wrap or replace the selected trial", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("astrophysics-language", "en"));
  await page.goto("/");
  const reader = page.locator(".obs-details");
  await reader.locator("summary").click();
  const input = reader.getByRole("textbox", { name: "Trial number" });
  const slider = page.getByRole("slider", { name: "Epoch offset" });
  for (const invalid of ["", "0", "-1", "3.5", "2e1", String(scan.n_trials + 1)]) {
    await input.fill(invalid);
    await input.press("Enter");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(reader.getByRole("alert")).toContainText(String(scan.n_trials));
    await expect(slider).toHaveValue(String(best));
  }
  await input.fill("545");
  await reader.getByRole("button", { name: "Select", exact: true }).click();
  await expect(reader.getByRole("alert")).toHaveCount(0);
  await expect(slider).toHaveValue("544");
  await expect(reader.getByRole("status")).toContainText("+0.20528");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 660 } });

  test("epoch table: a phone can select a single trial without dragging the graph", async ({ page }) => {
    await page.goto("/");
    await page.locator("html").evaluate(el => el.setAttribute("data-high-contrast", "true"));
    const reader = page.locator(".obs-details");
    await reader.locator("summary").tap();
    const row = reader.getByRole("button", { name: "Vzorek " + (best + 2), exact: true });
    const bounds = await row.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    await row.tap();
    await expect(row).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("slider", { name: "Posun epochy" })).toHaveValue(String(best + 1));
    await expect(reader.getByRole("status")).toContainText("+156,20528");
    // At default zoom all four columns fit. Extra-large text may still scroll locally.
    const pane = reader.getByRole("region", { name: "Vzorky skenu epochy" });
    const checkColumns = async () => {
      await expect.poll(() => pane.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    };
    await checkColumns();
    await reader.getByRole("textbox").fill(String(scan.n_trials));
    await reader.getByRole("button", { name: "Vybrat", exact: true }).tap();
    await expect(reader.getByRole("button", { pressed: true })).toHaveText(String(scan.n_trials));
    await checkColumns();
    await noHorizontalScroll(page);
  });
});

test("epoch table: at 200% text size the extra width stays inside the named table region", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  const reader = page.locator(".obs-details");
  await reader.locator("summary").waitFor();
  const baseline = await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await document.fonts.ready;
    return document.documentElement.scrollWidth;
  });
  await reader.locator("summary").press("Enter");
  const pane = reader.getByRole("region", { name: "Vzorky skenu epochy" });
  await expect(reader.getByRole("columnheader", { name: /Statistická chyba/ })).toHaveCount(1);
  await reader.getByRole("button", { name: "Další sloupce" }).click();
  await expect.poll(() => pane.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(baseline);
});
