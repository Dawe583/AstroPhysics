import type { Experiment } from "../types";

export default [
  {
    id: "weight",
    title: ["Tíha na povrchu", "Surface weight"],
    input: ["Hmotnost tělesa", "Body mass"],
    inputUnit: "M⊕",
    unit: "m/s²",
    range: [0.1, 2.0, 5.0, 19.64],
    formula: "g = GM/R²",
    note: ["Poloměr zůstává stejný jako u Země.", "Radius stays equal to Earth’s."],
    evaluate: (x) => 9.82*x,
  },
  {
    id: "density",
    title: ["Stlačená Země", "Compressed Earth"],
    input: ["Poloměr", "Radius"],
    inputUnit: "R⊕",
    unit: "g/cm³",
    range: [0.5, 1.0, 3.0, 5.514],
    formula: "ρ = 3M/(4πR³)",
    note: ["Při stejné hmotnosti roste hustota s třetí mocninou zmenšení.", "At fixed mass, halving radius increases density eightfold."],
    evaluate: (x) => 5.514/x**3,
  },
  {
    id: "horizon",
    title: ["Obzor z výšky", "Horizon distance"],
    input: ["Výška očí", "Eye height"],
    inputUnit: "m",
    unit: "km",
    range: [1.0, 100.0, 2000.0, 35.696],
    formula: "d = √(2Rh + h²)",
    note: ["Přímá vzdálenost k obzoru na kulové Zemi bez refrakce.", "Straight distance to the horizon on spherical Earth without refraction."],
    evaluate: (x) => Math.sqrt(12.742*x+(x/1000)**2),
  },
] satisfies Experiment[];
