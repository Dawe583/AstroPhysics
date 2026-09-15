// DESIGN v2 overeni: kontrast AA + screenshoty light/dark (+ depth overlay).
import { chromium } from "playwright";

const APP_URL = "http://localhost:5173/";
const OUT = new URL("../design-v2-shots/", import.meta.url);

function toRgb(c) {
  c = c.trim();
  if (c.startsWith("#")) {
    let h = c.slice(1);
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return c.match(/[\d.]+/g).map(Number).slice(0, 3);
}
function lum(c) {
  const [r, g, b] = toRgb(c).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const l1 = lum(a), l2 = lum(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text().slice(0, 200)); });

await page.goto(APP_URL, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
try { await page.waitForSelector("main h1, main h2, main [role=\"group\"]", { timeout: 15000 }); } catch (e) { console.log("WARN: skutecny obsah se neobjevil, pokracuji"); }
await page.waitForTimeout(1200);

async function probe(theme) {
  return await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    const v = (n) => cs.getPropertyValue(n).trim();
    const probeEl = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const s = getComputedStyle(el);
      return { color: s.color, bg: s.backgroundColor };
    };
    return {
      text: body.color, bg: v("--nm-bg"), muted: v("--nm-muted"),
      surface: v("--nm-surface"), accent: v("--nm-accent"),
      h2: probeEl("h1, h2"), small: probeEl("p"), btn: probeEl("button"),
    };
  }).then((d) => ({ theme, ...d }));
}

const light = await probe("light");
await page.screenshot({ path: new URL("light.png", OUT).pathname, fullPage: false });

// dark rezim pres data-theme (ridi CSS promenne)
await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
await page.waitForTimeout(800);
const dark = await probe("dark");
await page.screenshot({ path: new URL("dark.png", OUT).pathname, fullPage: false });

// depth overlay
await page.evaluate(() => {
  try { localStorage.setItem("nm-show-depth", "1"); } catch {}
  document.documentElement.dataset.showDepth = "true";
});
await page.waitForTimeout(500);
await page.screenshot({ path: new URL("depth-overlay.png", OUT).pathname, fullPage: false });
const depthCount = await page.evaluate(() => document.querySelectorAll("[data-depth]").length);

function check(name, fg, bg, min = 4.5) {
  if (!fg || !bg || bg.includes("rgba(0, 0, 0, 0)") || bg === "rgba(0, 0, 0, 0)") return { name, skip: true };
  const r = ratio(fg, bg);
  return { name, ratio: +r.toFixed(2), pass: r >= min };
}

const rows = [];
for (const p of [light, dark]) {
  rows.push(check(`${p.theme}: text/bg`, p.text, p.bg));
  rows.push(check(`${p.theme}: muted/bg`, p.muted, p.bg));
  rows.push(check(`${p.theme}: accent/surface`, p.accent, p.surface, 3.0));
}
console.log(JSON.stringify({ rows, depthCount, errors: errors.slice(0, 10) }, null, 2));
await browser.close();
