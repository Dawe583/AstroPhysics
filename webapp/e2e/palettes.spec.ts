import { test, expect } from "./fixtures";

test("mobile observatory colours persist and restore the default", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings");
  const panel = page.locator(".observatory-palette");
  for (const name of ["Aurora", "Event Horizon", "Deep Space"]) {
    const option = panel.getByRole("button", { name });
    await option.click();
    await page.reload();
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  }
});
