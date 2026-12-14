import { test, expect } from "./fixtures";
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const DMG_URL = "https://github.com/Dawe583/AstroPhysics/releases/latest/download/AstroLab-macOS.dmg";
const WEBAPP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function openNeuButtonFixture() {
  const fixtureServer = await createServer({
    configFile: path.join(WEBAPP_ROOT, "vite.config.ts"),
    server: {
      host: "127.0.0.1",
      port: 0,
      strictPort: false,
      fs: { allow: [WEBAPP_ROOT, realpathSync(path.join(WEBAPP_ROOT, "node_modules"))] },
    },
  });
  await fixtureServer.listen();
  const address = fixtureServer.httpServer?.address();
  if (!address || typeof address === "string") {
    await fixtureServer.close();
    throw new Error("NeuButton test fixture server did not bind to a local port");
  }
  return {
    fixtureServer,
    fixtureUrl: `http://127.0.0.1:${address.port}/e2e/fixtures/neu-button.html`,
  };
}

async function waitForApp(page: import("@playwright/test").Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#main-content [aria-label="Načítání stránky"]')).toHaveCount(0, { timeout: 15000 });
}

async function platformValue(page: import("@playwright/test").Page, label: string) {
  return page.locator("dl > div").filter({ hasText: label }).locator("dd");
}

async function dispatchBeforeInstallPrompt(page: import("@playwright/test").Page, outcome: "accepted" | "dismissed") {
  await page.evaluate((choiceOutcome) => {
    const event = new Event("beforeinstallprompt", { cancelable: true }) as Event & {
      prompt: () => Promise<{ outcome: string; platform: string }>;
      userChoice: Promise<{ outcome: string; platform: string }>;
    };
    event.prompt = async () => {
      (window as typeof window & { __astrolabPromptCalled?: string }).__astrolabPromptCalled = choiceOutcome;
      return { outcome: choiceOutcome, platform: "web" };
    };
    event.userChoice = Promise.resolve({ outcome: choiceOutcome, platform: "web" });
    window.dispatchEvent(event);
  }, outcome);
}

