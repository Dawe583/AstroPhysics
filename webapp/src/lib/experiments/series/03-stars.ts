import type { Experiment } from "../types";

export default [
  {
    id: "wien",
    title: ["Barva hvězdy", "Stellar colour"],
    input: ["Teplota", "Temperature"],
    inputUnit: "K",
    unit: "nm",
    range: [2500.0, 5800.0, 20000.0, 499.6],
    formula: "λₘₐₓ = b/T",
    note: ["Maximum spektra černého tělesa na jednotku vlnové délky.", "Blackbody peak per unit wavelength."],
    evaluate: (x) => 2897772/x,
  },
  {
    id: "surface",
    title: ["Výkon fotosféry", "Photosphere flux"],
    input: ["Teplota", "Temperature"],
    inputUnit: "K",
    unit: "MW/m²",
    range: [2000.0, 5772.0, 9000.0, 62.94],
    formula: "F = σT⁴",
    note: ["Dvakrát teplejší černé těleso září z jednotky plochy šestnáctkrát víc.", "Double the temperature for sixteen times the emitted flux."],
    evaluate: (x) => 5.670374419e-14*x**4,
  },
  {
    id: "giant",
    title: ["Růst obra", "Giant expansion"],
    input: ["Poloměr", "Radius"],
    inputUnit: "R☉",
    unit: "L☉",
    range: [1.0, 10.0, 100.0, 100.0],
    formula: "L/L☉ = (R/R☉)²",
    note: ["Povrchová teplota se drží na hodnotě Slunce.", "Surface temperature stays solar."],
    evaluate: (x) => x*x,
  },
] satisfies Experiment[];
