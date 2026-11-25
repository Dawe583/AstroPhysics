# String Lab — web app

A single dependency-free static site: real LaTeX (KaTeX), live 2D charts,
and twelve Three.js 3D scenes — black hole, quasar, galaxy, curvature,
gravitational waves, pulsar, transit, orbital, time machine, starship, a
traversable wormhole with a probe crossing the throat, and an Alcubierre
warp bubble. (The same twelve IDs the native app's `SceneFactory.knownIDs`
carries, so a scene reference resolves on either platform.) No build step,
no framework, no runtime beyond the browser.

**Do not hand-edit anything under `web/`.** It is generated output. The
source of truth is `ui/src/` (design tokens, the app shell, and one module
per formula group / diagram / workbench tool / 3D scene). Regenerate with:

```bash
npm run build          # build_web.mjs -> build_vercel.py -> web/
```

This directory is committed even though it is generated, because it is the
build's fallback on a host with no Python. CI fails if it drifts from a
fresh build, so what is in git is always what the generator would write.

## Deploying to Vercel

1. [vercel.com/new](https://vercel.com/new) → import `Dawe583/Project_String`
2. Framework Preset: **Other**
3. Build Command: leave empty
4. Deploy

Leaving the Build Command empty does not mean no build runs. `package.json`
has a `build` script, so Vercel runs `npm run build` — that is `build_web.mjs`,
which regenerates this directory and then checks that every URL `index.html`
links to, every entry in the service worker's precache list and every icon in
the manifest resolves to a real, non-empty file. A deploy that would serve a
blank page fails the build instead.

The root `vercel.json` sets `outputDirectory: "web"`, so Vercel serves this
directory.

`.vercelignore` decides what reaches the build container. It must not exclude
`build_web.mjs`, `build_vercel.py`, `ui/`, `docs/PRIVACY.md`, or the two things
the build reads out of the native app — `swift/StringLab/Resources/Fonts/` and
`swift/StringLab/tools/gen_appicon.py`. Excluding `*.py` is what used to break
every deploy: it removed the generator, and `npm run build` died with
`python3: can't open file 'build_vercel.py'`, exit code 2.

No Swift ever reaches Vercel; `.vercelignore` drops the sources, the Xcode
project and the asset catalogs. The iOS and macOS apps are built in Xcode from
the same repository.

If Vercel doesn't pick up `outputDirectory` from `vercel.json`, set
**Settings → General → Root Directory** to `web` instead and delete
`vercel.json`.

From the command line:

```bash
npm i -g vercel
vercel            # preview deploy
vercel --prod     # production
```

## Elsewhere

It's a plain static site, so any static host works:

```bash
# Netlify
netlify deploy --dir=web --prod

# GitHub Pages — point Pages at the /web directory on the main branch

# Cloudflare Pages — empty build command, output directory: web

# Locally
python3 -m http.server -d web 8000
```

## What's in here

```
web/
  index.html          shell: nav rail markup, <script>/<link> references
  privacy.html        rendered from docs/PRIVACY.md
  manifest.webmanifest
  sw.js               precaches every file below, keyed by their contents
  assets/
    app.css           @font-face block + tokens.css + base.css, concatenated
    app.js            every core + content module, concatenated
    fonts/            Geist.ttf, GeistMono.ttf — the same two faces the
                       native app registers with Core Text
    icon-*.png        rendered from the native app icon's source drawing
  vendor/
    katex/            KaTeX JS, CSS, and the font subset the app actually uses
    three-bundle.js   Three.js + OrbitControls, bundled by esbuild into one
                       dependency-free IIFE (no import maps, no CDN)
```

Regenerated on every `npm run build`: `index.html`, `privacy.html`,
`manifest.webmanifest`, `sw.js`, `assets/`, `vendor/`. This `README.md` is
not touched by the build — it is the one hand-maintained file in here.

## No external calls

Nothing is fetched at runtime, from anywhere. Geist and Geist Mono are
served from `assets/fonts/`, KaTeX and Three.js from `vendor/`; the build
copies all of them in. The service worker precaches every one, so once the
page has been opened it runs with no network at all — which is the point:
a reference you can open on a train, and no third party learning who reads
it.
