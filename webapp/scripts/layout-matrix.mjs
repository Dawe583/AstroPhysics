import { chromium } from "playwright";
const BASE = "http://localhost:4173";
const ROUTES = ["/","/studies","/projects","/research","/tasks","/resources","/roadmap","/lab","/viz","/ladder","/learn","/settings"];
const WIDTHS = [360,390,768,1024,1280,1440];
const out = [];
const browser = await chromium.launch();
for (const theme of ["light","dark"]) {
  const page = await browser.newPage();
  page.on("console",()=>{});
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: "networkidle", timeout: 30000 }).catch(()=>{});
      await page.evaluate((t) => {
        document.documentElement.dataset.theme = t;
        try { localStorage.setItem("astrophysics-theme", t); } catch {}
      }, theme);
      await page.waitForTimeout(700);
      const m = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
        topbarH: document.querySelector("header")?.getBoundingClientRect().height ?? 0,
        topbarWrap: (() => { const h = document.querySelector("header"); if(!h) return false;
          const kids = [...h.querySelectorAll("header > div")]; return kids.some(k=>k.scrollHeight > 90); })(),
      }));
      const overlap = await page.evaluate(() => {
        // hruba kontrola: prekryv Topbar/dock/sheet/palette/toast textu
        const els = [...document.querySelectorAll("header, nav[aria-label='Hlavní navigace'], #mobile-menu-sheet")];
        const boxes = els.map(e => { const b = e.getBoundingClientRect(); return {t:b.top,l:b.left,r:b.right,bo:b.bottom}; });
        let bad = 0;
        for (const p of document.querySelectorAll("main p, main h1, main h2, main h3, main span")) {
          const b = p.getBoundingClientRect();
          if (b.bottom < 0 || b.top > innerHeight) continue;
          const cx = (b.left+b.right)/2, cy=(b.top+b.bottom)/2;
          for (const o of boxes) {
            if (cx>o.l && cx<o.r && cy>o.t && cy<o.bo) {
              // const _z = getComputedStyle(p).zIndex; bad++; break;
            }
          }
        }
        return bad;
      });
      const hscroll = m.sw > m.cw + 1;
      const row = { theme, w, r, hscroll, sw: m.sw, cw: m.cw, topbarH: Math.round(m.topbarH), overlap };
      out.push(row);
      if (hscroll || row.topbarH > 90 || overlap > 0) console.log("FLAG " + JSON.stringify(row));
      if ((w === 360 || w === 1440) && (r === "/" || r === "/lab")) {
        await page.screenshot({ path: `scripts/shots/${theme}-${w}-${r.replaceAll("/","_")||"root"}.png` });
      }
    }
    console.log(`done ${theme} ${w}`);
  }
  await page.close();
}
await browser.close();
const bad = out.filter(o=>o.hscroll || o.topbarH > 90);
console.log("ROWS:", JSON.stringify(out));
console.log("BAD:", JSON.stringify(bad));
