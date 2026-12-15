import { expect, test } from "./fixtures";

for (const language of ["cs", "en"] as const) {
  for (const width of [320, 390, 1280]) {
    test("Research source labels keep words intact: " + language + " " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/research?tab=zdroje");
      const panel = page.locator("#research-panel-zdroje");
      const search = panel.getByRole("textbox", { name: language === "cs"
        ? "Téma nebo název objektu" : "Topic or object name" });
      await search.fill("TOI-700 d");
      const copy = panel.getByRole("button", { name: language === "cs" ? "Kopírovat text" : "Copy text" });
      const links = panel.locator("a.nm-raised-sm");
      const labels = links.locator(".nm-pill > span:last-child");
      await expect(labels).toHaveText(["arXiv", "NASA ADS", "Exoplanet Archive"]);
      const targets = await links.evaluateAll(nodes => nodes.map(n => n.getAttribute("href")));
      for (const root of [16, 32]) {
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = size + "px";
          await document.fonts.ready;
          const fonts = await document.fonts.load('500 24px "IBM Plex Sans Variable"', "Exoplanet Archive");
          if (!fonts.length) throw new Error("Missing IBM Plex Sans");
        }, root);
        await search.focus();
        await page.keyboard.press("Tab");
        await expect(copy).toBeFocused();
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

  test("Research: copying an object name does not submit it to NASA: " + language, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=zdroje");
    const panel = page.locator("#research-panel-zdroje");
    const search = panel.getByRole("textbox");
    const links = panel.locator("a.nm-raised-sm");
    const archive = links.last();
    const copy = panel.getByRole("button", { name: language === "cs" ? "Kopírovat text" : "Copy text" });
    const status = panel.getByRole("status");
    const ps = "https://exoplanetarchive.ipac.caltech.edu/cgi-bin/TblView/nph-tblView?app=ExoTbls&config=PS&constraint=default_flag%3D1";
    await search.fill("  TOI-700 d  ");
    await expect(archive).toHaveAttribute("href", ps);
    await expect(archive).toContainText("Planet Name");
    await expect(archive).toContainText("Host Name");
    await expect(archive).not.toContainText("TAP");
    await expect(links.first()).toHaveAttribute("href", /query=TOI-700%20d&/);
    await expect(links.nth(1)).toHaveAttribute("href", /abs%3A%22TOI-700%20d%22/);

    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
        writeText: async (value: string) => { document.body.dataset.copied = value; },
      } });
    });
    await copy.press("Enter");
    await expect(page.locator("body")).toHaveAttribute("data-copied", "TOI-700 d");
    await expect(status).toContainText(language === "cs" ? "Zkopírováno" : "Copied");
    await expect(search).toHaveValue("  TOI-700 d  ");

    await search.fill("TRAPPIST-1");
    await expect(status).toBeEmpty();
    await expect(archive).toHaveAttribute("href", ps);
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { value: {
        writeText: async () => { throw new Error("Permission denied"); },
      } });
    });
    await copy.press("Space");
    await expect(status).toContainText(language === "cs" ? "ručně" : "manually");
    await expect(search).toBeFocused();
    expect(await search.evaluate((e: HTMLInputElement) => e.value.slice(e.selectionStart!, e.selectionEnd!)))
      .toBe("TRAPPIST-1");
    await search.fill("   ");
    await expect(copy).toBeDisabled();
    await expect(status).toBeEmpty();
    await expect(archive).toHaveAttribute("href", ps);
    await expect(links.first()).toHaveAttribute("href", /query=astrophysics&/);
  });
}
