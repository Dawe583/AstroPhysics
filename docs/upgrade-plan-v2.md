# AstroPhysics — Plán obřího upgradu v2 (jednotný design + 60 FPS + 3D hloubka + mobilní menu + Swift + download page)

> **Historical web design, not current directions.** Use the [Observatory atlas](design/OBSERVATORY-ATLAS.md) for the active web interface. The original record below is retained for reference. This notice does not supersede mathematics, data, accessibility or distribution requirements.

> Stav k 15. 9. 2026. Zdroj: audit `webapp/` (React 19 + Vite + Tailwind 4 + Framer Motion + Recharts + Zustand + Phosphor Icons + Cosmic Neumorphism Pro).
> Cíl: sjednotit design, odstranit překryvy, vše smooth/clean na 60 FPS, viditelná 3D hloubka, perfektní layout na PC i mobilu v prohlížeči, prioritně předělat mobilní menu na **přesně 5 ikonek (4 sekce + 1 středový otvírač)**, pak přepsat do Swiftu (iOS + macOS) a postavit GitHub download page pro testery.

---

## 0. Shrnutí pro netrpělivé

1. **Design:** jeden token-systém, 5 hloubkových vrstev 3D, žádný nový stín/barva mimo tokeny.
2. **Žádné překryvy:** nová layout-mřížka + safe-area + pravidla pro fixed prvky (Topbar, nav, sheet, palette, toast).
3. **60 FPS:** animovat jen `transform` + `opacity`, GPU vrstvy, throttle Starfieldu, méně `blur(18px)`, code-splitting, virtualizace seznamů.
4. **Mobilní menu (priorita č. 1):** dole uprostřed FAB otvírač + 2 + 2 sekce = přesně 5. Plné menu = bottom-sheet s mřížkou všech 12 sekcí. Chytrý výběr 4 (ne čistě náhodný — vysvětleno v kap. 4).
5. **Tým + tools:** 9 subagentů, každý s jasným úkolem, ověřeno přes Chrome DevTools + Playwright + Lighthouse + Xcodebuild.
6. **Swift:** jedna SwiftUI codebase pro iOS + macOS (multiplatform), parita 12 obrazovek, SwiftData, TestFlight pro iOS.
7. **Download page:** GitHub Pages jako hub — web build + odkaz na TestFlight (iOS) + DMG (macOS). Přímo z GitHub Pages **nejde** instalovat `.ipa` na iPhone bez App Storu/TestFlightu — proto tenhle model (detail v kap. 7).

---

## 1. Audit současného stavu (co nás brzdí)

### 1.1 Navigace
- `Shell.tsx` — `FloatingNavDesktop`: 12 ikonek vertikálně v pilulce vlevo, OK na PC.
- `Shell.tsx` — `FloatingNavMobile`: **všech 12 ikonek v jednom horizontálním panelu** `overflow-x-auto`, `max-w-[94vw]`. Na telefonu 360–390 px se to nevejde, musí se scrollovat, není vidět kde jsem, překrývá obsah (jen `pb-24` rezerva). To je přesně to, co chceš zrušit.
- Chybí: aktivní indikátor kromě barvy, badge/čítač, haptika, safe-area `env(safe-area-inset-bottom)`, focus-trap pro sheet.

### 1.2 Překryvy a layout
- `Topbar` je `sticky top-0 z-30`, nav `z-40`, `CommandPalette` bez jasného z-index kontraktu → riziko překryvu.
- `main` má `pl-5 lg:pl-24`, ale stránky si řeší vlastní `px-4/gapy/grid` — nejednotné.
- Neumorfní stíny `9px 9px 18px` + `blur(18px) saturate(1.3)` na každé kartě = drahé na mobilní GPU.
- `Starfield` canvas běží pořád fullscreen, i když není vidět / tab je skrytý (visibility handler existuje, ale resize + full redraw je drahý).

### 1.3 Animace / výkon
- `framer-motion` `fadeUp` na každém routu + `staggerChildren` + Recharts na stránkách = jank na slabších mobilech.
- Barvy/pozadí se animují přes `transition: background-color` — to není GPU-friendly.
- `backdrop-filter: blur(18px)` na Topbar + nav + karty zároveň = mobilní Safari/Chrome padá pod 60 FPS.
- Chybí: `content-visibility`, `contain`, lazy pro grafy, `prefers-reduced-motion` jen částečně.

