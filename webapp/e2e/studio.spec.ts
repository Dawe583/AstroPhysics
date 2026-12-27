import { test, expect } from "./fixtures";
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("studio stations and simulation selectors render without WebGL errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (/shader error|invalid_operation|failed to compile/i.test(m.text()))
      errors.push(m.text());
  });
  await page.goto("/studio/lens");
  for (const id of [
    "lens",
    "scale",
    "stars",
    "worlds",
    "math",
    "epoch",
    "live",
    "mission",
    "network",
    "sandbox",
  ]) {
    await page.locator('.station-strip a[href="/studio/' + id + '"]').click();
    await expect(
      page.locator(".studio-stage canvas,.paper-graph svg"),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  }
  for (let i = 0; i < 12; i++) {
    await page.locator(".desk select").selectOption(String(i));
    await expect(
      page.locator(".studio-stage canvas[data-ready=true]"),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test("PDF rendered locally and full document searchable", async ({ page }) => {
  await page.setContent("<h1>Quasar test</h1>");
  const buffer = await page.pdf();
  await page.goto("/archive");
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "local.pdf", mimeType: "application/pdf", buffer });
  await expect(page.locator(".pdfdesk canvas")).toBeVisible();
  await page.locator(".pdfdesk input").fill("Quasar");
  await expect(page.locator(".pdfdesk mark")).toHaveText("Quasar");
});
