// Deterministicky gate: svetle tonove tokeny musi splnit WCAG AA (4.5) na surface i vlastnim softu.
import { readFileSync } from "node:fs";

const root = new URL("../src/styles/", import.meta.url).pathname;
const tokens = readFileSync(root + "tokens.css", "utf8");
const hc = readFileSync(root + "high-contrast.css", "utf8");

const token = (css, name) => {
  const m = css.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!m) throw new Error(`token nenalezen: ${name}`);
  return m[1].trim();
};
const rgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const lum = ([r, g, b]) =>
  [r, g, b]
    .map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    })
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const over = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));

const surface = rgb(token(tokens, "--nm-surface"));
const pairs = [];
for (const name of ["--nm-orange", "--nm-red", "--nm-green"]) {
  const color = rgb(token(tokens, name));
  pairs.push([`${name} na surface`, contrast(color, surface)]);
  pairs.push([`${name} na vlastnim softu 16%`, contrast(color, over(color, 0.16, surface))]);
}
pairs.push(["HC orange na bile", contrast(rgb(token(hc, "--nm-orange")), [255, 255, 255])]);

let failed = 0;
for (const [label, ratio] of pairs) {
  const ok = ratio >= 4.5;
  if (!ok) failed++;
  console.log(`${ok ? "ok" : "FAIL"} ${label}: ${ratio.toFixed(2)} (pozadovano >= 4.50)`);
}
if (failed) process.exit(1);
