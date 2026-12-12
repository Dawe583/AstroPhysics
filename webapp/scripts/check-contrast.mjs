// WCAG AA text and non-text checks for the paper and graphite palettes.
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
const alpha = (name) => {
  const match = token(tokens, name).match(/(\d+)%\s*,\s*transparent/);
  if (!match) throw new Error(`Missing color-mix opacity in ${name}`);
  return Number(match[1]) / 100;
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

const pairs = [];
for (const [theme, selector] of [["paper", /:root\s*\{([^}]*)\}/], ["graphite", /\[data-theme="dark"\]\s*\{([^}]*)\}/]]) {
  const block = tokens.match(selector)[1];
  const get = name => rgb(token(block, name));
  const surfaces = ["--nm-bg", "--nm-surface", "--nm-surface-2", "--plate"];
  const colors = ["--nm-text", "--nm-muted", "--nm-accent", "--nm-accent-strong", "--nm-green", "--nm-orange", "--nm-red", "--nm-blue", "--nm-violet", "--trace"];
  for (const surface of surfaces) {
    for (const name of colors) {
      pairs.push([`${name} ${theme} on ${surface}`, contrast(get(name), get(surface)), 4.5]);
    }
    const ring = over(get("--nm-accent"), alpha("--nm-ring"), get(surface));
    pairs.push([`ring ${theme} on ${surface}`, contrast(ring, get(surface)), 3]);
  }
  for (const tone of ["accent", "green", "orange", "red", "blue", "violet"]) {
    const color = get(`--nm-${tone}`);
    const opacity = alpha(tone === "accent" ? "--nm-accent-soft" : `--nm-tone-${tone}-soft`);
    // Also cover the historical 16% tint used in local card styles.
    for (const a of [opacity, 0.16]) {
      pairs.push([`${tone} ${theme} on tint ${a}`, contrast(color, over(color, a, get("--nm-surface"))), 4.5]);
    }
  }
}
pairs.push(["HC orange on white", contrast(rgb(token(hc, "--nm-orange")), [255, 255, 255]), 4.5]);

let failed = 0;
for (const [label, ratio, required] of pairs) {
  const ok = ratio >= required;
  if (!ok) failed++;
  console.log(`${ok ? "ok" : "FAIL"} ${label}: ${ratio.toFixed(2)} (pozadovano >= ${required.toFixed(2)})`);
}
if (failed) process.exit(1);
