// Deterministicky gate: tonove tokeny (light + dark/void) musi splnit WCAG AA na surface i vlastnim softu; ring jako netextovy indikator >= 3.
import { readFileSync } from "node:fs";

const root = new URL("../src/styles/", import.meta.url).pathname;
const tokens = readFileSync(root + "tokens.css", "utf8");
const hc = readFileSync(root + "high-contrast.css", "utf8");
const voidCss = readFileSync(root + "void.css", "utf8");

const token = (css, name) => {
  const m = css.match(new RegExp(`${name}:\\s*([^;]+);`));
  if (!m) throw new Error(`token nenalezen: ${name}`);
  return m[1].trim();
};
const rgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const rgba = (value) => {
  const m = value.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
  if (!m) throw new Error(`rgba nenalezen: ${value}`);
  return [[+m[1], +m[2], +m[3]], +m[4]];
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
  pairs.push([`${name} na surface`, contrast(color, surface), 4.5]);
  pairs.push([`${name} na vlastnim softu 16%`, contrast(color, over(color, 0.16, surface)), 4.5]);
}
pairs.push(["HC orange na bile", contrast(rgb(token(hc, "--nm-orange")), [255, 255, 255]), 4.5]);

const darkBlock = voidCss.match(/\[data-theme="dark"\]\s*\{([^}]*)\}/)[1];
const darkSurface = rgb(token(darkBlock, "--nm-surface"));
const darkSurfaces = ["--nm-bg", "--nm-surface", "--nm-surface-2"].map((name) => [name, rgb(token(darkBlock, name))]);
for (const name of ["--nm-text", "--nm-muted", "--nm-accent", "--nm-accent-strong", "--nm-green", "--nm-orange", "--nm-red"]) {
  const color = rgb(token(darkBlock, name));
  for (const [surfaceName, darkBg] of darkSurfaces) pairs.push([`${name} dark na ${surfaceName}`, contrast(color, darkBg), 4.5]);
}
for (const [name, softName] of [["--nm-accent", "--nm-accent-soft"], ["--nm-green", "--nm-tone-green-soft"], ["--nm-orange", "--nm-tone-orange-soft"], ["--nm-red", "--nm-tone-red-soft"]]) {
  const color = rgb(token(darkBlock, name));
  const [, alpha] = rgba(token(darkBlock, softName));
  pairs.push([`${name} dark na vlastnim softu ${alpha}`, contrast(color, over(color, alpha, darkSurface)), 4.5]);
}
const [ringColor, ringAlpha] = rgba(token(darkBlock, "--nm-ring"));
for (const [surfaceName, darkBg] of darkSurfaces) pairs.push([`--nm-ring dark na ${surfaceName} (netext)`, contrast(over(ringColor, ringAlpha, darkBg), darkBg), 3]);

let failed = 0;
for (const [label, ratio, required] of pairs) {
  const ok = ratio >= required;
  if (!ok) failed++;
  console.log(`${ok ? "ok" : "FAIL"} ${label}: ${ratio.toFixed(2)} (pozadovano >= ${required.toFixed(2)})`);
}
if (failed) process.exit(1);
