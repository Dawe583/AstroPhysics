import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  for (const width of [320, 390]) {
    test(`Library status filters fit at 200% text and keep keyboard order (${language}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript(lang => {
        localStorage.setItem("astrophysics-language", lang);
        const library = ["to-read", "reading", "done"].map((status, i) => ({
          id: "fixture-" + i, title: "Sample " + i, authors: "Test", year: "2026", kind: "paper", rating: 0, status,
        }));
        localStorage.setItem("astrophysics-dashboard-v3", JSON.stringify({ library }));
      }, language);
      await page.goto("/research?tab=knihovna");
      const panel = page.locator("#research-panel-knihovna");
      const filters = panel.getByRole("group", {
        name: language === "en" ? "Filter library by status" : "Filtrovat knihovnu podle stavu",
      });
      const buttons = filters.getByRole("button");
      const labels = language === "en" ? ["All (3)", "To read", "Reading", "Done"] : ["Vše (3)", "K přečtení", "Čtu", "Hotovo"];
      await expect(buttons).toHaveText(labels);
      await page.evaluate(async () => {
        document.documentElement.style.fontSize = "32px";
        await document.fonts.ready;
      });

      await buttons.first().focus();
      for (const [i, label] of labels.entries()) {
        if (i) await page.keyboard.press("Tab");
        const button = buttons.nth(i);
        await expect(button).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await expect(button).toBeFocused();
        await expect(panel.getByRole("heading", { level: 3 })).toHaveText(
          i ? ["Sample " + (i - 1)] : ["Sample 0", "Sample 1", "Sample 2"],
        );
        const fits = await button.evaluate(async el => {
          await document.fonts.ready;
          const row = el.parentElement!;
          const bounds = row.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          return row.scrollWidth <= row.clientWidth + 1 && el.scrollWidth <= el.clientWidth + 1
            && box.left >= Math.max(0, bounds.left) - 1 && box.right <= Math.min(innerWidth, bounds.right) + 1;
        });
        expect(fits, label).toBe(true);
      }
    });
  }
}
