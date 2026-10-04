# Astrophysics

Research workspace for **stellar systems within 30 light-years of Earth**, and for
the mission-design work that follows from picking targets in that volume.

This repository is the **superproject**. It holds no source of its own — the work
lives in the two nested repositories below.

## Repositories

| repository | what it holds |
|---|---|
| [`Dejvyq/astrophysics-exoplanets`](https://gitlab.com/Dejvyq/astrophysics-exoplanets) | ECSV catalogues from NASA Exoplanet Archive / ESA Gaia, TAP fetchers in `src/`, and the per-system research notes in `notes/` |
| [`Dejvyq/astrophysics-astro-studio`](https://gitlab.com/Dejvyq/astrophysics-astro-studio) | AstroPhysics Studio — 41 panels, 675 machine-verified checks, every plot a `CHARTS.create` canvas with crosshair, table fallback and screen-reader support |

Active branch for the 30 ly study: **`feature/astro-studio`** in both.

## The nested repositories are not submodules

This superproject tracks `astro-studio` and `exoplanets` as gitlinks (mode
`160000`), and there is **no `.gitmodules`**. That is deliberate — see the outer
history, "Keep nested repos out of the outer index". Cloning this repository alone
therefore gives you two empty directories.

Clone the two repositories directly:

```
git clone https://gitlab.com/Dejvyq/astrophysics-exoplanets.git
git clone https://gitlab.com/Dejvyq/astrophysics-astro-studio.git
```

## What is in progress

- Target selection across the 102 known planets inside 30 ly. Eight systems pass the
  settleability filter; Alpha Centauri is the first.
- Trajectory design and Monte Carlo uncertainty propagation for a probe to that
  system. Not started.