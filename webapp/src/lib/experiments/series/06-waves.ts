import type { Experiment } from "../types";

export default [
  {
    id: "frequency",
    title: ["Frekvence světla", "Light frequency"],
    input: ["Vlnová délka", "Wavelength"],
    inputUnit: "nm",
    unit: "THz",
    range: [300.0, 600.0, 900.0, 499.65],
    formula: "ν = c/λ",
    note: ["Frekvence ve vakuu je nepřímo úměrná vlnové délce.", "Vacuum frequency varies inversely with wavelength."],
    evaluate: (x) => 299792.458/x,
  },
] satisfies Experiment[];
