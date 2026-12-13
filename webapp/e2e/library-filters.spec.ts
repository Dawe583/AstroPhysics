import { expect, test } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

test("library filters describe the visible records and keep keyboard focus when a title moves", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("astrophysics-language", "en");
    const key = "astrophysics-dashboard-v3";
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, JSON.stringify({
      library: [{ id: "p1", title: "Spectrum", status: "reading", rating: 5, authors: "Test", year: "2026", kind: "paper" }],
    }));
  });
  await page.goto("/research?tab=knihovna");
  const filters = page.getByRole("group", { name: "Filter library by status" });
  const reading = filters.getByRole("button", { name: "Reading" });
  await reading.press("Enter");
  const status = page.getByRole("combobox", { name: "Record status Spectrum" });
  await status.focus();
  await status.selectOption("done");
  await expect(reading).toBeFocused();
  await expect(page.getByText("No records match this status.")).toBeVisible();
  await noHorizontalScroll(page);

  await page.getByRole("button", { name: "Show entire library" }).press("Enter");
  await expect(filters.getByRole("button", { name: "All (1)" })).toBeFocused();
  await expect(status).toHaveValue("done");
  await reading.press("Enter");
  await page.getByRole("textbox", { name: "Record title" }).fill("Orbit");
  await page.getByRole("button", { name: "Add to library" }).press("Enter");
  await expect(filters.getByRole("button", { name: "All (2)" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Orbit" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Spectrum" })).toBeVisible();
  await noHorizontalScroll(page);
  await page.reload();
  await expect(status).toHaveValue("done");
  await expect(page.getByRole("combobox", { name: "Record status Orbit" })).toHaveValue("to-read");
});