test("math: science pages render readable equations at mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await waitForApp(page, "/systems");
  const firstHeaderMath = page.locator("thead th .math-formula").first();
  await expect(firstHeaderMath.locator(".katex-mathml")).toBeAttached();
  await expect(firstHeaderMath).toHaveCSS("text-transform", "none");
  await expect(firstHeaderMath.locator(".katex-html")).not.toContainText("mathrm");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await waitForApp(page, "/learn?tab=atlas");
  await expect(page.getByRole("heading", { name: /horizont není stín/ })).toBeVisible();
  const formulas = page.locator(".math-formula--display .katex-mathml");
  await expect(formulas).toHaveCount(3);
  await page.getByText("Příklad: kolikrát je stín větší než horizont?").click();
  await expect(page.getByText(/Skutečný jasný prstenec/)).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("math: transit depth explanation renders its formula", async ({ page }) => {
  await waitForApp(page, "/");
  await page.getByText("Jak ze světelné křivky odhadneme poloměr planety?").click();
  const formula = page.getByRole("region", { name: "Tranzitní hloubka a poměr poloměrů" });
  await expect(formula.locator(".katex-mathml")).toBeAttached();
  await expect(formula.locator(".katex-error")).toHaveCount(0);
  await expect(formula.locator("annotation")).toContainText(String.raw`\frac{F_{\rm in}}`);
});

test("observatory: reading-lead heading and atlas link navigate to the atlas tab", async ({ page }) => {
  await waitForApp(page, "/");
  await expect(page.getByRole("heading", { name: "V katalogovém čase tranzit nevidíme." })).toBeVisible();
  // Label/text only for the epoch-scan figure — no pixel-content assertion.
  await expect(page.getByRole("heading", { name: "Sken epochy tranzitu" })).toBeVisible();

  const atlasLink = page.getByRole("link", { name: /Otevřít vědecký atlas/ });
  await expect(atlasLink).toHaveAttribute("href", "/learn?tab=atlas");
  await atlasLink.click();
  await expect(page).toHaveURL(/\/learn\?tab=atlas$/);
  await expect(page.getByRole("heading", { name: /horizont není stín/ })).toBeVisible();
});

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
  await expect(formulas).toHaveCount(9);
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

  const panel = page.locator("#lab-panel-spektrum");
  const temp = panel.getByRole("slider", { name: "Teplota [K]", exact: true });
  const reader = panel.getByRole("slider", { name: "Vzorek záření", exact: true });
  await expect(temp).toHaveValue("5772");
  for (const [key, kelvin, peak] of [["", 5772, 502], ["Home", 500, 5796], ["End", 40000, 72]] as const) {
    if (key) await temp.press(key);
    await expect(panel.getByRole("img", { name: new RegExp("Graf Planckovy křivky.*" + kelvin + ".*" + peak) })).toBeVisible();
    await expect(panel.locator(".lab-wien")).toHaveCount(kelvin === 500 ? 0 : 1);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 880 });
      const ticks = panel.locator(".lab-tick-x:visible");
      await expect(ticks.first()).toHaveText("50");
      await expect(ticks.last()).toHaveText("5000");
      const bounds = await ticks.evaluateAll(nodes => nodes.map(n => {
        const { left, right } = n.getBoundingClientRect();
        return [left, right];
      }));
      expect(bounds.length).toBeGreaterThanOrEqual(3);
      for (let i = 0; i < bounds.length; i++) {
        expect(bounds[i][0]).toBeGreaterThan(i ? bounds[i - 1][1] : 0);
        expect(bounds[i][1]).toBeLessThanOrEqual(width);
      }
    }
    await reader.press("Home");
    await expect(reader).toHaveAttribute("aria-valuetext", /1 \/ 120.*50 nm.*W·sr⁻¹·m⁻³/);
    await reader.press("End");
    await expect(reader).toHaveAttribute("aria-valuetext", /120 \/ 120.*5000 nm/);
  }
  await panel.locator("summary").click();
  await expect(panel.getByRole("table", { name: /Planckova křivka/ })).toBeVisible();
  await expect(panel.locator("tbody tr")).toHaveCount(120);
  const active = panel.locator("tr[aria-current]");
  const currentRowIsInView = () => active.evaluate(el => {
    const port = el.closest(".ap-table-scroll")!.getBoundingClientRect();
    const row = el.getBoundingClientRect();
    const header = el.closest("table")!.querySelector("thead")!.getBoundingClientRect();
    return row.top >= port.top + header.height - 1 && row.bottom <= port.bottom + 1;
  });
  await expect.poll(currentRowIsInView).toBe(true);
  await reader.press("Home");
  await expect.poll(currentRowIsInView).toBe(true);
  await expect(active.locator("th")).toHaveText("1");
  const follow = panel.getByRole("button", { name: "Sledovat maximum" });
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await follow.click();
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect.poll(currentRowIsInView).toBe(true);
  await expect(panel.locator(".lab-probe")).toHaveJSProperty("offsetLeft", await panel.locator(".lab-wien").evaluate(n => (n as HTMLElement).offsetLeft));
});

test("math: visualization authored relations render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/viz");

  await expect(page.locator('[aria-label="Moment hybnosti L"] .katex')).toBeVisible();

  await page.getByRole("tab", { name: "Spektrum" }).click();
  await expect(page.locator('[aria-label="Wienův posun spektra"] .katex')).toBeVisible();
});

test("math: learn timeline equations render with KaTeX", async ({ page }) => {
  await waitForApp(page, "/learn");
  await page.getByRole("tab", { name: "Časová osa" }).click();

  const timelineEquations = page.locator('[aria-label^="Rovnice časové osy:"]');
  await expect(timelineEquations.first()).toBeVisible();
  await expect(timelineEquations.first().locator(".katex")).toBeVisible();
  await expect(timelineEquations.first().locator(".katex-mathml")).toBeAttached();
});

