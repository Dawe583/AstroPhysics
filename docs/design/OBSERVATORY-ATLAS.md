# Observatory atlas

The first view pairs a planet with its controls, a live lunar phase beside Earth, shortcuts to other instruments and a science feed. The transit plate and measurements follow the sky view. The Sun, Earth and Moon keep their own illumination. A reflection in the interface has no scientific meaning.

## Surface finishes

Choose **Settings → Appearance → Surface finish**. The default **Glass** uses a tinted, blurred backdrop on the navigation and a bevel on the controls. **Matte** uses the same geometry and an opaque navigation plate. **Classic** restores the earlier flat navigation. Each finish works independently of the Deep Space, Event Horizon and Aurora palettes and the light or dark theme. The browser remembers the choices under `astro-observatory-finish` and `astro-observatory-palette`. If storage is unavailable, the controls still work until reload.

- Use the palette for reflected light, the ringed planet mark and the current destination. Keep the text solid. Use Manrope for the shell, JetBrains Mono for instrument labels and the editorial type scale in the reader.
- Use gradients for the light falling on glass, rims and the simulated lens. Keep them out of measurement encodings. Preserve the plotted colours, units, scales, sources and the distinction between observations and simulations.
- Keep the disabled, active and keyboard-focus states legible. Honour high contrast, forced colours and reduced motion. Fall back to an opaque navigation surface when the browser lacks backdrop blur or requests reduced transparency.
- Surface variables live in `webapp/src/styles/optics.css`. The shape of the bar is in `DockGlass.tsx` and `dock.css`. The shared page frames and controls are in `instrumentSurfaces.css`.

## Navigation

The mobile bar has four pins around a fixed **Menu** button. Tap a shortcut or slide horizontally on the bar, then release over a destination. Moving away cancels the gesture. The lens shows a candidate during a slide. Only the current page gets `aria-current`. Ordinary vertical scrolling and pinch zoom remain available. On narrow screens with large text the four pins reflow into two rows.

Open **Menu → Edit bar**, select a position and then a destination. Choosing a pinned destination swaps it with the previous occupant. Save the result, or choose **Auto** to restore automatic selection. The sheet, the bar and the desktop rail share the same 26 destinations and icons. Search also finds individual models. Escape returns focus to Menu and following a link moves focus to the new page.

The older visual studies in `DESIGN.md` and `papers/astrophysics-design-system.tex` are historical references. Numerical work, study plans and platform requirements remain separate.

## Components and references

