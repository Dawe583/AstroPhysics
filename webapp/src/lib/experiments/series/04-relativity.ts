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
] satisfies Experiment[];
