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
  {
    id: "thrust",
    title: ["Tah motoru", "Engine thrust"],
    input: ["Průtok paliva", "Mass flow"],
    inputUnit: "kg/s",
    unit: "kN",
    range: [1.0, 10.0, 100.0, 30.0],
    formula: "F = ṁvₑ",
    note: ["Výtoková rychlost je 3 km/s, tlakový člen zanedbán.", "Exhaust speed is 3 km/s, ignoring pressure thrust."],
    evaluate: (x) => 3*x,
  },
  {
    id: "fuel",
    title: ["Doba zážehu", "Burn duration"],
    input: ["Průtok paliva", "Mass flow"],
    inputUnit: "kg/s",
    unit: "s",
    range: [1.0, 20.0, 80.0, 50.0],
    formula: "t = m/ṁ",
    note: ["Motor spotřebovává tunu pohonných látek konstantním průtokem.", "A constant flow drains one tonne of propellant."],
    evaluate: (x) => 1000/x,
  },
] satisfies Experiment[];
