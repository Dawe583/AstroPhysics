import { expect, test } from "./fixtures";
import { QUICK_LINKS } from "../src/lib/research/externals";

for (const language of ["cs", "en"] as const) {
  test(`Research: one keyboard stop per quick link (${language})`, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem("astrophysics-language", lang), language);
    await page.goto("/research?tab=zdroje");
    const panel = page.locator("#research-panel-zdroje");
    const query = panel.getByRole("textbox");
    await query.fill("TOI-700 d");
    await expect(panel.locator("a button")).toHaveCount(0);

    const nav = panel.getByRole("navigation", { name: language === "cs" ? "Rychlé odkazy" : "Quick links" });
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(6);
    await expect(links.nth(4)).toHaveAccessibleDescription(
      language === "cs" ? "Světelné křivky hvězd" : "Stellar light curves",
    );
    for (const [i, { label, href }] of QUICK_LINKS.entries()) {
      const link = links.nth(i);
      await expect(link).toHaveAccessibleName(label);
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    const archive = panel.locator("a.nm-raised-sm").last();
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const root of [16, 32]) {
        await page.emulateMedia({ reducedMotion: root === 32 ? "reduce" : "no-preference" });
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = size + "px";
          await document.fonts.ready;
        }, root);
        await archive.focus();
        for (let i = 0; i < QUICK_LINKS.length; i++) {
          await page.keyboard.press("Tab");
          await expect(links.nth(i)).toBeFocused();
        }
        await page.keyboard.press("Tab");
        await expect(nav.locator(":focus")).toHaveCount(0);
        await page.keyboard.press("Shift+Tab");
        await expect(links.last()).toBeFocused();
        expect(await nav.evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.right <= document.documentElement.clientWidth + 1 && box.left >= 0 &&
            [...el.querySelectorAll("a")].every(link => {
              const r = link.getBoundingClientRect();
              return r.left >= box.left - 1 && r.right <= box.right + 1 && r.height >= 44 &&
                link.scrollWidth <= link.clientWidth + 1;
            });
        })).toBe(true);
      }
    }
    await expect(query).toHaveValue("TOI-700 d");
  });
}
