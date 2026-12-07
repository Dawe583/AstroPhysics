import { test, expect } from "@playwright/test";

test("AX39: 'n' jde napsat do vstupu na /tasks a zkratka funguje mimo vstup", async ({ page }) => {
  await page.goto("/tasks");
  const input = page.getByPlaceholder("Nový úkol...");
  await input.click();
  await input.pressSequentially("nana");
  await expect(input).toHaveValue("nana");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("n");
  await expect(input).toBeFocused();
});