- [NASA Eyes](https://science.nasa.gov/eyes/) informs the relationship between the object and its controls; the orbital and stellar plates are original SVG, not NASA imagery.
- [Webb First Images](https://science.nasa.gov/mission/webb/webbs-first-images/) separates a subject from its provenance. Here the transit illustration is explicitly separate from the TESS series.
- [Observable Plot examples](https://observablehq.com/@observablehq/collection/plot-examples) informed the compact radius scale. Its axis stays fixed when changing the cut; numbers remain available as text, not color alone.
- [shadcn dashboard blocks](https://ui.shadcn.com/blocks/dashboard) and [Radix accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility) are structural references, not imported templates. Existing native controls and Vaul handle interaction.
- [Lucide](https://github.com/lucide-icons/lucide) supplies the common action vocabulary through the existing `lucide-react` package. [Tabler Icons](https://github.com/tabler/tabler-icons) was reviewed as an alternative, not added as a second dependency. There is no copied template, remote icon service or bundled icon repository.

## Route inventory

Every route uses the new frame, light/dark materials, typography, focus treatment and compact-screen navigation. The rail and sheet keep the primary sections, including the dark-matter and compact-object labs; the contextual pages are reached from the observation and the command palette. The distinction below describes what changed beyond the shared frame. It is not a claim that every nested editor was reimplemented.

| Route | Treatment | Retained behavior |
| --- | --- | --- |
| `/` | Planet selector, live feed, 1,088-trial epoch inspector, two interactive table views, evidence ledger | Checked-in TESS scan, catalog fold, method notes and sourced reading list |
| `/moon` | Three lunar observation modes, UTC time controls and a visibility planner | [Terrain credits, eclipse model, deep links and limits](../MOON.md) |
| `/experiments` | Model selector and controls for eight chapters | [80 experiments with equations, units and CSV export](../EXPERIMENTS.md) |
| `/kepler` | Orbit, speed plot and teaching mode | Two-body calculation and CSV export |
| `/gallery` and `/studio` | Framed interactive scenes and raised controls | Model choice, reading panel and presentations |
| `/sky` and `/archive` | Sky map and file archive | Catalogue navigation and saved files |
| `/lab` | Numbered calculator desk, instrument selector, new `?tab=star` with radius/mass gauges and redshift profile | Existing calculators, constants, workbench, blackbody, conversions and note storage |
| `/research` | Writing desk and visible note actions; `?tab=nicer` reading spread, two-state radius plot, linked chapters; `?tab=archiv` December 2026 audit cards | Notes, journal, source archive, other tools, math and Markdown download |
| `/viz` | Shareable instrument URLs. Drawn orbit; selectable H–R population and pinned pairs (`?tab=hr`); synthetic photometry (`?tab=lc`) and spectroscopy (`?tab=spec`); five synchronized expansion histories (`?tab=cosmo`). Keyboard cursors and complete sample tables. | Two-body solver, numerical integration, sample generation, detection algorithms and Studio renderer |
| `/dark-matter` | Rotation-curve explorer (disk + bulge + NFW/Burkert/Einasto), point-mass Einstein ring, published SI minima | Illustrative models and quoted 90% CL limits; not a galaxy fit or a new exclusion |
| `/compact-objects` | Kerr/Schwarzschild geometry, EHT M87* and Sgr A* ring comparison, labelled white-hole bounce cartoon, Hawking vs illustrative bounce clocks | Reuses existing ISCO and Hawking formulae; bounce times are a theoretical scale |
| `/systems` | Linked planet, radius and orbit readers with source rows; TESS time cursor; legible log axes and a keyboard reader for every plotted mass–radius point | Full local precision, missing errors, transit vs inferred radii, cadence gaps, original sample selection and deferred chart loading |
| `/gw` | Event reader in table sort order, a shared scale for three mass intervals within each event, textual bounds and direct source references | All 17 events, published offsets and units, separate distance, remnant availability, and calculated vs catalogue values |
| `/learn` | Topic index, two-sided recall desk, next-review intervals beside each grade and a separate review record | Existing card corpus, scheduling, grading and linked modules |
| `/ladder` | Keyboard-navigable method index and a dedicated measurement desk | Live distance calculations and learning text |
| `/studies` | Keyboard-navigable semester index with a read-only week preview, explicit open action and focused lesson sheets | Preview never edits progress; coursework, lesson modals, timer and task completion remain intact |
| `/prehled` | Daily study desk with a focused session, at-a-glance counts, links to studies, research and the new labs, plus compact archive cards | Study flow, activity history and timer |
| `/tasks` | Linked task composer, due dates, counted status filters and accessible list/board views | Task CRUD and persistence |
| `/projects` | Numbered project log with priority, tags, sorting, filters, card/list views and dedicated progress and status controls | Existing projects, links, editing, state and progress |
| `/resources` | Searchable reference shelf with host labels, type filters, card/list views and a collapsible add form | Links, categories, library operations and keyboard-accessible removal |
| `/roadmap` | Keyboard-navigable phase index and explicit milestone controls separate from navigation | Original study timeline and curriculum; not an internal UI plan |
| `/settings` | Keyboard-linked preference index, grouped display controls and a separate data panel with backup guidance and distinct reset action | Local preferences, explicit connection, notification permissions, backup and import/export |
| `/install` | Browser-specific steps, an ad-hoc signing notice at the download link and a platform readout distinguishing registration from offline availability | Existing install prompts, feature detection and published-asset conditions |
| Unknown route | Branded recovery and direct return action | Original catch-all route |

## Scientific boundaries

The neutron-star panel uses the Schwarzschild exterior at a specified mass and circumferential radius. Its reference circle is not a second surface or an internal event horizon. The optional presets are stored model points, not a continuous equation of state. Changing the inputs is not a new TOV run or a NICER fit. See [the compact-star redshift relation, Eq. 3.8](https://arxiv.org/pdf/2101.00415#page=16). In the reader, the common cutoff is a sensitivity comparison, not a shared prior or independent likelihood. Only the application's previously approved study summaries are used.

The H–R plate keeps the hot end on the left and uses logarithmic luminosity. Only the twelve named points are reference stars; the other 170 are generated. The expansion desk shows all 121 integration samples per curve, in time measured from the initial scale factor of 0.05. Presets do not add a curvature term; sums other than unity are flagged. The threshold action goes to the first recorded sample, not an interpolated crossing.

## Review protocol

- Inspect the default and altered state, not just a static hero. Verify both themes, Czech and English controls, keyboard movement, contrast, safe area and reduced motion.
- Check every route and the two science deep links at 320, 360, 390, 768, 1024, 1280 and 1440 px. Long formulae and data tables can scroll within labeled regions.
- Compare the 40 full-page reference images, four interaction states and six mobile/desktop instrument views independently before updating visual expectations. Use the real production bundle for offline and cold-start checks.
