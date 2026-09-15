import { test, expect } from "@playwright/test";

async function waitForApp(page: import("@playwright/test").Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#main-content [aria-label="Načítání stránky"]')).toHaveCount(0, { timeout: 15000 });
}

test("math: learn revealed formula card renders KaTeX HTML and MathML", async ({ page }) => {
  await waitForApp(page, "/learn");
  await page.getByRole("button", { name: /^Žebříček/ }).click();
  await page.getByRole("button", { name: "Ukázat odpověď" }).click();

  const formula = page.locator(".math-formula").first();
  await expect(formula.locator(".katex")).toBeVisible();
  await expect(formula.locator(".katex-mathml")).toBeAttached();
});

test("math: distance ladder renders block formulas with KaTeX MathML", async ({ page }) => {
  await waitForApp(page, "/ladder");

  const formulas = page.locator(".math-formula.math-formula--display");
  await expect(formulas.first()).toBeVisible();
  await expect(formulas.first().locator(".katex")).toBeVisible();
  await expect(formulas.first().locator(".katex-mathml")).toBeAttached();
  await expect(formulas).toHaveCount(5);
});

test("math: lab calculator formulas render as local block KaTeX formulas", async ({ page }) => {
  await waitForApp(page, "/lab");

  const formulas = page.locator(".math-formula.math-formula--display");
  await expect(formulas.first()).toBeVisible();
  await expect(formulas.first().locator(".katex")).toBeVisible();
  await expect(formulas.first().locator(".katex-mathml")).toBeAttached();
  await expect(formulas).toHaveCount(7);
});


test("math: lab authored relations outside calculators render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/lab");

  await page.getByRole("tab", { name: "Převodník" }).click();
  await expect(page.locator('[aria-label="AB magnituda relation"] .katex')).toBeVisible();
  await expect(page.locator('[aria-label="AB flux ratio relation"] .katex')).toBeVisible();

  await page.getByRole("tab", { name: "Černé těleso" }).click();
  await expect(page.locator('[aria-label="Planckův zákon černého tělesa"] .katex')).toBeVisible();
  await expect(page.locator('[aria-label="Planckova funkce"] .katex')).toBeVisible();
  await expect(page.locator('[aria-label="Wienův posun"] .katex')).toBeVisible();
});

test("math: visualization authored relations render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/viz");

  await expect(page.locator('[aria-label="Moment hybnosti L"] .katex')).toBeVisible();

  await page.getByRole("tab", { name: "Spektrum" }).click();
  await expect(page.locator('[aria-label="Wienův posun spektra"] .katex')).toBeVisible();
});

test("math: learn timeline equations render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/learn");
  await page.getByRole("tab", { name: "Osa" }).click();

  const timelineEquations = page.locator('[aria-label^="Rovnice časové osy:"]');
  await expect(timelineEquations).toHaveCount(4);
  await expect(timelineEquations.first().locator(".katex")).toBeVisible();
  await expect(timelineEquations.first().locator(".katex-mathml")).toBeAttached();
});

test("math: research markdown renders valid TeX and keeps malformed TeX readable", async ({ page }) => {
  await waitForApp(page, "/research");

  await page.getByPlaceholder("Název poznámky").fill("Math markdown coverage");
  await page.getByPlaceholder("Obsah poznámky...").fill(
    "Valid inline $E=mc^2$ and block $$\\lambda_{\\max}=\\frac{b}{T}$$. Bad $\\frac{1}{$. HTML <img src=x onerror=alert(1)>",
  );
  await page.getByRole("button", { name: "Uložit poznámku" }).click();
  await page.getByRole("button", { name: "Náhled Markdown" }).click();

  const preview = page.locator(".kh-preview");
  await expect(preview.locator(".katex")).toHaveCount(2);
  await expect(preview.locator(".katex-mathml").first()).toBeAttached();
  await expect(preview).toContainText("$\\frac{1}{$");
  await expect(preview.locator("img")).toHaveCount(0);
});


const CURRENT_ROUTES = [
  "/", "/studies", "/projects", "/research", "/tasks", "/resources",
  "/roadmap", "/lab", "/viz", "/ladder", "/learn", "/settings",
] as const;
const VIEWPORT_WIDTHS = [320, 360, 390, 768, 1024, 1280, 1440] as const;

