import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  for (const width of [320, 390]) {
    test(`Studio: choice labels fit and remain operable at 200% (${language}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/viz?tab=studio");
      await expect(page.getByRole("tablist", { name: language === "en" ? "Presets" : "Presety" })).toBeVisible();
      await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
      await page.locator("#studio-tab-black-hole").focus();

      for (const [id, steps, slidersBefore, values] of [
        ["galaxy", 2, 1, ["Keplerovská", "plochá (halo)", "vyp", "zap"]],
        ["curvature", 1, 2, ["vyp", "zap"]],
        ["timemachine", 2, 0, ["goedel", "wormhole"]],
      ] as const) {
        for (let i = 0; i < steps; i++) await page.keyboard.press("ArrowRight");
        const tab = page.locator("#studio-tab-" + id);
        await expect(tab).toBeFocused();
        const panel = page.locator("#studio-panel-" + id);
        const choices = panel.getByRole("group").getByRole("button");
        await expect(choices).toHaveText([...values]);
        await page.keyboard.press("Tab");
        await expect(panel).toBeFocused();
        for (let i = 0; i < slidersBefore; i++) {
          await page.keyboard.press("Tab");
          await expect(panel.getByRole("slider").nth(i)).toBeFocused();
        }
        for (const [i, label] of values.entries()) {
          await page.keyboard.press("Tab");
          const choice = choices.nth(i);
          await expect(choice).toBeFocused();
          await page.keyboard.press("Space");
          await expect(choice).toHaveAttribute("aria-pressed", "true");
          await expect(choice).toBeFocused();
          const fits = await choice.evaluate(async button => {
            await document.fonts.ready;
            const group = button.parentElement!;
            const reading = group.previousElementSibling!;
            const box = group.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(button);
            return reading.lastElementChild?.textContent === button.textContent
              && [group, reading, button].every(el => el.scrollWidth <= el.clientWidth + 1)
              && Array.from(range.getClientRects()).every(r => r.left >= Math.max(0, box.left) - 1
                && r.right <= Math.min(innerWidth, box.right) + 1);
          });
          expect(fits, id + ": " + label).toBe(true);
        }
        await tab.focus();
      }
    });
  }
}
