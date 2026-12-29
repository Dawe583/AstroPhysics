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
  {
    id: "quantum",
    title: ["Energie fotonu", "Photon energy"],
    input: ["Vlnová délka", "Wavelength"],
    inputUnit: "nm",
    unit: "eV",
    range: [100.0, 500.0, 800.0, 2.48],
    formula: "E = hc/λ",
    note: ["Ultrafialový foton má víc energie než červený.", "An ultraviolet photon carries more energy than a red one."],
    evaluate: (x) => 1239.84198/x,
  },
  {
    id: "radio",
    title: ["Rádiová anténa", "Radio antenna"],
    input: ["Frekvence", "Frequency"],
    inputUnit: "MHz",
    unit: "m",
    range: [50.0, 100.0, 1500.0, 1.499],
    formula: "L = c/2ν",
    note: ["Ideální půlvlnný dipól bez koncových korekcí.", "Ideal half-wave dipole without end corrections."],
    evaluate: (x) => 149.896229/x,
  },
] satisfies Experiment[];