### 1.4 Design-jednotnost
- Dva zdroje pravdy: `index.css :root` + `neumorphism.css :root` se překrývají (duplicitní tokeny).
- Každá stránka používá jiné kombinace `nm-raised / nm-glass-card / nm-glow-card / nm-gradient-ring` bez pravidla kdy co.
- Ikony Phosphor `fill vs regular` jen podle active — bez velikostní/kontrastní škály.

---

## 2. Cíle a měřitelná kritéria hotovosti (Definition of Done)

| Oblast | Cíl | Jak změříme | Nástroj |
|---|---|---|---|
| Překryvy | 0 překryvů na 360px, 390px, 768px, 1280px, 1440px, light+dark | vizuální + automatický test | Playwright screenshot + chrome-devtools |
| Animace | vše `transform/opacity` only, spring 60 FPS | žádné layout/paint thrashe | Chrome DevTools Performance |
| FPS | ≥55 FPS medián při scrollu + přechodu stránek na Moto G4 ekvivalentu i iPhone SE | trace | Lighthouse + DevTools FPS meter |
| 3D hloubka | 5 vrstev jasně rozeznatelných v light i dark | design review | side-by-side |
| Mobilní menu | přesně 5 ikonek, střed = otvírač, sheet se všemi 12 | test + a11y | Playwright + VoiceOver/TalkBack checklist |
| A11y | focus trap, aria, kontrast AA, reduced-motion | audit | Lighthouse a11y ≥95 |
| Swift | parita 12/12 obrazovek, offline, light/dark | checklist | Xcodebuild + TestFlight |
| Download page | tester stáhne macOS DMG do 3 kliků, iOS přes TestFlight do 3 kliků | manuální test | GitHub Pages |

---

## 3. Jednotný design-systém v2 (žádné překryvy, 3D hloubka)

### 3.1 Jeden zdroj tokenů
- Sloučit `index.css` + `neumorphism.css` do `src/styles/tokens.css` (barvy, stíny, radiusy, easings, z-indexy, safe-area).
- Z-index kontrakt (pevně): `Starfield 0 < obsah 10 < Topbar 30 < nav-dock 40 < sheet/scrim 50 < palette 60 < toast 70 < skip-link 100`.
- Zakázat libovolné `z-[...]` mimo tokeny (oxlint pravidlo + code review).

### 3.2 3D hloubka — 5 vrstev (místo náhodných stínů)
- **L0 pozadí:** `var(--nm-bg)` + 1× statický gradient (ne animovaný) + Starfield s nízkou opacitou.
- **L1 povrch:** karty `nm-raised` — `radius 20px`, stín `6/6/12`, světlý protistín.
- **L2 vyvýšené:** primární akce / aktivní nav — přidaný `glow 0 0 18px accent` + `translateZ` feel přes `translateY(-1px)`.
- **L3 plovoucí:** Topbar + dock + FAB — `glass blur(12px)` (ne 18px) + 1px border + stín dolů.
- **L4 modální:** sheet/palette/tooltip — plný surface + scrim `rgba(0,0,0,0.35)` + `scale 0.98→1 + fade`.
- Hloubka se nesmí dělat barvou, jen **stín + blur + překryv + pohyb**. V dark módu stíny černé + glow teal, v light šedé + bílý protistín.
- Každá komponenta dostane `data-depth="0..4"` pro debug overlay (přepínač v Nastavení).

### 3.3 Typografie / spacing / radius (zamknout)
- Display: Space Grotesk 700 pro nadpisy, tělo 400/500, mono jen čísla/kódy.
- Škála: `12 / 13 / 14 / 16 / 20 / 24 / 32`, line-height 1.4–1.5, tracking `-0.02em` jen display.
- Spacing: `4 / 8 / 12 / 16 / 24 / 32`, radius: `12 / 16 / 20 / 999` (pilulky jen nav/dock/badges).
- Ikony: 20px v docku, 17px v Topbar, 24px v sheetu. Aktivní = `fill`, neaktivní = `regular`.

