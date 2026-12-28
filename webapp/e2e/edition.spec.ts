import { test, expect } from "./fixtures";
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("planet cover and interactive gallery", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".feature h2")).toHaveText("Saturn");
  await page.locator('.ports a[href="/gallery"]').click();
  await expect(page.locator(".model-list button")).toHaveCount(29);
  await page.locator(".model-search input").fill("rez planetou");
  await page.locator(".model-list button").click();
  await expect(page.locator(".showroom h2")).toHaveText("Řez planetou");
  await expect(page.locator(".showroom canvas[data-ready=true]")).toBeVisible();
  await page.locator(".space-tools select").selectOption("2");
  await page.locator(".space-tools button").first().click();
  await expect(
    page.locator(".space-tools button").first(),
  ).toHaveAccessibleName("Pozastavit");
  await page.reload();
  await expect(page.locator(".showroom h2")).toHaveText("Řez planetou");
  await page.locator(".model-search input").fill("hodiny");
  await page
    .locator(".model-list button")
    .filter({ hasText: "Světelné" })
    .click();
  await page.locator(".showroom footer a").click();
  await expect(page.locator(".desk select")).toHaveValue("8");
  await expect(page.locator(".desk")).toContainText("2.500 s");
});
test("gallery works without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/gallery?model=pulsar");
  await expect(page.locator(".atlas-still img")).toBeVisible();
  await page.locator(".model-nav button").last().click();
  await expect(page.locator(".atlas-still img")).toHaveAttribute(
    "src",
    "/models/interior.webp",
  );
});
test("local archive survives reload, filters and deletes", async ({ page }) => {
  await page.goto("/archive");
  await page.locator("input[type=file]").setInputFiles([
    {
      name: "sample.md",
      mimeType: "text/markdown",
      buffer: Buffer.from("Paper test"),
    },
    { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from("a,b") },
  ]);
  await expect(page.locator(".papers canvas[data-ready=true]")).toBeVisible();
  await page.reload();
  await page.getByRole("searchbox").fill("sample");
  await expect(page.locator("pre")).toHaveText("Paper test");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Smazat" }).click();
  await expect(page.locator("pre")).toHaveCount(0);
});
