import type { Experiment } from "../types";

export default [
  {
    id: "year",
    title: ["Rok na jiné planetě", "Planetary year"],
    input: ["Velká poloosa", "Semi-major axis"],
    inputUnit: "AU",
    unit: "yr",
    range: [0.2, 4.0, 12.0, 8.0],
    formula: "T = a³ᐟ²",
    note: ["U Slunce znamená čtyřnásobná poloosa osmkrát delší rok.", "Around the Sun, quadrupling the axis makes the year eight times longer."],
    evaluate: (x) => x**1.5,
  },
] satisfies Experiment[];
