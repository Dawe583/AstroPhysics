import { expect, test } from "./fixtures";

const sourceName = "GWTC-4.0 (arXiv:2508.18082)";

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`observatory result source link stays legible and accessible at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "domcontentloaded" });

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
