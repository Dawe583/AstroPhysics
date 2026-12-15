import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"]) {
  const en = language === "en";
  for (const [width, size] of [[320, 200], [1366, 100]]) {
    test(`de Sitter doubling: keyboard and reflow (${language}, ${width}px, ${size}%)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/viz?tab=cosmo");
      await page.evaluate(percent => { document.documentElement.style.fontSize = percent + "%"; }, size);
      const panel = page.locator("#viz-panel-cosmo");
      const card = panel.getByRole("region", { name: en ? /scale factor double/i : /škálový faktor zdvojnásobí/i });
      const cursor = panel.getByRole("slider", { name: en ? "Integration time" : "Čas integrace" });
      await expect(card).toBeVisible();
      await expect(card.locator(".katex-mathml")).toBeAttached();
      await page.evaluate(() => document.fonts.ready);
      const before = card.getByRole("button", { name: en ? /Before/ : /Před/ });
      const after = card.getByRole("button", { name: en ? /After/ : /Po / });
      await before.press("Enter");
      await expect(before).toBeFocused();
      await expect(cursor).toHaveValue("34");
      await page.keyboard.press("Tab");
      await expect(after).toBeFocused();
      await page.keyboard.press("Space");
      await expect(cursor).toHaveValue("35");
      await expect(after).toHaveAttribute("aria-pressed", "true");
      await expect(panel.getByTestId("coincident-model")).toContainText("ΛCDM");
      await cursor.press("ArrowLeft");
      await expect(before).toHaveAttribute("aria-pressed", "true");
      await cursor.press("ArrowLeft");
      await expect(card.getByRole("button", { pressed: true })).toHaveCount(0);

      expect(await card.evaluate(node => {
        const cardBounds = node.getBoundingClientRect();
        return [node, ...node.querySelectorAll("h3, p, a, button, .katex-base")].filter(element => {
          const box = element.getBoundingClientRect();
          return box.left < cardBounds.left - 1 || box.right > cardBounds.right + 1
            || (element.clientWidth && element.scrollWidth > element.clientWidth + 1)
            || (element.clientHeight && element.scrollHeight > element.clientHeight + 1);
        }).map(el => el.tagName + ": " + el.textContent?.slice(0, 40));
      })).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}
