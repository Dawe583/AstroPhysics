import { test, expect } from "./fixtures";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  reducedMotion: "reduce",
});
test("explore chapters, change values, reset, search and export", async ({
  page,
}) => {
  await page.goto("/experiments?id=year");
  const scope = page.locator(".xp-scope");
  await expect(scope.locator("output")).toHaveText("8 yr");
  await scope.locator("input").last().press("End");
  await expect(scope.locator("output")).toContainText("41,569");
  await scope.getByRole("button", { name: "Obnovit" }).tap();
  await expect(scope.locator("output")).toHaveText("8 yr");
  await page.locator(".xp-switch button").first().tap();
  await expect(page).toHaveURL(/id=flyby/);
  const tabs = page.locator(".xp nav button");
  await expect(tabs).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    await tabs.nth(i).tap();
    await expect(page.locator(".xp aside button")).toHaveCount(10);
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  }
  await page.locator(".xp input[type=search]").fill("skladani snimku");
  await page.locator(".xp aside button").tap();
  await page.reload();
  await expect(scope.locator("h2")).toHaveText("Skládání snímků");
  const result = page.waitForEvent("download");
  await scope.locator("a").tap();
  const content = await (await (await result).createReadStream()).toArray();
  expect(Buffer.concat(content).toString().split("\r\n")).toHaveLength(101);
});
