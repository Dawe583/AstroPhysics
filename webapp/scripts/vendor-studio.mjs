// Vendor the pinned astro-studio static build into /studio without its service worker.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const webapp = fileURLToPath(new URL('..', import.meta.url));
const source = join(webapp, '..', 'astro-studio', 'web');
const dest = join(webapp, 'public', 'studio');

if (!existsSync(join(source, 'index.html'))) {
  console.error('astro-studio/web is missing; run: cd ../astro-studio && node build_web.mjs');
  process.exit(1);
}
if (!existsSync(join(source, 'assets', 'app.js'))) {
  console.error('astro-studio/web/assets/app.js is missing; donor build is incomplete');
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(source, dest, {
  recursive: true,
  filter: (path) => !/(^|[\\/])sw\.js$/.test(path),
});

const indexPath = join(dest, 'index.html');
let html = readFileSync(indexPath, 'utf8');
html = html
  .replaceAll('href="/assets/', 'href="/studio/assets/')
  .replaceAll('src="/assets/', 'src="/studio/assets/')
  .replaceAll('href="/vendor/', 'href="/studio/vendor/')
  .replaceAll('src="/vendor/', 'src="/studio/vendor/')
  .replaceAll('href="/manifest.webmanifest"', 'href="/studio/manifest.webmanifest"');

const swBlock = /<script>\s*\/\/ Registered after load[\s\S]*?<\/script>/;
if (!swBlock.test(html)) {
  console.error('service-worker registration block not found; refusing unsafe vendored copy');
  process.exit(1);
}
html = html.replace(swBlock, '');
writeFileSync(indexPath, html);

const privacyPath = join(dest, 'privacy.html');
if (existsSync(privacyPath)) {
  writeFileSync(privacyPath, readFileSync(privacyPath, 'utf8').replaceAll('href="/"', 'href="/studio/"'));
}

const bad = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.html$/.test(entry)) {
      const text = readFileSync(path, 'utf8');
      if (/((href|src)=["'])\/(assets|vendor|manifest\.webmanifest|sw\.js)/.test(text)) bad.push(path);
    }
  }
};
walk(dest);
if (bad.length) {
  console.error('absolute donor paths remain:', bad.join(', '));
  process.exit(1);
}
console.log('vendored studio:', source, '->', dest);