### 3.4 Komponenty (sjednotit API)
- `NeuCard(depth, glow?)`, `NeuButton(variant, size)`, `NeuInput`, `NeuModal/sheet`, `NeuTabs`, `SectionHeader`, `StatCard`, `EmptyState`, `Skeleton`.
- Všechny `motion` přechody přes jeden `src/lib/motion.ts` preset: `easeOutExpo [0.16,1,0.3,1]`, délky `150/200/300ms` (hover 150, otevření 250, přechod stránky 300). Nic jiného nepovolit.
- Dotykové cíle: min `44×44px` (WCAG), mezery mezi ikonami min 4px.

---

## 4. Mobilní menu — hlavní priorita (přesně 5 ikonek)

### 4.1 Co chceš vs. co doporučuji (upřímně)
Chceš: uprostřed docku ikonka otvírače + na každé straně náhodně vybrané 2 sekce = 5 ikonek, z toho 4 z menu.

Problém čisté náhody: menu by při každém startu skákalo jinam → uživatel si nevytvoří svalovou paměť, testy neprojdou, a11y selže. Proto navrhuji **„chytré 4 + střed"**:
- default 4 = Přehled, Studium, Úkoly, Laboratoř (nejpoužívanější),
- pak se učí z posledních 7 dní (poslední použité, max 1× denně přepočet, bez blikání),
- Nastavení nikdy v docku (je v sheetu),
- pokud chceš prvek překvapení: 4. slot rotuje „tip dne" s tečkou — ale stabilně, ne náhodně při každém renderu.

Pokud trváš na čisté náhodě, udělám přepínač v Nastavení „Náhodný dock" — default vypnuto.

### 4.2 Layout docku (mobil, <1024px)
```
[ikona1] [ikona2] [ ● OTVÍRAČ (+ / mřížka, 56px, gradient, glow) ] [ikona3] [ikona4]
```
- Dock: `fixed bottom calc(12px + safe-area)`, centrovaný, `max-width 380px`, `radius 999px`, `glass blur(12px)`, 5 slotů, každý `52×52px` (střed 56px vyvýšený `-8px`).
- Aktivní sekce: teal tečka pod ikonou + `nm-inset` pozadí, ne jen barva.
- Otvírač: ikona `mřížka 3×3` → při otevření morph na `×` (rotace 90° + scale, 200ms `easeOutExpo`). Glow pulse 1× při prvním startu (onboarding hint), pak už ne.
- Badge: tenká tečka pro „něco nového" (např. úkol po termínu) — max 1 badge najednou.

### 4.3 Plné menu = bottom-sheet (po tapu na otvírač)
- Scrim fade 150ms, sheet slide-up `translateY(24px)→0 + fade`, spring `stiffness 380, damping 32`.
- Mřížka `4 sloupce × 3 řady` = všech 12 sekcí, každá s labelkou (ne jen ikona!), aktivní zvýrazněná.
- Nahoře grabber + nadpis „Menu" + tlačítko zavřít. Swipe-down pro zavření + tap na scrim + `Esc`.
- Focus-trap + `aria-expanded` na otvírači + návrat focusu po zavření. Pozadí `inert`/`aria-hidden` + zamknutý scroll.
- Haptika: `navigator.vibrate(10)` na Androidu / `UIImpactFeedback` ve Swiftu (web ji neumí na iOS).

### 4.4 Chování
- Tap na sekci v docku = navigace + jemný `scale 0.92→1` (150ms). Dlouhý press = mini-tooltip s názvem.
- Tap na otvírač = sheet. Tap znovu = zavřít. Při navigaci ze sheetu se sheet zavře a dock překreslí aktivní stav.
- Rotace / resize / safe-area: dock se přepočítá, nikdy nepřekryje obsah (`main` dostane `padding-bottom: dock + 24px` přes CSS var).
- Reduced-motion: žádný spring, jen fade 100ms. Starfield statický.

### 4.5 Desktop beze změny v principu
- Levý vertikální dock 68px zůstává, ale sjednotit styly s mobilem (stejné tokeny, stejný aktivní stav, stejné tooltipy). Přidat klávesové zkratky `1..9,0` + `Ctrl+K` zůstává.

