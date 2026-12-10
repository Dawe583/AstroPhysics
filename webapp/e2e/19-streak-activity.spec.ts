import { test, expect } from "./fixtures";

test.use({ serviceWorkers: "block" });

function todayKey(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

test("studies: logging today's activity updates the streak heatmap cell and streak text", async ({ page }) => {
  // No confirm is expected from the manual log button; accept defensively if one appears.
  page.on("dialog", async (dialog) => { await dialog.accept(); });

  const today = todayKey();
  await page.goto("/studies", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Streak a aktivita" })).toBeVisible();

  // Pre-existing per-day cell title (`${date}: ${count}×`) is the robust surface:
  // it does not depend on the heatmap container's summary aria-label.
  const todayCell = (count: number) => page.locator(`div[title="${today}: ${count}×"]`);
  await expect(todayCell(0)).toHaveCount(1);
  await expect(page.getByText("0 dní v řadě", { exact: true })).toBeVisible();

  const logButton = page.getByRole("button", { name: "Zapsat dnešní aktivitu" });
  await logButton.click();
  await expect(todayCell(1)).toHaveCount(1);
  await expect(page.getByText("1 den v řadě", { exact: true })).toBeVisible();

  await logButton.click();
  await expect(todayCell(2)).toHaveCount(1);
  // Streak counts consecutive DAYS with records (currentStreak loops per day);
  // a second log today bumps today's cell count only, streak stays at 1 den.
  await expect(page.getByText("1 den v řadě", { exact: true })).toBeVisible();
});
