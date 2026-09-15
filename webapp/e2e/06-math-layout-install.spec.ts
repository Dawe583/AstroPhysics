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
type SmallTarget = { label: string; selector: string; width: number; height: number };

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
      let current: Element = element;
      let ancestor = element.parentElement;
      let fixedOutOfFlow = false;
      while (ancestor && ancestor !== document.body && ancestor !== document.documentElement) {
        if (getComputedStyle(current).position === "fixed") fixedOutOfFlow = true;
        const overflowX = getComputedStyle(ancestor).overflowX;
        if (["auto", "scroll", "hidden", "clip"].includes(overflowX)) {
          if (fixedOutOfFlow) return false;
          const approved = ancestor.matches('[data-local-scroll], .math-formula--display, .ap-table-scroll, .ap-charts');
          const rect = ancestor.getBoundingClientRect();
          return approved
            && (overflowX === "auto" || overflowX === "scroll")
            && ancestor.scrollWidth > ancestor.clientWidth + 1
            && rect.left >= -1
            && rect.right <= viewportWidth + 1;
        }
        current = ancestor;
        ancestor = ancestor.parentElement;
      }
      return false;
    };
    const isClippedByInBoundsSvgViewport = (element: Element) => {
      if (!(element instanceof SVGElement)) return false;
      let svg = element.parentElement?.closest("svg") ?? null;
      while (svg) {
        const overflowX = getComputedStyle(svg).overflowX;
        const rect = svg.getBoundingClientRect();
        const svgViewportFits = rect.left >= -1 && rect.right <= viewportWidth + 1;
        if (overflowX !== "visible" && (svgViewportFits || hasApprovedScroller(svg))) return true;
        svg = svg.parentElement?.closest("svg") ?? null;
      }
      return false;
    };

    const overflow: LayoutDefect[] = [];
    for (const element of document.body.querySelectorAll("*")) {
      if (!isVisible(element) || element.closest('.katex-mathml') || isClippedByInBoundsSvgViewport(element)) continue;
      const rect = element.getBoundingClientRect();
      if ((rect.left < -1 || rect.right > viewportWidth + 1) && !hasApprovedScroller(element)) {
        overflow.push({ selector: selectorFor(element), left: rect.left, right: rect.right, width: rect.width });
      }
    }

    const smallTargets: SmallTarget[] = [];
    const actionable = [
      "button", "a[href]:not([data-inline-link])", "input:not([type=hidden])", "select", "textarea",
      '[role="button"]', '[role="link"]', '[role="switch"]', '[role="checkbox"]',
    ].join(",");
    for (const control of document.querySelectorAll(actionable)) {
      if (!isVisible(control)) continue;
      const input = control instanceof HTMLInputElement ? control : null;
      const target = input && (input.type === "checkbox" || input.type === "radio")
        ? input.labels?.[0] ?? input
        : control;
      const rect = target.getBoundingClientRect();
      const textEntry = control instanceof HTMLTextAreaElement
        || (input !== null && ["text", "search", "email", "url", "tel", "password", "number", "date", "time", "datetime-local", "month", "week"].includes(input.type));
      if ((!textEntry && rect.width < 43.5) || rect.height < 43.5) {
        smallTargets.push({
          label: control.getAttribute("aria-label") || control.getAttribute("title") || control.textContent?.trim() || selectorFor(control),
          selector: selectorFor(control),
          width: rect.width,
          height: rect.height,
        });
      }
    }
    const nestedInteractive = Array.from(document.querySelectorAll(
      'a[href] button, button a[href], a[href] a[href], button button, [role="button"] button, button [role="button"]',
    )).map(selectorFor);
    return { overflow, smallTargets, nestedInteractive };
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
        expect(result.smallTargets, `${route} @ ${width}px undersized actionable targets`).toEqual([]);
        expect(result.nestedInteractive, `${route} @ ${width}px nested interactive elements`).toEqual([]);
      }
    });
  }
});

