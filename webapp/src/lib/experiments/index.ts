import type { Experiment } from "./types";

const files = import.meta.glob<{ default: Experiment[] }>("./series/*.ts", {
  eager: true,
});
export const series = Object.keys(files)
  .sort()
  .map((key) => files[key].default);
