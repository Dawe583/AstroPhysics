# AstroPhysics Study Lab

![React 19](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?logo=framer&logoColor=white)

## O projektu

AstroPhysics Study Lab je offline-first studijní dashboard pro astrofyziku v elegentním neumorfickém designu — roadmapa, projekty, výzkumné poznámky, úkoly a knihovna zdrojů na jednom místě. Aplikace je plně offline, všechna data se ukládají lokálně do prohlížeče (localStorage), takže funguje bez serveru a bez registrace.

## Funkce

- **[Měsíční observatoř](../docs/MOON.md)** propojuje 3D model Země a Měsíce, přehrávání zatmění a plánování pozorování podle místa a času v UTC.

- **12týdenní studijní plán** — přehledné rozdělení učiva po týdnech se stavem dokončení
- **Projekty s pokrokem** — sledování aktivních, plánovaných i dokončených projektů s procentuálním postupem
- **Výzkumné poznámky** — rychlé zápisky s tagy a možností připnutí
- **Úkoly s prioritami a termíny** — správa TODO s low/medium/high prioritou a hlídáním termínů
- **Knihovna zdrojů** — paper/y, knihy, kurzy, datasety a nástroje na jednom místě
- **Laboratoř (Lab)** — fyzikální kalkulačky (Kepler, úniková rychlost, rudý posuv, modul vzdálenosti, Eddington, Roche, Wien), převodník jednotek, tabulka konstant, Planckův graf černého tělesa a **Workbench** (tab s pokročilými pracovními výpočty)
- **Viz lab** — interaktivní vizualizace: orbitální simulátor (canvas N-těles), H-R diagram, analyzátor tranzitní křivky, explorer spektra, graf expanze vesmíru a **Studio** (tab s presety černá díra / exoplaneta / galaxie + grafy)
- **Žebříček vzdáleností (Ladder)** — 5 příček od paralaxy přes cefeidy, SNe Ia a Tully-Fisher až k Hubbleovu toku, živé kalkulačky, Planck vs SH0ES karta, 11 kontrol `runLadderChecks()` a citované zdroje
- **Učení (Learn)** — kvízy s SRS opakováním (208 karet: definice, vzorce, koncepty), glosář EN+CS (117 pojmů), zoo částic (PDG 2024), osa času (78 milníků) a koncepty s prolinky na žebříček a laboratoř
- **Výzkumné prostředí** — deník s náladou/focusem, knihovna s BibTeX exportem, externí zdroje (arXiv/ADS), log pozorování
- **Plánování** — kanban úkolů, měsíční cíle, habit tracker, focus timer, streak heatmapa
- **Dlouhodobá roadmapa s timelinem** — fáze studia na měsíce a roky dopředu
- **Statistiky a grafy** — vizualizace pokroku a produktivity
- **Command palette ⌘K** — rychlé vyhledávání a navigace klávesnicí
- **Export / import dat** — záloha ve formátu JSON, snadný přenos mezi zařízeními
- **PWA** — instalace na plochu a plnohodnotná práce i bez připojení

## Tech stack

| Technologie | Verze | Účel |
|---|---|---|
| React | 19 | UI knihovna |
| TypeScript | ~6.0 | Statické typy |
| Vite | 8 | Build tool a dev server |
| Tailwind CSS | 4 | Stylování (neumorphism) |
| Framer Motion | 13 | Animace |
| Zustand | 5 | Stav aplikace |
| Recharts | 3 | Grafy |
| React Router | 7 | Směrování |
| Lucide | 1 | Ikony (`lucide-react`) |
| date-fns | 4 | Práce s daty |

## Vývoj

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Produkční build vzniká ve složce `dist/`.

## Deploy

Deploy na **Vercel**:

| Nastavení | Hodnota |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

## Struktura projektu

```
webapp/
├── src/
│   ├── components/
│   │   ├── ui/          design system (NeuCard, NeuButton, NeuModal, NeuTabs…)
│   │   ├── layout/      Shell, Topbar, CommandPalette (⌘K)
│   │   ├── widgets/     dashboard widgety
│   │   ├── lab/         kalkulačky, převodník, konstanty, Planck graf
│   │   ├── viz/         OrbitSimulator, HrDiagram, LightCurve, Spectrum, Cosmology
│   │   ├── planner/     kanban, cíle, návyky, focus timer
│   │   └── research/    deník, knihovna, externí zdroje, log pozorování
│   ├── pages/           /, /studies, /projects, /research, /tasks, /resources,
│   │                    /roadmap, /lab (tab Workbench), /viz (tab Studio),
│   │                    /ladder, /learn, /settings, /prehled, /systems, /gw, /install
│   ├── store/           zustand useDashboard (perzistence klíč v3, migrace z v2)
│   ├── lib/
│   │   ├── astro/       konstanty, jednotky, orbital, kosmologie, fotometrie, spektra, ladder
│   │   ├── learn/       glosář, quizbank (208 karet), SRS, částice, timeline
│   │   ├── viz/         výpočetní funkce pro vizualizace
│   │   ├── planner/     aktivita, citáty
│   │   └── research/    markdown-lite, citace, BibTeX, hubStore-shim
│   └── styles/
├── public/
└── index.html
```

## Data

Všechna data se ukládají do `localStorage` pod klíčem `astrophysics-dashboard-v3` (starší `v2` se při startu automaticky migruje). Zálohu i obnovu celého stavu provedete přes export/import JSON v nastavení aplikace, případně přes `exportState()` / `importState()` / `resetAll()` ve storu.

## Licence

MIT

## Observatoř a kosmické počasí

Na úvodní stránce lze přepnout Saturn, Jupiter, Mars a Neptun. Rozšířený model podporuje tažení, posuvníky a pozastavení. Bez WebGL 2 zůstane k dispozici předrenderovaný pohled. Velikosti těles jsou přizpůsobené oknu, rychlost otáčení i osvětlení jsou ilustrační. Původ textur je v [seznamu autorů](public/planets/credits.txt).

Při otevření observatoře se prohlížeč obrací přímo na NOAA SWPC (Kp, rentgenový tok 0,1–0,8 nm a protony od 10 MeV) a Crossref (The Astrophysical Journal). Karta Kosmonautika používá Spaceflight News API. Požadavky neposílají studijní data ani API klíče. Přesné adresy a výběr kanálů uvádí [spaceFeed.ts](src/lib/spaceFeed.ts). Data se kontrolují na viditelné stránce po pěti minutách, titulky aktivní karty po patnácti minutách. Kliknutí na graf otevře jednotlivé vzorky v UTC a odkaz na zdroj. Body jsou řazeny podle času, rozestupy odpovídají pořadí vzorků.

Při výpadku zůstávají na obrazovce naposledy načtené údaje nebo výchozí archiv z [space-snapshot.json](src/data/space-snapshot.json) z 27.–28. prosince 2026 UTC. Čas aktualizace zdroje se může lišit od času poslední kontroly. Nové záznamy se trvale neukládají. Tato data nejsou výstražnou službou.
