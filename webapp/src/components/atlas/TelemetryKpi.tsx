import NumberFlow from "@number-flow/react";
import type { IconType } from "@/lib/icons";

export interface TelemetryKpiProps {
  label: string;
  value: number;
  unit?: string;
  digits?: number;
  icon?: IconType;
  caption?: string;
}

/** Animated instrument readout. NumberFlow respects the surrounding MotionConfig. */
export function TelemetryKpi({ label, value, unit, digits = 2, icon: Icon, caption }: TelemetryKpiProps) {
  const extreme = Number.isFinite(value) && (Math.abs(value) >= 1e6 || (value !== 0 && Math.abs(value) < 1e-3));
  const shown = extreme ? value.toExponential(3) : null;
  return (
    <div className="atlas-kpi" role="group" aria-label={`${label}: ${shown ?? value}${unit ? ` ${unit}` : ""}`}>
      <div className="atlas-kpi-label">
        {Icon && <Icon size={16} aria-hidden="true" />}
        <span>{label}</span>
      </div>
      <div className="atlas-kpi-value">
        {shown ?? <NumberFlow value={value} format={{ maximumFractionDigits: digits, minimumFractionDigits: digits }} />}
        {unit && <span className="atlas-kpi-unit">{unit}</span>}
      </div>
      {caption && <p className="atlas-kpi-caption">{caption}</p>}
    </div>
  );
}
