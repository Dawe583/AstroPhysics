import type { Experiment } from "../types";

export default [
  {
    id: "rocket",
    title: ["Raketová rovnice", "Rocket equation"],
    input: ["Poměr hmotností", "Mass ratio"],
    inputUnit: "×",
    unit: "km/s",
    range: [1.0, 3.0, 10.0, 3.296],
    formula: "Δv = vₑ ln(m₀/m₁)",
    note: ["Výtoková rychlost 3 km/s, bez gravitačních ztrát.", "Exhaust speed 3 km/s, ignoring gravity losses."],
    evaluate: (x) => 3*Math.log(x),
  },
] satisfies Experiment[];
