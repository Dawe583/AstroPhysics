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
  {
    id: "eyepiece",
    title: ["Zvětšení", "Magnification"],
    input: ["Ohnisko okuláru", "Eyepiece focal length"],
    inputUnit: "mm",
    unit: "×",
    range: [4.0, 20.0, 40.0, 50.0],
    formula: "M = F/f",
    note: ["Objektiv má ohniskovou vzdálenost jeden metr.", "Objective focal length is one metre."],
    evaluate: (x) => 1000/x,
  },
  {
    id: "pupil",
    title: ["Výstupní pupila", "Exit pupil"],
    input: ["Zvětšení", "Magnification"],
    inputUnit: "×",
    unit: "mm",
    range: [25.0, 100.0, 400.0, 2.0],
    formula: "p = D/M",
    note: ["Svazek za okulárem dalekohledu o průměru 200 mm.", "Beam behind the eyepiece of a 200 mm telescope."],
    evaluate: (x) => 200/x,
  },
] satisfies Experiment[];
