// Naplni dist/sw.js kompletnim precache seznamem (vsechny build assety) — offline PWA bez VitePWA pluginu.
import { readdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'fs';
import { createHash } from 'crypto';
import { join } from 'path';
const dist = new URL('../dist/', import.meta.url).pathname;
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
// index.html + offline.html + manifest + ikony vzdy prvni
const priority = ['/', '/index.html', '/offline.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png'];
const rest = files.filter(f => !priority.includes(f) && f !== '/sw.js');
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
