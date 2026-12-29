import type { Experiment } from "../types";

export default [
  {
    id: "blackhole",
    title: ["Horizont událostí", "Event horizon"],
    input: ["Hmotnost", "Mass"],
    inputUnit: "M☉",
    unit: "km",
    range: [1.0, 10.0, 100.0, 29.53],
    formula: "rₛ = 2GM/c²",
    note: ["Schwarzschildův poloměr nerotující černé díry.", "Schwarzschild radius for a nonrotating black hole."],
    evaluate: (x) => 2.953*x,
  },
  {
    id: "isco",
    title: ["Poslední stabilní kružnice", "Innermost stable orbit"],
    input: ["Hmotnost", "Mass"],
    inputUnit: "M☉",
    unit: "km",
    range: [1.0, 10.0, 80.0, 88.59],
    formula: "r = 3rₛ",
    note: ["Pro částici u nerotující díry leží mez stability na třech poloměrech horizontu.", "For a particle near a static hole, stability ends at three horizon radii."],
    evaluate: (x) => 8.859*x,
  },
  {
    id: "photon",
    title: ["Fotonová sféra", "Photon sphere"],
    input: ["Hmotnost", "Mass"],
    inputUnit: "M☉",
    unit: "km",
    range: [1.0, 10.0, 50.0, 44.295],
    formula: "r = 1,5rₛ",
    note: ["Kruhová dráha světla u Schwarzschildovy díry je nestabilní.", "Circular light paths around a Schwarzschild hole are unstable."],
    evaluate: (x) => 4.4295*x,
  },
] satisfies Experiment[];
