import { expect, test } from "./fixtures";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

for (const language of ["cs", "en"] as const) {
  test("Studies keeps week actions inside their own buttons at 200% in " + language, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 820 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/studies");
    await page.locator(".study-keys button").first().press("End");
    await page.keyboard.press("Tab");
    await expect(page.locator(".study-preview button")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#study-week-12")).toBeFocused();
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "32px";
      await document.fonts.ready;
    });

    const card = page.locator(".study-leaf").filter({ has: page.locator("#study-week-12") });
    const move = card.getByRole("button", { name: /^(Posunout týden|Move week) / });
    const labels = language === "cs"
      ? ["Zahájit týden", "Dokončit týden", "Znovu otevřít"]
      : ["Start week", "Complete week", "Reopen"];
    for (const [status, label] of labels.entries()) {
      const action = card.getByRole("button", { name: label, exact: true });
      const buttons = action.or(move);
      await expect(buttons).toHaveText(status === 0 ? [label, "→"] : ["←", label]);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 820 });
        expect(await buttons.evaluateAll(items => items.filter(button => {
          const box = button.getBoundingClientRect();
          const contents = document.createRange();
          contents.selectNodeContents(button);
          return Array.from(contents.getClientRects()).some(r =>
            r.left < box.left - 0.5 || r.right > box.right + 0.5);
        }).map(button => button.textContent)), label + " at " + width).toEqual([]);
      }
      await buttons.first().press("Tab");
      await expect(buttons.last()).toBeFocused();
      if (status < labels.length - 1) await action.press("Enter");
    }
  });

  test("Studies keeps each Monte Carlo result inside its own tile at 200% in " + language, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/studies");
    const lab = page.getByRole("region", { name: "Odhadni π náhodnými body" });
    await expect(lab.locator(".katex")).toHaveCount(2);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "32px";
      await document.fonts.ready;
    });

    const bias = lab.getByRole("checkbox", { name: "Ukázat systematickou chybu" });
    const batch = lab.getByRole("button", { name: "Přidat 100 bodů" });
    const tiles = lab.locator("output");
    const checkLayout = async () => {
      expect(await tiles.evaluateAll(outputs => outputs.filter(output => {
        const tile = output.parentElement!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(output);
        const text = range.getBoundingClientRect();
        return range.getClientRects().length !== 1 || text.left < tile.left || text.right > tile.right;
      }).map(output => output.getAttribute("aria-label")))).toEqual([]);
      expect(await bias.evaluate(input => {
        const label = input.closest("label")!;
        return label.scrollWidth <= label.clientWidth + 1;
      })).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    };

    await batch.press("Enter");
    await expect(tiles).toHaveText(["100", "82", "3,28", "0,13841"]);
    await checkLayout();
    await bias.press("Space");
    await expect(bias).toBeChecked();
    await expect(lab.getByTestId("mc-samples")).toHaveText("0");
    await batch.press("Enter");
    await expect(tiles).toHaveText(["100", "72", "2,88", "0,26159"]);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await checkLayout();
    }
  });
}
