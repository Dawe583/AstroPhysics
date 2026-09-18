import { chromium } from "playwright";
const BASE = "http://localhost:4173";
const browser = await chromium.launch();
for (const theme of ["light","dark"]) {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.goto(BASE + "/tasks", { waitUntil: "networkidle", timeout: 30000 }).catch(()=>{});
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await page.waitForTimeout(500);
  // otevri sheet (dock menu) + paletu soucasne
  const opener = page.getByTestId("dock-opener");
  if (await opener.count()) await opener.click();
  await page.waitForTimeout(400);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("open-command-palette")));
  await page.waitForTimeout(500);
  const res = await page.evaluate(() => {
    // const _layers = ["header", "[data-testid='dock-bar']", "#mobile-menu-sheet",
      "[data-depth='scrim]"].map(s => [...document.querySelectorAll(s)]).flat();
    // const _boxes = layers.map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
    let under = 0;
    for (const p of document.querySelectorAll("main p, main h1, main h2, main h3, main span, main button")) {
      const b = p.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight || b.height === 0) continue;
      const cx = Math.min(Math.max((b.left+b.right)/2,0),innerWidth-1), cy = Math.min(Math.max((b.top+b.bottom)/2,0),innerHeight-1);
      const el = document.elementFromPoint(cx, cy);
      if (!el) continue;
      // text pod vrstvou = elementFromPoint patri vrstve, ale stred patri main textu
      const inLayer = el.closest("header, [data-testid='dock-bar'], #mobile-menu-sheet, [role='dialog']");
      const inMain = p.closest("main");
      if (inLayer && inMain && !el.closest("main")) under++;
    }
    return { under, sheetOpen: !!document.querySelector("#mobile-menu-sheet"),
      paletteOpen: document.body.textContent.includes("Hledat akce") };
  });
  console.log(theme, JSON.stringify(res));
  await page.screenshot({ path: `scripts/shots/overlap-${theme}-360.png` });
  await page.close();
}
await browser.close();
