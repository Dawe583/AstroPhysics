import { test } from "./fixtures";
import type { Page } from "./fixtures";

test.use({ serviceWorkers: "block" });

const WIDTHS = [320, 360, 390, 768, 1024, 1440];

const ROUTES: [string, string][] = [
  ["observatory", "/"],
  ["systems", "/systems"],
  ["gw", "/gw"],
  ["atlas", "/learn?tab=atlas"],
];

async function settle(page: Page): Promise<void> {
  await page.waitForLoadState("domcontentloaded");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 25));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(350);
  await page.evaluate(() => document.fonts.ready);
}

function probeInPage() {
  const vw = window.innerWidth;
  const out = {
    docOverflow: document.documentElement.scrollWidth - vw,
    bodyOverflow: document.body.scrollWidth - document.body.clientWidth,
    docH: document.documentElement.scrollHeight,
    offenders: [] as Record<string, unknown>[],
    clipped: [] as Record<string, unknown>[],
    katex: [] as Record<string, unknown>[],
  };
  const seen = new Set<string>();
  for (const el of Array.from(document.querySelectorAll("body *"))) {
    if (el.closest(".ap-table-scroll, .math-formula--display, .sr-only, [aria-hidden='true'], .katex-mathml")) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cls = typeof el.className === "string" ? el.className : (el as SVGElement).className.baseVal || "";
    const key = el.tagName + "|" + cls + "|" + Math.round(r.width);
    if (seen.has(key)) continue;
    const overX = el.scrollWidth - el.clientWidth;
    const spillR = r.right - vw;
    const spillL = -r.left;
    const intentional = /(auto|scroll)/.test(cs.overflowX);
    if (!intentional && (spillR > 1 || spillL > 1 || overX > 2)) {
      seen.add(key);
      out.offenders.push({
        tag: el.tagName.toLowerCase(), cls: cls.slice(0, 100), text: (el.textContent || "").trim().slice(0, 45),
        sw: el.scrollWidth, cw: el.clientWidth, right: Math.round(r.right), left: Math.round(r.left), w: Math.round(r.width),
        ox: cs.overflowX, ws: cs.whiteSpace,
      });
    }
    if (!intentional && /(hidden|clip)/.test(cs.overflowX) && overX > 2 && cs.textOverflow !== "ellipsis" && (el.textContent || "").trim()) {
      seen.add(key);
      out.clipped.push({ tag: el.tagName.toLowerCase(), cls: cls.slice(0, 90), sw: el.scrollWidth, cw: el.clientWidth, text: (el.textContent || "").trim().slice(0, 40) });
    }
    if (el.closest(".katex") && !el.classList.contains("katex") && !el.closest(".katex-html, .katex-mathml")) continue;
    if (el.classList.contains("katex")) {
      const pr = el.parentElement?.getBoundingClientRect();
      if (pr && r.width > pr.width + 2 && !el.closest(".ap-table-scroll, .math-formula--display")) {
        seen.add(key);
        out.katex.push({ sw: Math.round(r.width), pw: Math.round(pr.width), right: Math.round(r.right), vw });
      }
    }
  }
  out.offenders = out.offenders.slice(0, 25);
  out.clipped = out.clipped.slice(0, 15);
  out.katex = out.katex.slice(0, 15);
  return out;
}

async function runRoutes(page: Page, theme: "dark" | "light", widths: number[]): Promise<void> {
  await page.addInitScript((th) => localStorage.setItem("astrophysics-theme", th), theme);
  for (const [name, path] of ROUTES) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await settle(page);
      const res = await page.evaluate(probeInPage);
      console.log(`PROBE ${JSON.stringify({ theme, route: name, width, ...res })}`);
    }
  }
}

test("probe routes dark", async ({ page }) => {
  test.setTimeout(900_000);
  await runRoutes(page, "dark", WIDTHS);
});

test("probe routes light", async ({ page }) => {
  test.setTimeout(900_000);
  await runRoutes(page, "light", [320, 390]);
});

test("probe viz tabs", async ({ page }) => {
  test.setTimeout(900_000);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/viz", { waitUntil: "domcontentloaded" });
    await settle(page);
    for (const tabId of ["orbits", "hr", "lc", "spec", "cosmo", "studio"]) {
      await page.locator(`#viz-tab-${tabId}`).click();
      await page.waitForTimeout(500);
      await page.evaluate(async () => {
        const h = document.documentElement.scrollHeight;
        for (let y = 0; y < h; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 20));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(250);
      const res = await page.evaluate(probeInPage);
      console.log(`PROBE ${JSON.stringify({ route: `viz-${tabId}`, width, ...res })}`);
    }
  }
});
