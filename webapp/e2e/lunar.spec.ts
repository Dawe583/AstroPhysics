import { test, expect } from "./fixtures";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});

test("Earth shortcut, tracked Apollo landing, Earth and the scaled orbit", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".lunar-link").tap();
  const scene = page.locator(".lunar-stage");
  await expect(scene).toHaveAttribute("data-render", "ready", {
    timeout: 20000,
  });
  await scene.getByRole("button", { name: "Místa" }).tap();
  await scene.getByRole("button", { name: "Apollo 11" }).tap();
  await expect(scene.locator(".lunar-place")).toContainText("1969");
  await expect(scene).toHaveAttribute("data-closeup", "true");
  await scene.getByRole("button", { name: "Zavřít" }).tap();
  await scene.locator(".lunar-tabs button").nth(1).tap();
  await expect(scene.locator("h1")).toHaveText("Země");
  await scene.locator(".lunar-tabs button").last().tap();
  await expect(scene.locator(".lunar-orbit polyline")).toBeVisible();
  const scale = scene.locator(".lunar-optics > button");
  await scale.tap();
  await expect(scale).toHaveAttribute("aria-pressed", "true");
  const earth = scene.locator(".lunar-orbit circle").first();
  expect(Number(await earth.getAttribute("r"))).toBeLessThan(12);
  await scene.getByRole("button", { name: "Přes celé okno" }).tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(scene.locator("h1")).toHaveText("Oběh");
  await expect(scale).toHaveAttribute("aria-pressed", "true");
  await expect(
    scene.getByRole("button", { name: "Přes celé okno" }),
  ).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});

test("total eclipse, UTC event contacts, playback, live time and copy link", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/moon");
  await page.locator(".lunar-red").tap();
  const phases = page.locator(".lunar-phases button");
  await expect(phases).toHaveCount(7);
  const value = page.locator(".lunar-stat b").first();
  await expect(value).toContainText("100,0 %");
  await phases.first().tap();
  await expect(value).toContainText("0,0 %");
  const bar = page.getByRole("slider", { name: "Časová osa" });
  const start = await bar.inputValue();
  await page.getByRole("button", { name: "Spustit", exact: true }).tap();
  await expect(bar).not.toHaveValue(start);
  await page.getByRole("button", { name: "Pozastavit", exact: true }).tap();
  await phases.nth(3).tap();
  await page.locator(".lunar-actions button").first().tap();
  await expect(page.locator(".lunar-alert")).toContainText("zkopírován");
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(url).pathname).toBe("/moon");
  await page.goto(url);
  await expect(phases).toHaveCount(7);
  await expect(value).toContainText("100,0 %");
  await page.locator(".lunar-now").tap();
  await expect(phases).toHaveCount(5);
  await expect(page.locator(".lunar-now")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await phases.nth(2).tap();
  await expect(value).toHaveText(/(99,9|100,0) %/);
});

test("English visibility planner works without WebGL, accepts polar coordinates and changes the shared UTC instant", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-language", "en");
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/moon?at=2026-06-20T12:15:00Z");
  await expect(page.locator(".lunar-preview .phase-disc")).toBeVisible();
  await expect(page.locator(".lunar-optics")).toContainText("2D");
  const planner = page.locator(".moon-planner");
  await planner.locator("select").selectOption("-1");
  await planner.locator("[name=lat]").fill("89.8");
  await planner.locator("[name=lon]").fill("0");
  await planner.getByRole("button", { name: "Apply" }).tap();
  await expect(
    planner.locator(".planner-values button").first(),
  ).toBeDisabled();
  await expect(planner.locator(".planner-values button").last()).toBeDisabled();
  await planner.locator("select").selectOption("0");
  await planner.locator(".planner-values button").first().tap();
  await expect(page.locator(".lunar-date input")).not.toHaveValue(
    "2026-06-20T12:15",
  );
  await planner.getByRole("slider").press("Home");
  await expect(page.locator(".lunar-date input")).toHaveValue(
    "2026-06-20T00:00",
  );
  await page.locator(".lunar-date input").fill("2024-04-08T18:21");
  await expect(page.locator(".lunar-phase")).toContainText("New moon");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("animated camera travels to the far side and supports interruption", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/moon");
  const scene = page.locator(".lunar-stage");
  await expect(scene).toHaveAttribute("data-render", "ready", {
    timeout: 20000,
  });
  await scene.getByRole("button", { name: "Místa" }).tap();
  await scene.getByRole("button", { name: "Apollo 11" }).tap();
  await scene.getByRole("button", { name: "Předchozí místo" }).tap();
  await expect(scene.locator(".lunar-place")).toContainText("Daidalos");
  await scene.getByRole("button", { name: "Další místo" }).tap();
  await scene.getByRole("button", { name: "Výchozí kamera" }).tap();
  await expect(scene).toHaveAttribute("data-closeup", "false");
  await expect(scene.locator(".lunar-place")).toHaveCount(0);
  expect(errors).toEqual([]);
});
