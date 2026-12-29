export type TextPair = [string, string];
export interface Experiment {
  id: string;
  title: TextPair;
  input: TextPair;
  inputUnit: string;
  unit: string;
  formula: string;
  note: TextPair;
  // Minimum, initial value, maximum and rounded reference result at the initial value.
  range: [number, number, number, number];
  evaluate: (x: number) => number;
}
