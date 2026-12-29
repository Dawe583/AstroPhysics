import type { Experiment } from "../types";

export default [
  {
    id: "rayleigh",
    title: ["Rozlišení dalekohledu", "Diffraction limit"],
    input: ["Průměr", "Aperture"],
    inputUnit: "mm",
    unit: "arcsec",
    range: [40.0, 200.0, 500.0, 0.692],
    formula: "θ = 1,22 λ/D",
    note: ["Rayleighovo kritérium při 550 nm bez atmosférického neklidu.", "Rayleigh criterion at 550 nm without atmospheric seeing."],
    evaluate: (x) => 138.405/x,
  },
] satisfies Experiment[];
