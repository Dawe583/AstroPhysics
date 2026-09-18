# Přehled dashboardu

AstroPhysics dashboard obsahuje 15 stránek + hlavní menu.

## Struktura stránek

| Stránka | Cesta | Obsah |
|---|---|---|
| **Přehled** | `/` | Dashboard, widgety, rychlé akce |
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

- **Shell** — desktop: pilulka vlevo (12 ikonek); mobile: bottom dock (5 ikonek + středový otvírač).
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
- `prefers-reduced-motion` respektován: fade 100 ms, žádné springs/stagger.
- `env(safe-area-inset-*)` pro notch a home bar.
