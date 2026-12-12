# Webapp Architektura

## Tech Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Tailwind CSS 4** + custom neumorphism tokens
- **Framer Motion 13** — animace (page transitions, interactions)
- **Zustand 5** — global store (useDashboard)
- **React Router 7** — routing
- **KaTeX 0.18** — LaTeX rendering (MathFormula)
- **Lucide** (`lucide-react`) — ikony
- **Radix Tooltip** — accessible tooltips
- **Vaul** — mobile drawer
- **Sonner** — toast notifications
- **Recharts 3** — grafy
- **NumberFlow** — animované čísla

## Store (Zustand)

`webapp/src/store/useDashboard.ts` — jediný zdroj pravdy.

```typescript
interface DashboardState {
  // Core
  weeks: Week[]
  projects: Project[]
  notes: Note[]
  tasks: Task[]
  resources: Resource[]
  roadmap: RoadmapStage[]
  dark: boolean
  
  // Planner (aditivní)
  monthlyGoals: MonthlyGoal[]
  habits: Habit[]
  
  // Knowledge Hub (aditivní)
  diary: DiaryEntry[]
  library: LibraryItem[]
  observations: Observation[]
  
  // Actions (mutace)
  toggleWeek, setWeekStatus, resetWeeks, ...
  addProject, setProjectStatus, ...
  addNote, updateNote, deleteNote, togglePin, ...
  addTask, toggleTask, deleteTask, ...
  ...
}

export const STORAGE_KEY = "astrophysics-dashboard-v3"
```

- Persistence: `localStorage` (s migrací z `v2`).
- Export/Import: `exportState()` / `importState(json)`.
- SRS: samostatný klíč `astrophysics.srs.v1` (localStorage).

## Routing

`webapp/src/App.tsx` — lazy-loaded stránky (Suspense + Skeleton fallback).

```
/ (ObservatoryPage)
  /systems
  /gw
  /prehled (OverviewPage)
  /studies
  /projects
  /research
  /tasks
  /resources
  /roadmap
  /lab
  /viz
  /ladder
  /learn
  /settings
  /install
  * → NotFoundPage
```

Layout wrapper: `LayoutPage` (Shell + Topbar + DockBar + children).

## Komponenty

### UI Primitives (`webapp/src/components/ui/`)

| Komponenta | Účel |
|---|---|
| `NeuButton`, `NeuInput`, `NeuCard`, `NeuToggle` | Neumorfní UI |
| `NeuTabs`, `NeuModal`, `NeuTooltip`, `NeuBadge` | Komplexnější UI |
| `MathFormula` | KaTeX wrapper (trust:false, fallback) |
| `SectionHeader`, `StatCard`, `Skeleton` | Layout helpers |
| `ThemeToggle`, `ErrorBoundary` | App-level |

### Layout (`webapp/src/components/layout/`)

| Komponenta | Účel |
|---|---|
| `Shell` | Hlavní shell (SideNav + Main) |
| `Topbar` | Sticky header (title, theme, sync status) |
| `DockBar` | Mobile bottom dock (4 ikony + otvírač menu) |
| `MenuSheet` | Slide-out panel |
| `CommandPalette` | Cmd+K search |

### Pages (stránky)

Každá stránka v `webapp/src/pages/*.tsx` importuje UI a logiku.

### Science Lib (`webapp/src/lib/astro/`)

TypeScript port Python `astrophysics_lab`:

| Soubor | Portováno z |
|---|---|
| `constants.ts` | `constants.py` (data only) |
| `units.ts` | `units.py` |
| `orbital.ts` | `orbital.py` |
| `cosmology.ts` | `cosmology.py` |
| `photometry.ts` | `photometry.py` |
| `blackholes.ts` | — (pouze TS) |
| `compact.ts` | — (pouze TS) |
| `gw.ts` | — (pouze TS) |
| `exo.ts` | — (pouze TS) |
| `quantum.ts` | — (pouze TS) |
| `spectra.ts` | `photometry.py` (Planck) |
| `ladder.ts` | — (komplexní, z Swift) |

Cross-check: `tests/test_lab_crosscheck.py` porovnává Python referenci s `WEB_LAB_REFERENCE`; unit testy pro `lib/astro/` žijí v `lib/astro/__tests__/` (`compact.test.ts`, `gwCatalog.test.ts`).

## Sync Layer

`webapp/src/lib/sync/` — autentizace a workspace sync (viz [API Client](api/client.md)).

## Styling

- `webapp/src/styles/tokens.css` — design tokens (barvy, stíny, spacing, safe-area).
- `webapp/src/styles/instruments.css` — ovládací prvky; `atlas.css` — rám; `fieldbook.css` — studijní a pracovní stránky. Viz [Observatory atlas](../../design/OBSERVATORY-ATLAS.md).
- `webapp/src/index.css` — globální CSS (reset, fonty, reduced-motion, 44px touch targets).

## Motion

`webapp/src/lib/motion.ts` — sdílené animace Framer Motion:

- Easing: `easeOutExpo` `[0.16, 1, 0.3, 1]`.
- Přechod mezi stránkami v `atlas.css` se zapíná pouze při `prefers-reduced-motion: no-preference`; v `index.css` jsou globální pravidla omezení pohybu.
- Jen `transform` + `opacity` (GPU).
- Stagger: `useStagger()` (jen ≥ 1024 px, bez reduced-motion).
- Hover: `@media (hover: hover)` → `useCanHover()`.

## Testy

- `webapp/e2e/` - Playwright (274 testů v 35 souborech dle playwright --list; 274 je počet sebraných testů, ne provedených v jediném běhu - offline spec 09 je v plném lokálním běhu bez PWA_PREVIEW_URL přeskočen záměrně (skipped by design) a běží zvlášť nad preview buildem).
- Screenshot matrix: 5 breakpointů × light/dark × 4 stránky, 4 stavy a 6 pohledů na přístroje.
- QA gate: `npm run qa` (lokální; repo CI ho nespouští).
