# Přehled dashboardu

AstroPhysics dashboard obsahuje 16 stránek + hlavní menu.

## Struktura stránek

| Stránka | Cesta | Obsah |
|---|---|---|
| **Pozorování** | `/` | ObservatoryPage — hlavní přehled (TRAPPIST-1, výpočty) |
| **Přehled** | `/prehled` | OverviewPage — dashboard, widgety, rychlé akce |
| **Systémy** | `/systems` | Lokální katalog exoplanetárních systémů |
| **Gravitační vlny** | `/gw` | GWTC tabulka událostí |
| **Studium** | `/studies` | 12týdenní plán |
| **Projekty** | `/projects` | Projekt s pokrokem |
| **Výzkum** | `/research` | Deník, knihovna, ObsLog |
| **Úkoly** | `/tasks` | Kanban (todo/doing/done) |
| **Zdroje** | `/resources` | Papery, knihy, kurzy, datasety |
| **Roadmapa** | `/roadmap` | Bakalářská → magisterská → PhD |
| **Laboratoř** | `/lab` | Konstanty, převodník, kalkulacky, workbench |
| **Viz lab** | `/viz` | Orbity, HR diagram, světelné křivky, spektra, kosmologie |
| **Žebříček** | `/ladder` | 5 příček paralaxa → Hubbleův tok |
| **Učení** | `/learn` | Kvízy SRS, glosář, částice, časová osa |
| **Nastavení** | `/settings` | Téma, export/import, účet |
| **Instalace** | `/install` | PWA + macOS instrukce |
| **Layout** | — | interní layout (Shell, Topbar, Dock) |
| **404** | — | NotFoundPage |

## Hlavní navigace

- **Shell** — desktop: pilulka vlevo (13 ikonek); mobile: bottom dock (4 ikonky + středový otvírač).
- **Topbar** — sticky, zobrazuje název stránky a globální akce.
- **DockBar** — bottom dock pro mobil.
- **MenuSheet** — rozbalovací panel z přílohy.
- **CommandPalette** — `Cmd+K` / `Ctrl+K`.

## Základní ovládání

- **Téma**: Slunce / Měsíc v pravém horním rohu.
- **Hledání**: `Cmd+K` pro Command Palette.
- **Zkratky**: viz `webapp/src/components/planner/ShortcutsHelp.tsx`.
- **Styl**: neumorfní (`Neu*` komponenty), 3D hloubka (volitelná), `easeOutExpo` animace.

## Rozlišení a design

- Kontrolní rozlišení: 320, 360, 390, 768, 1024, 1280, 1440 px.
- Dotykové cíle: ≥ 44 × 44 px (coarse pointer).
- `prefers-reduced-motion` respektován - CSS přechody se omezí na 100 ms a animace vypnou; animace knihovny motion včetně springů a stagger variant se pro tyto uživatele přes nastavení `reducedMotion` v `MotionConfig` utlumí. Běžný přechod jinak používá token 300 ms (`--dur-300`).
- `env(safe-area-inset-*)` pro notch a home bar.