### 4.6 Testy docku
- Playwright: 360×740 a 390×844 — assert přesně 5 viditelných tlačítek, střed má `aria-expanded`, sheet otevře všech 12, žádný horizontální scroll, žádný překryv s obsahem.
- Ručně: iPhone Safari + Android Chrome + PC Chrome/Safari/Firefox.

---

## 5. 60 FPS + smooth/clean (konkrétní zásahy)

### 5.1 Pravidla animací
- Jen `transform` a `opacity`. Nikdy `width/height/top/left/background/box-shadow` v animaci.
- Všechny page-transitions: `fadeUp y:12px, 280ms, easeOutExpo`, bez staggeru na mobilu (stagger jen ≥1024px).
- Hover jen na zařízeních s myší (`@media (hover:hover)`), na touch žádný hover-stín.
- `will-change` jen po dobu animace (přidat/odebrat třídu), jinak `auto`.
- Každá animovaná vrstva `transform: translateZ(0)` / `contain: layout paint`.

### 5.2 Starfield + pozadí
- Canvas max 60 FPS s `requestAnimationFrame` + `document.hidden` pauza (už je) + **pauza když není ve viewportu** (IntersectionObserver) + snížit density na mobilu na ~40.
- `prefers-reduced-motion` = 1 statický snímek (už je, zachovat).
- Odstranit animovaný `nm-drift 120s` na `.nm-stars` fallbacku, nechat statický.

### 5.3 Blur / glass
- `blur(18px) → 12px`, `saturate(1.3) → 1.1`. Glass jen na Topbar + dock + sheet, **nikdy na kartách v seznamu**.
- Seznamy (kanban, studie, výzkum): `content-visibility: auto; contain-intrinsic-size: 320px` — vykresluje se jen viditelné.

### 5.4 React / build
- Route-lazy už je — přidat lazy i pro `Recharts`, `OrbitSimulator`, `LightCurveAnalyzer` (heavy) + `Suspense` skeleton.
- `React.memo` pro karty v seznamech, `useMemo` pro výpočty, virtualizace pro >50 položek (kanban/úkoly).
- `manualChunks` už dělí vendor — přidat `vendor-charts` lazy, zapnout `sourcemap:false` (je), přidat `brotli` na hostingu.
- Cíl bundle: initial JS <250 kB gzip na mobilu (dnes změřit, pak hlídat v CI).

### 5.5 Měření (povinné před/po)
- Lighthouse mobil + desktop (Performance, A11y, Best Practices).
- Chrome DevTools Performance trace: scroll homepage + přechod 3 stránek + otevření sheetu — FPS graf musí být bez červených long-tasků >50ms.
- React Profiler: commit <16ms na přechod.

---

## 6. Layout PC + mobil (žádný překryv, perfektní)

- Breakpointy: `360 / 390 / 768 / 1024 / 1280 / 1400 (max-width obsahu)`.
- `main`: `max-w 1400px`, `padding-inline 16/24/40`, `padding-bottom var(--dock-h)`.
- Grid: mobil 1 sloupec, `sm:2`, `lg:3`, `xl:4`. Grafy `min-h 220px`, nikdy fixed výška v px mimo tokeny.
- Topbar na mobilu: logo + hledat + avatar, zbytek (notifikace/theme) do overflow `…` menu — aby se nevešel do 2 řádků.
- Tabulky → na mobilu karty, grafy → horizontální scroll kontejner s `scroll-snap`, ne celá stránka.
- Formuláře: inputy `min-h 44px`, font 16px (jinak iOS zoomuje).
- Každá stránka projde „overlap checklistem": Topbar/dock/sheet/palette/toast otevřít zároveň → nic se nepřekrývá textem.

---

## 7. Swift přepsání (iOS + macOS) — upřímné technické realita

