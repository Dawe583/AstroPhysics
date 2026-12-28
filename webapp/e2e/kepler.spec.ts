import { test, expect } from "./fixtures";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});
test("section search and custom dock persist across reloads", async ({
  page,
}) => {
  await page.goto("/");
  const menu = page.getByTestId("menu-sheet");
  const open = page.getByTestId("dock-opener");
  await open.tap();
  await menu.getByRole("searchbox").fill("hvezdna mapa");
  await expect(menu.getByRole("link")).toHaveCount(1);
  await expect(menu.getByRole("link")).toHaveAttribute("href", "/sky");
  await menu.getByRole("button", { name: "Upravit lištu" }).tap();
  await menu.locator(".dock-slots button").nth(1).tap();
  await menu.getByRole("button", { name: "Keplerovy dráhy" }).tap();
  await menu.getByRole("button", { name: "Uložit" }).tap();
  await menu.getByRole("button", { name: "Zavřít menu" }).tap();
  await page.reload();
  const dock = page.getByTestId("dock-bar");
  await expect(dock.locator("a").nth(1)).toHaveAttribute("href", "/kepler");
  await open.tap();
  await menu.getByRole("button", { name: "Upravit lištu" }).tap();
  await menu.getByRole("button", { name: "Automaticky" }).tap();
  await expect(dock.locator("a").nth(1)).toHaveAttribute("href", "/studies");
});
test("eight worlds, orbit controls, WebGL camera, CSV and lessons", async ({
  page,
}) => {
  await page.goto("/");
  const planets = page.locator(".world-strip button");
  await expect(planets).toHaveCount(8);
  await expect(
    page.locator('.feature canvas[style*="opacity: 1"]'),
  ).toBeVisible();
  await planets.last().tap();
  await expect(page.locator(".feature h2")).toHaveText("Neptun");
  await page.locator(".world-actions a").tap();
  await expect(page.locator(".kepler select")).toHaveValue("neptune");
  await page.locator(".kepler select").selectOption("earth");
  await expect(page.locator(".kepler dd").last()).toHaveText("365,3 d");
  const chart = page.locator(".speed-data input");
  await chart.press("Home");
  await expect(page.locator(".kepler dd").first()).toHaveText("0,98 AU");
  await page.getByRole("button", { name: "Spustit" }).tap();
  await expect(page.locator(".phase-label")).not.toContainText("·　0,0 %");
  await page.getByRole("button", { name: "Pozastavit" }).tap();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV" }).click();
  const file = await downloading;
  expect(file.suggestedFilename()).toBe("kepler.csv");
  const content = await (await file.createReadStream()).toArray();
  expect(Buffer.concat(content).toString().split("\r\n")).toHaveLength(362);
  await page.locator(".kepler-modes button").last().click();
  await page.getByRole("button", { name: "V přísluní" }).click();
  await expect(page.locator(".kepler [role=status]")).toContainText("Správně");
  await page.locator(".kepler-modes button").first().click();
  const scene = page.locator(".kepler canvas");
  await expect(scene).toBeVisible();
  await scene.press("ArrowDown");
  await expect(page.getByRole("slider", { name: "Sklon pohledu" })).toHaveValue(
    "46",
  );
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
});
test("mobile search and keyboard palette open the selected target", async ({
  page,
}) => {
  await page.goto("/");
  const open = page.getByTestId("dock-opener");
  const sheet = page.getByTestId("menu-sheet");
  const field = sheet.getByRole("searchbox");
  await open.tap();
  await field.fill("earth");
  await expect(sheet.getByRole("link", { name: "Země" })).toHaveAttribute(
    "href",
    "/?planet=earth",
  );
  await field.fill("saturn");
  await field.press("Enter");
  await expect(page.locator(".feature h2")).toHaveText("Saturn");
  await open.tap();
  await field.fill("svetelne hodiny");
  await sheet.getByRole("link", { name: "Světelné hodiny" }).tap();
  await expect(page.locator(".showroom h2")).toHaveText("Světelné hodiny");
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Control+k");
  const input = page.getByRole("dialog").getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill("black hole");
  await expect(
    page.getByRole("dialog").getByRole("option", { selected: true }),
  ).toHaveText("Černá díra");
  await input.press("Enter");
  await expect(page).toHaveURL(/studio\/lens$/);
  await expect(page.locator(".studio h1")).toHaveText("Černá díra");
});
