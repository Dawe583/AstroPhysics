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

test("the black hole stays interactive and exportable without WebGL", async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(
      HTMLCanvasElement.prototype.getContext,
      {
        apply(target, canvas, args) {
          return args[0].includes("webgl")
            ? null
            : Reflect.apply(target, canvas, args);
        },
      },
    );
  });
  await page.goto("/studio/lens");
  const disk = page.locator("canvas.lens[data-render='2d']");
  await expect(disk).toBeVisible();
  const brightness = () =>
    disk.evaluate((c: HTMLCanvasElement) => {
      const { width: w, height: h } = c;
      const rgba = c.getContext("2d")!.getImageData(0, 0, w, h).data;
      let bright = 0;
      for (let i = 0; i < rgba.length; i += 4) if (rgba[i] > 120) bright++;
      return bright;
    });
  await expect.poll(brightness).toBeGreaterThan(300);
  const initial = await brightness();
  await page.getByRole("slider", { name: /Náklon/ }).press("End");
  await expect.poll(brightness).toBeGreaterThan(initial);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PNG", exact: true }).click();
  expect((await download).suggestedFilename()).toBe("lens.png");
  await page.getByRole("button", { name: "Spustit" }).click();
  await expect(page.getByRole("button", { name: "Pauza" })).toBeVisible();
});

test("a device without either canvas API sees the disk illustration", async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/studio/lens");
  await expect(page.locator("img.lens")).toHaveAttribute(
    "src",
    "/planets/hole.webp",
  );
  await expect(page.getByRole("slider", { name: /Náklon/ })).toHaveCount(0);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "WebP" }).click();
  expect((await download).suggestedFilename()).toBe("lens.webp");
});
