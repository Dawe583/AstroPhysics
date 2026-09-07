# AstroPhysics Study Lab

![React 19](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?logo=framer&logoColor=white)

## O projektu

AstroPhysics Study Lab je offline-first studijní dashboard pro astrofyziku v elegentním neumorfickém designu — roadmapa, projekty, výzkumné poznámky, úkoly a knihovna zdrojů na jednom místě. Aplikace je plně offline, všechna data se ukládají lokálně do prohlížeče (localStorage), takže funguje bez serveru a bez registrace.

## Funkce

- **12týdenní studijní plán** — přehledné rozdělení učiva po týdnech se stavem dokončení
- **Projekty s pokrokem** — sledování aktivních, plánovaných i dokončených projektů s procentuálním postupem
- **Výzkumné poznámky** — rychlé zápisky s tagy a možností připnutí
- **Úkoly s prioritami a termíny** — správa TODO s low/medium/high prioritou a hlídáním termínů
- **Knihovna zdrojů** — paper/y, knihy, kurzy, datasety a nástroje na jednom místě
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
| Lucide React | 1 | Ikony |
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
│   │   ├── ui/
│   │   ├── layout/
│   │   └── widgets/
│   ├── pages/
│   ├── store/
│   ├── lib/
│   └── styles/
├── public/
└── index.html
```

## Data

Všechna data se ukládají do `localStorage` pod klíčem `astrophysics-dashboard-v2`. Zálohu i obnovu dat provedete přes export/import JSON v nastavení aplikace.

## Licence

MIT
