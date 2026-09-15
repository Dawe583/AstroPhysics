// Naplni dist/sw.js kompletnim precache seznamem (vsechny build assety) — offline PWA bez VitePWA pluginu.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
const dist = new URL('../dist/', import.meta.url).pathname;
const files = [];
const walk = (dir, base='') => {
  for (const e of readdirSync(join(dir, base), { withFileTypes: true })) {
    const rel = base + '/' + e.name;
    if (e.isDirectory()) { if (e.name === 'download') continue; walk(dir, rel); }
    else if (!/\.(map|DS_Store)$/.test(e.name)) files.push(rel.replace(/\/\//, '/'));
  }
};
walk(dist);
// index.html + offline.html + manifest + ikony vzdy prvni
const priority = ['/', '/index.html', '/offline.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png'];
const rest = files.filter(f => !priority.includes(f) && f !== '/sw.js');
const shell = [...priority.filter(f => f === '/' || existsSync(join(dist, f.slice(1)))), ...rest];
let sw = readFileSync(join(dist, 'sw.js'), 'utf8');
const needle = "self.__ASTROLAB_SHELL__ || ['/', '/index.html', '/manifest.webmanifest', '/offline.html']";
if (!sw.includes(needle)) { console.error('SW template needle not found'); process.exit(1); }
sw = sw.replace(needle, JSON.stringify(shell));
writeFileSync(join(dist, 'sw.js'), sw);
console.log('sw precache:', shell.length, 'souboru');
