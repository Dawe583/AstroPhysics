import { Page, expect } from "@playwright/test";

export const ROUTES_13 = [
  "/", "/studies", "/projects", "/research", "/tasks", "/resources",
  "/roadmap", "/settings", "/lab", "/viz", "/dark-matter", "/compact-objects",
  "/ladder", "/learn", "/install",
];

export const NAV_LABELS_13 = [
  "Pozorování", "Laboratoř", "Vizualizace", "Temná hmota", "Kompaktní objekty", "Výzkum", "Učení",
  "Žebříček", "Studium", "Projekty", "Úkoly", "Zdroje", "Roadmapa",
  "Nastavení", "Instalace",
];
// human-readable (same, decoded)
export const NAV_LABELS_CZ = ["Pozorování","Laboratoř","Vizualizace","Temná hmota","Kompaktní objekty","Výzkum","Učení","Žebříček","Studium","Projekty","Úkoly","Zdroje","Roadmapa","Nastavení","Instalace"];

export async function collectConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  const pageErrors: string[] = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  return { errors, pageErrors };
}

export async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => {
    try {
      localStorage.setItem("astrophysics-theme", t);
      (document.documentElement as HTMLElement).dataset.theme = t;
    } catch { /* ignore */ }
  }, theme);
}

export function rectsOverlap(a: DOMRect, b: DOMRect): boolean {
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return x > 1 && y > 1;
}

export async function noHorizontalScroll(page: Page) {
  const v = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
  expect(v.sw, `horizontal scroll: scrollWidth=${v.sw} > innerWidth=${v.w}`).toBeLessThanOrEqual(v.w);
}