test("button: shared nm-btn proves normal, reduced, disabled and loading behavior", async ({ page }) => {
  await page.goto("/e2e/fixtures/neu-button.html", { waitUntil: "domcontentloaded" });
  const normal = page.getByRole("button", { name: "Normal action" });
  await expect(normal).toBeVisible();

  const resting = await normal.evaluate((element) => {
    const style = getComputedStyle(element);
    return { boxShadow: style.boxShadow, transform: style.transform, transitionDuration: style.transitionDuration };
  });
  expect(resting.boxShadow).not.toBe("none");
  expect(Math.max(...resting.transitionDuration.split(",").map((value) => parseFloat(value) || 0))).toBeGreaterThan(0);

  await normal.focus();
  await expect(normal).toBeFocused();
  const focused = await normal.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focused.outlineStyle).not.toBe("none");
  expect(parseFloat(focused.outlineWidth)).toBeGreaterThan(0);

  const box = await normal.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(200);
  const pressed = await normal.evaluate((element) => {
    const style = getComputedStyle(element);
    return { boxShadow: style.boxShadow, transform: style.transform };
  });
  await page.mouse.up();
  expect(pressed.transform).not.toBe(resting.transform);
  expect(pressed.boxShadow).not.toBe(resting.boxShadow);
  await expect(page.getByTestId("normal-count")).toHaveText("1");

  const disabled = page.getByRole("button", { name: "Disabled action" });
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveAttribute("aria-disabled", "true");
  const disabledStyle = await disabled.evaluate((element) => ({ opacity: Number(getComputedStyle(element).opacity), cursor: getComputedStyle(element).cursor }));
  expect(disabledStyle.opacity).toBeLessThan(1);
  expect(disabledStyle.cursor).toBe("not-allowed");
  await disabled.evaluate((element: HTMLButtonElement) => element.click());
  await expect(page.getByTestId("disabled-count")).toHaveText("0");

  const loading = page.getByRole("button", { name: /Loading action/ });
  await expect(loading).toBeDisabled();
  await expect(loading).toHaveAttribute("aria-busy", "true");
  await expect(loading.locator('[aria-hidden="true"]')).toBeVisible();
  const loadingStyle = await loading.evaluate((element) => ({ opacity: Number(getComputedStyle(element).opacity), cursor: getComputedStyle(element).cursor }));
  expect(loadingStyle.opacity).toBeLessThan(1);
  expect(loadingStyle.cursor).toBe("not-allowed");
  await loading.evaluate((element: HTMLButtonElement) => element.click());
  await expect(page.getByTestId("loading-count")).toHaveText("0");

  await page.emulateMedia({ reducedMotion: "reduce" });
  const reducedDuration = await normal.evaluate((element) =>
    Math.max(...getComputedStyle(element).transitionDuration.split(",").map((value) => parseFloat(value) || 0)),
  );
  expect(reducedDuration).toBe(0);
  const reducedResting = await normal.evaluate((element) => ({
    boxShadow: getComputedStyle(element).boxShadow,
    transform: getComputedStyle(element).transform,
  }));
  const reducedBox = await normal.boundingBox();
  expect(reducedBox).not.toBeNull();
  await page.mouse.move(reducedBox!.x + reducedBox!.width / 2, reducedBox!.y + reducedBox!.height / 2);
  await page.mouse.down();
  const reducedPressed = await normal.evaluate((element) => ({
    boxShadow: getComputedStyle(element).boxShadow,
    transform: getComputedStyle(element).transform,
  }));
  await page.mouse.up();
  expect(reducedPressed.boxShadow).not.toBe(reducedResting.boxShadow);
  expect(reducedPressed.transform).not.toBe(reducedResting.transform);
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


test("layout adversarial: detects visible SVG descendant escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await waitForApp(page, "/");
  await page.evaluate(() => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.id = "adversarial-svg";
    svg.setAttribute("width", "10");
    svg.setAttribute("height", "10");
    svg.style.cssText = "position:fixed;left:0;top:0;overflow:visible";
    const rect = document.createElementNS(ns, "rect");
    rect.id = "adversarial-svg-escape";
    rect.setAttribute("x", "300");
    rect.setAttribute("y", "0");
    rect.setAttribute("width", "100");
    rect.setAttribute("height", "10");
    svg.append(rect);
    document.body.append(svg);
  });

  const result = await auditLayout(page);
  expect(result.overflow.map((defect) => defect.selector)).toContain("#adversarial-svg-escape");
});

test("layout adversarial: marked scroller cannot exempt fixed escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await waitForApp(page, "/");
  await page.evaluate(() => {
    const scroller = document.createElement("div");
    scroller.dataset.localScroll = "true";
    scroller.style.cssText = "position:fixed;left:0;top:20px;width:100px;height:40px;overflow-x:auto";
    const wide = document.createElement("div");
    wide.style.cssText = "width:500px;height:1px";
    const fixed = document.createElement("div");
    fixed.id = "adversarial-fixed-escape";
    fixed.style.cssText = "position:fixed;left:280px;top:20px;width:100px;height:20px";
    scroller.append(wide, fixed);
    document.body.append(scroller);
  });

  const result = await auditLayout(page);
  expect(result.overflow.map((defect) => defect.selector)).toContain("#adversarial-fixed-escape");
});
