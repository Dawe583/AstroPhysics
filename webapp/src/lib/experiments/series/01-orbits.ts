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
  {
    id: "circle",
    title: ["Kruhová rychlost", "Circular speed"],
    input: ["Vzdálenost od Slunce", "Solar distance"],
    inputUnit: "AU",
    unit: "km/s",
    range: [0.2, 1.0, 5.0, 29.78],
    formula: "v = √(GM/r)",
    note: ["Na vzdálenější kružnici stačí pomalejší pohyb.", "A wider circular orbit needs less speed."],
    evaluate: (x) => 29.78/Math.sqrt(x),
  },
  {
    id: "peri",
    title: ["Přísluní", "Perihelion"],
    input: ["Excentricita", "Eccentricity"],
    inputUnit: "",
    unit: "AU",
    range: [0.0, 0.3, 0.9, 0.7],
    formula: "q = a(1 − e)",
    note: ["Poloosa je 1 AU. Vyšší excentricita přibližuje přísluní.", "At a fixed 1 AU axis, eccentricity brings perihelion closer."],
    evaluate: (x) => 1-x,
  },
] satisfies Experiment[];
