import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  for (const width of [320, 390, 1280]) {
    test("Research source labels keep words intact: " + language + " " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/research?tab=zdroje");
      const panel = page.locator("#research-panel-zdroje");
      const search = panel.getByRole("textbox", { name: language === "cs"
        ? "Dotaz pro arXiv, ADS a Exoplanet Archive" : "Query for arXiv, ADS and the Exoplanet Archive" });
      await search.fill("TOI-700 d");
      const links = panel.locator("a.nm-raised-sm");
      const labels = links.locator(".nm-pill > span:last-child");
      await expect(labels).toHaveText(["arXiv", "NASA ADS", "Exoplanet Archive"]);
      const targets = await links.evaluateAll(nodes => nodes.map(n => n.getAttribute("href")));
      for (const root of width < 640 ? [16, 32] : [16]) {
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = size + "px";
          await document.fonts.ready;
          const fonts = await document.fonts.load('500 24px "IBM Plex Sans Variable"', "Exoplanet Archive");
          if (!fonts.length) throw new Error("Missing IBM Plex Sans");
        }, root);
        await search.focus();
        for (let i = 0; i < 3; i++) {
          await page.keyboard.press("Tab");
          await expect(links.nth(i)).toBeFocused();
          const measured = await labels.nth(i).evaluate(label => {
            const node = label.firstChild!;
            const box = label.getBoundingClientRect();
            const broken = [];
            for (const match of node.textContent!.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              const rects = Array.from(range.getClientRects());
              if (rects.length !== 1 || rects[0].left < box.left - 1 || rects[0].right > box.right + 1) {
                broken.push(match[0]);
              }
            }
            return { font: parseFloat(getComputedStyle(label).fontSize), broken };
          });
          expect(measured).toEqual({ font: root * .75, broken: [] });
        }
        await expect(search).toHaveValue("TOI-700 d");
        expect(await links.evaluateAll(nodes => nodes.map(n => n.getAttribute("href")))).toEqual(targets);
      }
    });
  }
}
