# AstroLab UI library research

Updated: 2026-09-15. Target: Vite 8, React 19, TypeScript 6, Tailwind CSS 4.

## Evidence and selection

Primary documentation was checked directly through the Fetch MCP. Package versions, licenses, and React peer ranges were verified against the npm registry.

| Library | Verified version | License | React 19 | AstroLab use |
|---|---:|---|---|---|
| Framer Motion | 13.3.0 | MIT | yes | existing page transitions and interaction feedback |
| Radix Tooltip | 1.2.16 | MIT | yes | accessible tooltip focus/keyboard/collision behavior |
| Vaul | 1.1.2 | MIT | yes | native-feeling mobile drawer with drag and focus management |
| Sonner | 2.0.8 | MIT | yes | non-blocking system notifications replacing browser alerts |
| NumberFlow | 0.6.2 | MIT | yes | animated dashboard metrics; honors reduced motion |
| Phosphor Icons | 2.1.10 | MIT | yes | consistent icon system already used throughout the app |
| Recharts | 3.10.1 | MIT | yes | existing responsive scientific charts |
| React Day Picker | 10.0.1 | MIT | yes | existing accessible date selection |
| cmdk | 1.1.1 | MIT | yes | recommended future replacement for the custom command list |
| TanStack Table | 9.2.4 | MIT | yes | recommended when data tables gain sorting/filtering/virtualization |
| dnd-kit | 6.3.1 | MIT | yes | recommended for accessible Kanban reordering |
| Embla Carousel | 8.6.0 | MIT | yes | optional for mobile chart rails only if native scroll-snap becomes insufficient |
| React Three Fiber | 9.7.0 | MIT | yes | optional; not added because an always-on WebGL hero hurts PWA size and battery |
| Drei | 10.7.8 | MIT | yes | same constraint as React Three Fiber |
| Spline React | 4.1.0 | package metadata has no license | yes | rejected for core UI: hosted scene/runtime, offline and licensing uncertainty |
| Lenis | 1.3.26 | MIT | yes | rejected: native scrolling is better for accessibility and Apple-like behavior |
| GSAP | 3.15.0 | custom no-charge license | yes | rejected: Motion already covers the app and avoids two animation runtimes |

## Copy-paste registries reviewed

- **shadcn/ui**: open-code distribution platform with accessible primitives and a registry. Strong choice for dialog, drawer, table, tooltip, tabs, and command patterns. AstroLab keeps its existing Neu components but adopts the same primitive-first approach.
- **Aceternity UI**: 200+ React/Tailwind/Motion landing-page components. Useful as visual reference, but many effects are marketing-oriented and too animated for a scientific dashboard.
- **Magic UI**: animated shadcn-style blocks. Use only isolated effects; avoid marquee, particles, beams, and autoplay loops in the product shell.
- **Motion Primitives**: useful composable text and layout motion patterns. Existing Motion integration already covers the needed interactions.
- **Origin UI / Kokonut UI / Cult UI / BKlit UI**: copy-paste registries rather than stable runtime dependencies. Good sources for isolated patterns, but imported code still needs accessibility and bundle review.
- **Dribbble**: inspiration marketplace, not a component library. Do not copy untested visual concepts as production controls.

## Recommended set for AstroLab

1. Radix for behavior-heavy accessible primitives.
2. Vaul for the mobile menu sheet.
3. Sonner for notifications.
4. NumberFlow for numeric metrics.
5. Motion for short state transitions only.
6. Phosphor for one consistent icon language.
7. Recharts for scientific plots.
8. Native CSS Grid, scroll-snap, and design tokens for layout and materials.

This gives the app tested interaction behavior without mixing several incompatible visual systems. "Use more libraries" is not treated as a reason to ship duplicate button/card packages or multiple animation runtimes.

## Font research

| Family | License | Character | Decision |
|---|---|---|---|
| Chakra Petch | SIL OFL | angular technical display, distinctive numerals | selected for headings and display data |
| Sora | SIL OFL | geometric variable UI face, readable at small sizes | selected for body and controls |
| JetBrains Mono | SIL OFL | clear scientific/code numerals, tabular feel | selected for telemetry and formulas |
| Oxanium | SIL OFL | more overt sci-fi display | viable alternate, less readable for Czech headings |
| Exo 2 | SIL OFL | technical variable sans | viable alternate, softer identity |
| Geist | SIL OFL | polished neutral product UI | rejected because the brief asks for a stronger futuristic voice |

Bundled locally with `@fontsource/*` Latin Extended WOFF2 files; no runtime font request goes to Google, and Czech glyphs work offline.

## Sources

- https://ui.shadcn.com/docs
- https://www.radix-ui.com/primitives/docs/overview/introduction
- https://motion.dev/docs/react
- https://sonner.emilkowal.ski/
- https://number-flow.barvian.me/
- https://ui.aceternity.com/
- https://magicui.design/
- https://registry.npmjs.org/
