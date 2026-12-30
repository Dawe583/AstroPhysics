import { useState } from "react";
import type { Experiment } from "@/lib/experiments/types";
export function ExampleDial({ item, en }: { item: Experiment; en: boolean }) {
  const [min, initial, max] = item.range;
  const [x, set] = useState(initial);
  const format = (n: number) =>
    n.toLocaleString(en ? "en" : "cs", { maximumSignificantDigits: 5 });
  return (
    <div className="example-dial">
      <label>
        {item.input[en ? 1 : 0]} · {format(x)} {item.inputUnit}
        <input
          type="range"
          min={min}
          max={max}
          step="any"
          value={x}
          onChange={(event) => set(event.target.valueAsNumber)}
        />
      </label>
      <output>
        {format(item.evaluate(x))} {item.unit}
      </output>
      <button onClick={() => set(initial)}>{en ? "Reset" : "Obnovit"}</button>
    </div>
  );
}
