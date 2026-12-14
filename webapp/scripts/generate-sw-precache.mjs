// Naplni dist/sw.js CORE precache seznamem (jen shell pro install) — offline PWA bez VitePWA pluginu.
// CORE (install eager): priority shell + entry JS/CSS assety z dist/index.html.
// DEFERRED (mimo SHELL): zbytek buildu — lazy route/panel chunky (vc. KaTeX JS/CSS
// a JSON dat v nich bundlovanych), vendor chunky dosazitelne jen pres lazy routy
// a woff2 fonty. Ty cachuje az runtime cache-first handler ve sw.js pri prvnim
// fetche — runtime cache drzi az 120 zaznamu mimo shell (plny tour merene
// ~65-90 zaznamu se vejde; nad 120 plati FIFO evikce) — a po prvni navsteve
// obslouzi offline.
import { readdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'fs';
import { createHash } from 'crypto';
import { join } from 'path';
import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const files = [];
const walk = (dir, base='') => {
  for (const e of readdirSync(join(dir, base), { withFileTypes: true })) {
    const rel = base + '/' + e.name;
    if (e.isDirectory()) { if (e.name === 'download') continue; walk(dir, rel); }
    else if (!/\.(map|DS_Store|woff|ttf)$/.test(e.name)) files.push(rel.replace(/\/\//, '/'));
  }
};
walk(dist);
files.sort();
// index.html + offline.html + manifest + PNG ikony vzdy prvni
const priority = ['/', '/index.html', '/offline.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png'];
// Entry JS/CSS programove z dist/index.html (script src + modulepreload + stylesheet
// href, vc. statickych vendor chunk entryho) — zadne hashe natvrdo; sorted + dedup.
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entryMatch = html.match(/<script\b[^>]*\btype\s*=\s*(["'])module\1[^>]*\bsrc\s*=\s*(["'])(\/[^"'\s>]+)\2/);
const entryScript = entryMatch ? entryMatch[3].split(/[?#]/)[0] : null;
const entryAssets = [...new Set([...html.matchAll(/(?:src|href)=["'](\/assets\/[^"'\s]+\.(?:js|css))(?:[?#][^"'\s]*)?["']/g)].map(m => m[1]))].sort();
const rest = entryAssets.filter(f => files.includes(f) && !priority.includes(f));
if (!entryScript) { console.error('SW precache: missing entry script tag (script type="module" src) in dist/index.html — refusing to generate a shell without the entry script'); process.exit(1); }
if (!rest.length) { console.error('SW precache: no entry assets found in dist/index.html — refusing to generate an empty shell'); process.exit(1); }
if (!rest.includes(entryScript)) { console.error('SW precache: entry script ' + entryScript + ' not in precache rest (missing file, .mjs/subpath entry, or format drift) — refusing to generate a shell without the entry script'); process.exit(1); }
const missing = entryAssets.filter(f => !files.includes(f));
if (missing.length) {
  console.error('SW precache: missing entry JS/CSS assets:', missing.join(', '));
  process.exit(1);
}
const shell = [...priority.filter(f => f === '/' || existsSync(join(dist, f.slice(1)))), ...rest];
let sw = readFileSync(join(dist, process.argv.includes('--check') ? '../public/sw.js' : 'sw.js'), 'utf8');
const needle = "self.__ASTROLAB_SHELL__ || ['/', '/index.html', '/manifest.webmanifest', '/offline.html']";
if (!sw.includes(needle)) { console.error('SW template needle not found'); process.exit(1); }
sw = sw.replace(needle, JSON.stringify(shell));
const build = (() => {
  const hash = createHash('sha256');
  for (const f of shell) {
    hash.update(f + '\0');
    if (f !== '/') hash.update(readFileSync(join(dist, f.slice(1))));
  }
  hash.update(sw);
  return hash.digest('hex').slice(0, 10);
})();
const cacheNeedle = "'astrolab-__BUILD__'";
if (!sw.includes(cacheNeedle)) { console.error('SW cache needle not found'); process.exit(1); }
sw = sw.replace(cacheNeedle, JSON.stringify(`astrolab-${build}`));
if (process.argv.includes('--check')) {
  const current = readFileSync(join(dist, 'sw.js'), 'utf8');
  if (current !== sw) { console.error('SW precache drift: dist/sw.js != regenerated (run npm run build)'); process.exit(1); }
  console.log('sw precache check ok:', shell.length, 'souboru, cache astrolab-' + build);
} else {
  const tmp = join(dist, 'sw.js.check-part');
  writeFileSync(tmp, sw);
  renameSync(tmp, join(dist, 'sw.js'));
  console.log('sw precache:', shell.length, 'souboru, cache astrolab-' + build);
}
