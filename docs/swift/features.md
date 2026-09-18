# Swift — Features parity

## Parita stránek

Každý View v `swift/Features/` je stavový stub připravený pro `@Query` a DesignSystem.

| View | Status | Web route | Poznámky |
|---|---|---|---|
| `OverviewView` | stub | `/` | dashboard widgety, OrbitSystem |
| `StudiesView` | stub | `/studies` | 12 Study seed |
| `ProjectsView` | stub | `/projects` | Project CRUD |
| `ResearchView` | stub | `/research` | Diary, Library, ObsLog |
| `TasksView` | stub | `/tasks` | TaskItem kanban |
| `ResourcesView` | stub | `/resources` | papery/knihy/datasety |
| `RoadmapView` | stub | `/roadmap` | stages + monthly goals |
| `LabView` | stub | `/lab` | kalkulačky (port z TS) |
| `VizLabView` | stub | `/viz` | grafy (Recharts alternative?) |
| `LadderView` | stub | `/ladder` | 5 příček + checks |
| `LearnView` | stub | `/learn` | SRS, glosář, particles, timeline |
| `SettingsView` | stub | `/settings` | theme, export, account |

## Navigace

Webapp má `Shell` + `DockBar` (desktop 12 ikon, mobile 5 ikon + otvírač).

Swift by mohl použít:
- iOS: `TabView` (5 tabů) + modální sheet pro zbývající 7.
- macOS: Sidebar (12) nebo TabView.

## Rozšíření

- `swift/AstroLab/TODO/` — původní SwiftUI prototyp (AstroLabApp, ContentView, StudyStore, StudyWidget, WatchApp).
- `swift/Features/Research/ResearchView.swift` — první implementační cíl.

## Data layer

SwiftData `@Model` entity jsou definovány v `swift/Core/Models/` a jsou parity 1:1 s TypeScript typy (`webapp/src/lib/types.ts`).

## Další kroky

1. Implementovat `StudyStore` pro SwiftData.
2. Napojit Views na `@Query`.
3. Přidat DesignSystem tokeny.
4. PWA-like offline persistence (SwiftData už to má).
