import type { Experiment } from "../types";

export default [
  {
    id: "hubble",
    title: ["Hubbleův zákon", "Hubble flow"],
    input: ["Vzdálenost", "Distance"],
    inputUnit: "Mpc",
    unit: "km/s",
    range: [1.0, 100.0, 300.0, 7000.0],
    formula: "v ≈ H₀d",
    note: ["Lokální aproximace pro H₀ = 70 km/s/Mpc bez vlastního pohybu.", "Local approximation with H₀ = 70 km/s/Mpc, ignoring peculiar motion."],
    evaluate: (x) => 70*x,
  },
  {
    id: "scale",
    title: ["Měřítko vesmíru", "Cosmic scale factor"],
    input: ["Rudý posuv", "Redshift"],
    inputUnit: "z",
    unit: "a",
    range: [0.0, 3.0, 10.0, 0.25],
    formula: "a = 1/(1 + z)",
    note: ["Dnešní měřítko je jedna. Při z = 3 byly vzdálenosti mezi spolu se rozpínajícími body čtvrtinové.", "The present scale is one. At z = 3 proper distances between comoving points were a quarter as large."],
    evaluate: (x) => 1/(1+x),
  },
  {
    id: "cmb",
    title: ["Teplota reliktního záření", "CMB temperature"],
    input: ["Rudý posuv", "Redshift"],
    inputUnit: "z",
    unit: "K",
    range: [0.0, 9.0, 1100.0, 27.255],
    formula: "T = T₀(1 + z)",
    note: ["Rozpínání prodlužuje vlny a ochlazuje reliktní záření.", "Expansion stretches wavelengths and cools the background."],
    evaluate: (x) => 2.7255*(1+x),
  },
] satisfies Experiment[];
