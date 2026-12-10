// Odstran z dist CSS ttf alternativu v @font-face src seznamech a smaz dist/assets/*.ttf.
// Kazdy face ma woff2 jako prvni zdroj a woff jako druhou; ttf je posledni fallback
// (jen KaTeX), ktery prohlizece s woff2 nikdy nestahuji. Data URI (inline woff2)
// regex nikdy nezasahne — cilli jen na ,url(/assets/<name>.ttf)format("truetype").
import { readdirSync, readFileSync, writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';
const dist = new URL('../dist/', import.meta.url).pathname;
const assets = join(dist, 'assets');
const ttfAlt = /,url\(\/assets\/[^)]+\.ttf\)format\("truetype"\)/g;
let removed = 0;
const cssFiles = readdirSync(assets).filter(f => f.endsWith('.css'));
const stripped = cssFiles.map(f => {
  const css = readFileSync(join(assets, f), 'utf8');
  const count = (css.match(ttfAlt) || []).length;
  removed += count;
  return [f, count ? css.replace(ttfAlt, '') : css];
});
if (stripped.some(([, css]) => css.includes('.ttf'))) { console.error('ttf reference zustala v CSS po stripu'); process.exit(1); }
for (const [f, css] of stripped) if (css !== readFileSync(join(assets, f), 'utf8')) writeFileSync(join(assets, f), css);
const ttfFiles = readdirSync(assets).filter(f => f.endsWith('.ttf'));
for (const f of ttfFiles) unlinkSync(join(assets, f));
console.log('strip font fallbacks:', removed, 'ttf ref odstraneno,', ttfFiles.length, 'ttf souboru smazano');
