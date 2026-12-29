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
] satisfies Experiment[];