### 7.1 Proč SwiftUI multiplatform (1 codebase)
- `AstroPhysicsApp` (SwiftUI App) + `ios/` + `macOS/` targety, sdílený `Core/` (modely, store, výpočty).
- Parita s webem: 12 obrazovek (Přehled, Studium, Projekty, Výzkum, Úkoly, Zdroje, Roadmapa, Lab, Viz lab, Žebříček, Učení, Nastavení).
- Navigace: iOS = `TabView` (5 dock + `More` sheet = stejný koncept jako web!), macOS = `NavigationSplitView` (sidebar).
- Data: SwiftData (@Model) + JSON import/export kompatibilní s webovým `localStorage` (`astrophysics-dashboard-v2`).
- Grafy: Swift Charts (nativní, 120Hz ProMotion), orbit simulace: SpriteKit/Canvas, ne WebView.
- Motiv: `@Environment(\.colorScheme)` + stejné tokeny (teal/violet).
- Mobilní dock na iOS = nativní `TabBar` s prostředním `+` tlačítkem → stejných 5 ikonek jako web, stejná logika „chytré 4".

### 7.2 Co nejde obejít (důležité)
- **iPhone bez App Storu:** `.ipa` z GitHub Pages **nainstaluje jen** s podpisem + důvěryhodným profilem (enterprise/ad-hoc s UDID) nebo AltStore/sideload. Pro běžné testery je správná cesta **TestFlight** (do 10 000 testerů, stačí Apple Developer účet 99 $/rok). GitHub Pages pak slouží jako **rozcestník s TestFlight odkazem**, ne přímý download `.ipa`.
- **macOS:** DMG/ZIP z GitHub Releases jde stáhnout a otevřít, ale bez notarizace bude Gatekeeper varovat. Řešení: `notarytool` + Developer ID, nebo tester klikne „Otevřít i tak".
- Bez Apple Developer účtu nelze dělat ani TestFlight, ani notarizaci — to je první věc k rozhodnutí.

### 7.3 Struktura Swift projektu
```
AstroPhysics/
  App/AstroPhysicsApp.swift
  Core/Models/ (Study, Project, Task, ObsLog, Journal...)
  Core/Store/ (AppState, Persistence, ImportExport)
  Core/Astro/ (units, constants, orbital, photometry, cosmology — port z `src/astrophysics_lab/`)
  Features/ (Overview, Studies, Projects, Research, Tasks, Resources, Roadmap, Lab, VizLab, Ladder, Learn, Settings)
  DesignSystem/ (Tokens, Depth, NeuCard, DockTabBar, SheetMenu)
  Tests/ (unit + UI)
```

---

## 8. GitHub Pages download page pro testery

- Nové repo (nebo `gh-pages` branch): `astrophysics-download/`
- `index.html` (statická, bez frameworku, <50 kB): hero + 2 karty (macOS / iOS) + verze + changelog + QR kódy + „Jak instalovat" kroky + kontakt na feedback.
- macOS karta: tlačítko `Stáhnout .dmg (vX.Y.Z)` → odkaz na `github.com/<user>/AstroPhysics/releases/download/...` + hash SHA256 + instrukce Gatekeeper.
- iOS karta: tlačítko `Otevřít TestFlight` → `testflight.apple.com/join/...` + QR + min. iOS verze + „napiš mi Apple ID e-mail pro pozvánku".
- Web demo karta: odkaz na Vercel build (současný web) pro testery bez instalace.
- CI: GitHub Actions — při tagu `v*` postaví web (`vite build` → `gh-pages`), macOS build (`xcodebuild archive + notarize`), vytvoří Release s DMG + changelog.
- Verzování: `v0.1.0-beta.1`, changelog v češtině, feedback formulář (GitHub Issues template).

---

## 9. Nástroje — použít úplně všechny co dávají smysl

| Nástroj (MCP/CLI) | Na co přesně |
|---|---|
| `chrome-devtools` | FPS trace, layout-shift, kontrast, screenshoty 360/390/768/1280, prefers-reduced-motion emulace |
| `playwright` | E2E: navigace všech 12 tras, dock=5, sheet=12, žádný overflow, a11y průchod |
| `context7` | Aktuální docs: React 19, Vite 8, Tailwind 4, SwiftUI, TestFlight pravidla |
| `fetch` | Ověření fontů/CDN, TestFlight/Apple docs, Vercel/GitHub Pages limity |
| `vercel-cloud` | Preview deploye každé fáze, Lighthouse na preview URL |
| `xcodebuild` | `xcodebuild -list`, `build`, `test`, `archive` pro iOS+macOS, simulátory |
| `dbhub-readonly` | Nepoužít (žádná DB v appce — lokální store). Uvést proč ne. |
| `coingecko/ccxt-markets` | Nepoužít (nesouvisí s astrofyzikou). Uvést proč ne. |
| Lokální: `tsc -b`, `oxlint`, `vite build`, `vitest/pytests` | Gate před každým mergem |

