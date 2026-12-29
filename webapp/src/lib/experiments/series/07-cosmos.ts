import type { Experiment } from "../types";

export default [
  {
    id: "hubble",
    title: ["Hubbleův zákon", "Hubble flow"],
    input: ["Vzdálenost", "Distance"],
    inputUnit: "Mpc",
    unit: "km/s",
    range: [1.0, 100.0, 300.0, 7000.0],
    formula: "v ≈ H₀d",
    note: ["Lokální aproximace pro H₀ = 70 km/s/Mpc bez vlastního pohybu.", "Local approximation with H₀ = 70 km/s/Mpc, ignoring peculiar motion."],
    evaluate: (x) => 70*x,
  },
] satisfies Experiment[];