type LayoutDefect = { selector: string; left: number; right: number; width: number };
type SmallButton = { label: string; width: number; height: number };

async function auditLayout(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const selectorFor = (element: Element) => {
      const id = element.id ? `#${CSS.escape(element.id)}` : "";
      if (id) return id;
      const classes = Array.from(element.classList).slice(0, 3).map((name) => `.${CSS.escape(name)}`).join("");
      return `${element.tagName.toLowerCase()}${classes}`;
    };
    const isVisible = (element: Element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      let current: Element | null = element;
      while (current) {
        const style = getComputedStyle(current);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
        current = current.parentElement;
      }
      return true;
    };
    const hasApprovedScroller = (element: Element) => {
      let ancestor = element.parentElement;
      while (ancestor && ancestor !== document.body && ancestor !== document.documentElement) {
        const overflowX = getComputedStyle(ancestor).overflowX;
        if ((overflowX === "auto" || overflowX === "scroll") && ancestor.scrollWidth > ancestor.clientWidth + 1) {
          const rect = ancestor.getBoundingClientRect();
          return rect.left >= -1 && rect.right <= viewportWidth + 1;
        }
        ancestor = ancestor.parentElement;
      }
      return false;
    };

    const overflow: LayoutDefect[] = [];
    for (const element of document.body.querySelectorAll("*:not(svg *)")) {
      if (!isVisible(element) || element.closest('[aria-hidden="true"], .katex-mathml')) continue;
      const rect = element.getBoundingClientRect();
      if ((rect.left < -1 || rect.right > viewportWidth + 1) && !hasApprovedScroller(element)) {
        overflow.push({ selector: selectorFor(element), left: rect.left, right: rect.right, width: rect.width });
      }
    }

    const smallButtons: SmallButton[] = [];
    for (const button of document.querySelectorAll("button")) {
      if (!isVisible(button)) continue;
      const rect = button.getBoundingClientRect();
      if (rect.width < 43.5 || rect.height < 43.5) {
        smallButtons.push({
          label: button.getAttribute("aria-label") || button.getAttribute("title") || button.textContent?.trim() || "button",
          width: rect.width,
          height: rect.height,
        });
      }
    }
    return { overflow, smallButtons };
  });
}

test.describe("layout: current 12-route responsive matrix", () => {
  for (const route of CURRENT_ROUTES) {
    test(`${route} has no page escape and keeps action targets at 44px`, async ({ page }) => {
      test.setTimeout(60_000);
      for (const width of VIEWPORT_WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await waitForApp(page, route);
        const result = await auditLayout(page);
        expect(result.overflow, `${route} @ ${width}px escaped descendants`).toEqual([]);
        expect(result.smallButtons, `${route} @ ${width}px undersized action buttons`).toEqual([]);
      }
    });
  }
});

test("button: shared nm-btn exposes physical, keyboard and reduced-motion states", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waitForApp(page, "/");
  const button = page.locator(".nm-btn:not(:disabled)").first();
  await expect(button).toBeVisible();

  const resting = await button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { boxShadow: style.boxShadow, transform: style.transform };
  });
  expect(resting.boxShadow).not.toBe("none");

  await button.focus();
  const focused = await button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focused.outlineStyle).not.toBe("none");
  expect(parseFloat(focused.outlineWidth)).toBeGreaterThan(0);

  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  const pressed = await button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { boxShadow: style.boxShadow, transform: style.transform };
  });
  await page.mouse.up();
  expect(pressed.transform).not.toBe(resting.transform);
  expect(pressed.boxShadow).not.toBe(resting.boxShadow);

  const reducedDuration = await button.evaluate((element) =>
    Math.max(...getComputedStyle(element).transitionDuration.split(",").map((value) => parseFloat(value) || 0)),
  );
  expect(reducedDuration).toBeLessThanOrEqual(0.1);
});


test("layout: spectral lines keeps a semantic desktop table and labelled mobile rows", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await waitForApp(page, "/lab");
  await page.getByRole("tab", { name: "Analýza dat" }).click();
  const table = page.getByRole("table");
  await expect(table).toBeVisible();
  await expect(table.locator("thead")).toBeAttached();
  await expect(table.locator("td[data-label]").first()).toBeVisible();
  expect((await auditLayout(page)).overflow).toEqual([]);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(table).toHaveCSS("display", "table");
  await expect(table.locator("thead")).toBeVisible();
});
