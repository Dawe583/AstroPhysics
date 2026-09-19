# Architecture Diagrams

ASCII diagrams for system architecture, data flows, and component relationships.

---

## System Map

```
┌──────────────────────────────────────────────────────────────────────┐
│                         PRACOVNÍ PROSTOR                              │
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────────┐  │
│  │  webapp/     │  │  server/     │  │  swift/                       │  │
│  │  React + TS  │  │  FastAPI     │  │  SwiftUI (iOS + macOS)        │  │
│  │  (PWA)       │  │  (REST)      │  │  (TODO stubs)                 │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────────────────┘  │
│         │                 │                                          │
│         │ REST (same-     │                                          │
│         │ origin cookie)  │                                          │
│         ▼                 ▼                                          │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  PostgreSQL / SQLite (users, sessions, snapshots)             │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌──────────────────────┐  ┌─────────────────────────────────────┐  │
│  │  src/astrophysics_lab/│  │  webapp/src/lib/astro/             │  │
│  │  Python (reference)   │  │  TypeScript (web)                  │  │
│  │                       │  │                                     │  │
│  │  constants.py         │  │  constants.ts (data only)          │  │
│  │  units.py             │  │  units.ts                           │  │
│  │  orbital.py           │  │  orbital.ts                         │  │
│  │  cosmology.py         │  │  cosmology.ts                       │  │
│  │  photometry.py        │  │  photometry.ts                      │  │
│  │                       │  │  + extended (blackholes, compact,  │  │
│  │                       │  │    gw, exo, quantum, spectra,      │  │
│  │                       │  │    ladder)                          │  │
│  └──────────────────────┘  └─────────────────────────────────────┘  │
│                ▲                      ▲                              │
│                │ cross-check           │                              │
│                └──────────────────────┘                              │
│                     tests/test_lab_crosscheck.py                      │
└──────────────────────────────────────────────────────────────────────┘