test("math: research markdown renders valid TeX and keeps malformed TeX readable", async ({ page }) => {
  await waitForApp(page, "/research");

  await page.getByPlaceholder("Název poznámky").fill("Math markdown coverage");
  await page.getByPlaceholder("Obsah poznámky…").fill(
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


test.describe("install", () => {
  test("iPhone Safari shows permanent Add to Home Screen PWA guide", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "userAgent", {
        value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        configurable: true,
      });
      Object.defineProperty(navigator, "platform", { value: "iPhone", configurable: true });
    });

    await waitForApp(page, "/install");
    await expect(page.locator("#main-content h1").first()).toHaveText(/Instalace AstroLab/);
    await expect(page.getByText(/permanentní Safari PWA/i)).toBeVisible();
    await expect(page.getByRole("region", { name: /permanentní Safari PWA/i }).getByRole("listitem")).toHaveCount(4);
    await expect(page.getByText(/Sdílet/)).toBeVisible();
    await expect(page.getByText(/Přidat na plochu/)).toBeVisible();
    await expect(page.getByText(/nativní Swift|automatick/i)).toHaveCount(0);
  });

  test("standalone display mode shows installed confirmation", async ({ page }) => {
    await page.addInitScript(() => {
      const realMatchMedia = window.matchMedia.bind(window);
      window.matchMedia = (query: string) => {
        if (query === "(display-mode: standalone)") {
          return {
            matches: true,
            media: query,
            onchange: null,
            addListener: () => undefined,
            removeListener: () => undefined,
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
            dispatchEvent: () => false,
          } as MediaQueryList;
        }
        return realMatchMedia(query);
      };
    });

    await waitForApp(page, "/install");
    await expect(page.getByText(/AstroLab je nainstalovaný/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Nainstalovat AstroLab/i })).toHaveCount(0);
  });

  test("no capability row overclaims from the onbeforeinstallprompt property", async ({ page }) => {
    await page.addInitScript(() => {
      window.onbeforeinstallprompt = null;
    });

    await waitForApp(page, "/install");
    await expect(await platformValue(page, "Prompt připraven")).toHaveText("ne");
    await expect(page.getByText("Prompt podporován")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Nainstalovat AstroLab/i })).toHaveCount(0);
  });

  test("unsupported Firefox-like browser and Safari report no prompt support", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "userAgent", {
        value: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.0; rv:121.0) Gecko/20100101 Firefox/121.0",
        configurable: true,
      });
      Object.defineProperty(navigator, "platform", { value: "MacIntel", configurable: true });
      Object.defineProperty(window, "onbeforeinstallprompt", { value: undefined, configurable: true });
    });

    await waitForApp(page, "/install");
    await expect(await platformValue(page, "Safari")).toHaveText("ne");

    await page.addInitScript(() => {
      Object.defineProperty(navigator, "userAgent", {
        value: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
        configurable: true,
      });
      Object.defineProperty(navigator, "platform", { value: "MacIntel", configurable: true });
      Object.defineProperty(window, "onbeforeinstallprompt", { value: undefined, configurable: true });
    });
    await waitForApp(page, "/install");
    await expect(await platformValue(page, "Safari")).toHaveText("ano");
  });

  test("beforeinstallprompt accepted feedback remains in live status after prompt clears", async ({ page }) => {
    await waitForApp(page, "/install");
    await dispatchBeforeInstallPrompt(page, "accepted");

    const installButton = page.getByRole("button", { name: /Nainstalovat AstroLab/i });
    await expect(installButton).toBeVisible();
    await installButton.click();
    await expect.poll(() => page.evaluate(() => (window as typeof window & { __astrolabPromptCalled?: string }).__astrolabPromptCalled)).toBe("accepted");
    await expect(await platformValue(page, "Prompt připraven")).toHaveText("ne");
    await expect(page.getByTestId("install-prompt-status")).toHaveAttribute("role", "status");
    await expect(page.getByTestId("install-prompt-status")).toContainText("Instalace byla potvrzena.");
  });

  test("beforeinstallprompt dismissed feedback remains in live status after prompt clears", async ({ page }) => {
    await waitForApp(page, "/install");
    await dispatchBeforeInstallPrompt(page, "dismissed");

    const installButton = page.getByRole("button", { name: /Nainstalovat AstroLab/i });
    await expect(installButton).toBeVisible();
    await installButton.click();
    await expect.poll(() => page.evaluate(() => (window as typeof window & { __astrolabPromptCalled?: string }).__astrolabPromptCalled)).toBe("dismissed");
    await expect(await platformValue(page, "Prompt připraven")).toHaveText("ne");
    await expect(page.getByTestId("install-prompt-status")).toHaveAttribute("role", "status");
    await expect(page.getByTestId("install-prompt-status")).toContainText("Instalace zůstala na později.");
  });

  test("published DMG exposes the verified live download anchor", async ({ page }) => {
    await waitForApp(page, "/install");
    const options = page.getByRole("navigation", { name: "Možnosti instalace" });
    await options.getByRole("link", { name: "macOS DMG" }).press("Enter");
    await expect(page.getByRole("heading", { name: "macOS DMG" })).toBeFocused();
    await page.keyboard.press("Tab");
    const dmgLink = page.locator(`a[href="${DMG_URL}"]`);
    await expect(dmgLink).toBeFocused();
    await expect(dmgLink).toHaveAccessibleDescription(/Gatekeeper/);
    await expect(dmgLink).toHaveCount(1);
    await expect(dmgLink).toBeVisible();
    await expect(page.getByRole("button", { name: /AstroLab-macOS\.dmg čeká na publikaci/i })).toHaveCount(0);
    await expect(page.getByText(/DMG zatím není publikovaný/i)).toHaveCount(0);
    await expect(page.getByText(/Ověřená adresa/)).toHaveCount(0);
    await expect(page.getByText("David2398")).toHaveCount(0);

    const legacyHtml = readFileSync(fileURLToPath(new URL("../../download/index.html", import.meta.url)), "utf8");
    expect(legacyHtml).toContain("https://astro-physics.vercel.app/install");
    expect(legacyHtml).toContain("https://github.com/Dawe583/AstroPhysics");
    expect(legacyHtml).not.toContain("David2398");
  });

  test("install page heading order starts with a single h1 before panel h2 headings", async ({ page }) => {
    await waitForApp(page, "/install");
    const headings = await page.locator("#main-content h1, #main-content h2, #main-content h3").evaluateAll((els) =>
      els.map((el) => ({ tag: el.tagName, text: el.textContent?.trim() })),
    );
    expect(headings[0]).toEqual({ tag: "H1", text: "Instalace AstroLab" });
    expect(headings.filter((heading) => heading.tag === "H1")).toHaveLength(1);
    expect(headings.slice(1).every((heading) => heading.tag !== "H1")).toBe(true);
  });
});


const CURRENT_ROUTES = [
  "/", "/studies", "/projects", "/research", "/tasks", "/resources",
  "/roadmap", "/lab", "/viz", "/ladder", "/learn", "/settings", "/install",
  "/systems", "/gw", "/prehled", "/research?tab=nicer", "/lab?tab=star", "/missing",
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
          const approved = ancestor.matches('[data-local-scroll], [role="tablist"], .math-formula--display, .ap-table-scroll, .ap-charts');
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

test.describe("layout: 16 routes, fallback and instruments responsive matrix", () => {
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
  const { fixtureServer, fixtureUrl } = await openNeuButtonFixture();
  try {
    // This test-only source fixture is served by an ephemeral Vite server;
    // it stays out of production assets while rendering the real NeuButton.
    await page.goto(fixtureUrl, { waitUntil: "domcontentloaded" });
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
  } finally {
    await fixtureServer.close();
  }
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
