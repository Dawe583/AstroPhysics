import type { ComponentPropsWithoutRef, CSSProperties } from "react";

type EtchedRangeProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "value" | "min" | "max" | "className" | "style"> & {
  min: number;
  max: number;
  value: number;
};

/** Native keyboard steps, touch and accessible values; paint follows the controlled input. */
export function EtchedRange({ min, max, value, ...props }: EtchedRangeProps) {
  const travel = ((value - min) / (max - min)) * 100;
  return (
    <input {...props} type="range" className="etched-range" min={min} max={max} value={value}
      style={{ "--travel": travel + "%" } as CSSProperties} />
  );
}