---

## 10. Tým subagentů (9) — kdo co dělá, paralelně

1. **design-architekt** — tokeny, 5 vrstev 3D, z-index kontrakt, `Neu*` API, dark/light. Výstup: `tokens.css` + story checklist.
2. **mobile-dock-kapitán (priorita)** — dock 5 + sheet 12 + safe-area + a11y + haptika. Výstup: `DockBar.tsx` + `MenuSheet.tsx` + testy.
3. **perf-FPS-inženýr** — Starfield throttle, blur 12px, lazy charts, `content-visibility`, měření FPS. Výstup: trace report před/po.
4. **layout-gardista (PC+mobil)** — gridy všech 14 stránek, Topbar overflow, tabulky→karty, formuláře 16px. Výstup: screenshot matice.
5. **animace-čistič** — `motion.ts` presets, morph otvírače, reduced-motion, will-change hygiena.
6. **qa-playwright** — E2E + screenshot diff + a11y audit, blokuje merge při překryvu.
7. **swift-ios** — iOS app + TabBar 5 + TestFlight build.
8. **swift-macos** — macOS app + sidebar + DMG + notarizace.
9. **download-page + release-mistr** — GitHub Pages hub + Actions CI + QR + changelog.

Orchestrace: `design-architekt` první (tokeny), pak paralelně `mobile-dock + layout + animace + perf`, `qa` po každé fázi, `swift-*` po zamrznutí designu, `download-page` poslední. Denní demo na Vercel preview.

---

## 11. Fáze a milníky (odhad, 1 vývojář + agenti)

- **F0 Zamrznutí (0,5 dne):** Lighthouse + FPS baseline, screenshoty všech stránek 360/1280.
- **F1 Tokeny + 3D (1–2 dny):** `tokens.css`, z-index, depth 0–4, `Neu*` sjednocení.
- **F2 Mobilní dock + sheet (2–3 dny, priorita):** 5 ikonek, morph, sheet 12, safe-area, testy.
- **F3 Layouty bez překryvů (2 dny):** Topbar, gridy, tabulky, formuláře, `pb` rezerva.
- **F4 60 FPS (2 dny):** blur, Starfield, lazy, virtualizace, trace ≥55 FPS.
- **F5 Polish + a11y (1 den):** focus, kontrasty, reduced-motion, onboarding hint.
- **F6 Swift port (5–10 dní):** Core + 12 obrazovek + TestFlight + DMG.
- **F7 Download page + Release (1 den):** Pages hub + Actions + QR + beta.1.

Akceptace F2–F4: Playwright zelený + Lighthouse perf ≥90 mobil + 0 překryvů.

---

## 12. Rizika a jak je řešíme

- Náhodný dock mate uživatele → chytré 4 + přepínač náhody.
- Blur zabije FPS na starších mobilech → blur jen 3 prvky, fallback bez blur při `prefers-reduced-motion` / slabém GPU.
- iOS instalace z webu nefunguje → TestFlight, Pages jen rozcestník.
- Apple Developer 99 $/rok + notarizace čas → rozhodnout na startu F6.
- Scope creep (Swift + web zároveň) → nejdřív web F1–F5 zamknout, pak Swift.

---

## 13. Co potřebuji od tebe (3 rozhodnutí)

1. **Dock:** chytré 4 (doporučuji) nebo čistě náhodné 4 při každém startu? + které 4 jako default?
2. **Apple Developer:** máš placený účet (99 $/rok) pro TestFlight + notarizaci? Pokud ne, mám připravit jen web + macOS unsigned + iOS přes Xcode源 build návod?
3. **Start:** mám hned spustit celý 9-členný tým (F0–F2) a nasadit všechny tools, nebo nejdřív chceš schválit design tokeny?

---

*Další krok po schválení: spustím `rlm` tým, každý agent dostane přesný brief + soubory + akceptační testy, a po každé fázi dostaneš Vercel preview + FPS report + screenshoty mobil/PC.*
