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
] satisfies Experiment[];
