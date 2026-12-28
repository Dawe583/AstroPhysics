import { expect, test, type Locator } from "./fixtures";
import { noHorizontalScroll } from "./helpers";

test.use({ viewport: { width: 320, height: 660 }, reducedMotion: "reduce" });

async function fitsWidth(elements: Locator) {
  const overflow = await elements.evaluateAll((items) => items
    .filter((item) => item.scrollWidth > item.clientWidth + 1)
    .map((item) => item.textContent?.trim()));
  expect(overflow).toEqual([]);
}

for (const language of ["cs", "en"]) {
  test.describe(`320 px, 200% text (${language})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((lang) => localStorage.setItem("astrophysics-language", lang), language);
      await page.goto("/tasks");
      await expect(page.getByRole("main").locator("h1")).toBeVisible();
      await page.evaluate(async () => {
        document.documentElement.style.fontSize = "200%";
        await document.fonts.ready;
      });
    });

    test("Tab reaches search and more actions without panning the page", async ({ page }) => {
      await noHorizontalScroll(page);
      const skip = page.locator('a[href="#main-content"]');
      await expect(skip).not.toBeInViewport();
      await page.keyboard.press("Tab");
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "AstroPhysics" })).toBeFocused();
      await page.keyboard.press("Tab");
      const header = page.getByRole("banner");
      const search = header.getByRole("button", { name: language === "cs" ? "Hledat" : "Search", exact: true });
      await expect(search).toBeFocused();
      await expect(search).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Enter");
      const palette = page.getByRole("dialog");
      await expect(palette.getByRole("combobox")).toBeFocused();
      await fitsWidth(palette);
      await expect(palette.locator("kbd")).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Escape");
      await expect(search).toBeFocused();
      await page.keyboard.press("Tab");
      const locale = header.getByRole("button", { name: language === "cs" ? "Switch to English" : "Přepnout do češtiny" });
      await expect(locale).toBeFocused();
      await expect(locale).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Tab");
      const more = header.getByRole("button", { name: language === "cs" ? "Další akce" : "More actions" });
      await expect(more).toBeFocused();
      await expect(more).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Enter");
      const actions = header.getByRole("list");
      await expect(actions).toBeInViewport({ ratio: 1 });
      await expect(actions.getByRole("button").first()).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(actions.getByRole("button").last()).toBeFocused();
      await expect(actions.getByRole("tooltip")).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Escape");
      await expect(more).toBeFocused();
      expect(await page.evaluate(() => window.scrollX)).toBe(0);

      await page.keyboard.press("Enter");
      await expect(actions.getByRole("button").first()).toBeFocused();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await expect(page.getByTestId("dock-bar").getByRole("link").first()).toBeFocused();
      await expect(more).toHaveAttribute("aria-expanded", "false");
    });

    test("search shortcut and wider layout leave focus on a visible control", async ({ page }) => {
      const header = page.getByRole("banner");
      const more = header.getByRole("button", { name: language === "cs" ? "Další akce" : "More actions" });
      const firstAction = header.getByRole("list").getByRole("button").first();
      await more.press("Enter");
      await expect(firstAction).toBeFocused();
      await page.keyboard.press("Control+k");
      await expect(page.getByRole("dialog").getByRole("combobox")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(more).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(firstAction).toBeFocused();
      await page.setViewportSize({ width: 640, height: 660 });
      await expect(header.getByRole("button", { name: language === "cs" ? "Hledat" : "Search", exact: true })).toBeFocused();
      await page.setViewportSize({ width: 320, height: 660 });
      await expect(more).toHaveAttribute("aria-expanded", "false");
    });

    test("all dock and drawer labels fit, including the last keyboard destination", async ({ page }) => {
      const dock = page.getByTestId("dock-bar");
      await expect(dock).toBeInViewport({ ratio: 1 });
      const controls = dock.locator("a, button");
      await expect(controls).toHaveCount(5);
      await fitsWidth(controls);
      const opener = page.getByTestId("dock-opener");
      await opener.press("Enter");
      const sheet = page.getByTestId("menu-sheet");
      await expect(sheet.getByRole("button", { name: language === "cs" ? "Zavřít menu" : "Close menu" })).toBeFocused();
      const links = sheet.getByRole("link");
      await expect(links).toHaveCount(24);
      await fitsWidth(links);
      await expect(sheet.getByRole("link", { name: language === "cs" ? "Materiály" : "Materials" })).toHaveAttribute("href", "/materials");
      await fitsWidth(sheet.getByRole("navigation"));
      await page.keyboard.press("Shift+Tab");
      await expect(links.last()).toBeFocused();
      await expect(links.last()).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
      await page.setViewportSize({ width: 568, height: 320 });
      await page.keyboard.press("Enter");
      await expect(sheet.getByRole("button", { name: language === "cs" ? "Zavřít menu" : "Close menu" })).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(links.last()).toBeFocused();
      await expect(links.last()).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/install$/);
      await expect(page.getByRole("main")).toBeFocused();
      await noHorizontalScroll(page);
    });
  });
}
