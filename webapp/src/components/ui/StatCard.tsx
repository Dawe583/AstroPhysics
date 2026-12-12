import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";
import NumberFlow from "@number-flow/react";

export interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: IconType;
  tone?: "indigo" | "green" | "blue" | "orange";
  delay?: number;
  className?: string;
  trend?: { value: string; up?: boolean };
  glow?: boolean;
}

const toneColor: Record<NonNullable<StatCardProps["tone"]>, string> = {
  indigo: "text-[var(--nm-tone-indigo)]",
  green: "text-[var(--nm-tone-green)]",
  blue: "text-[var(--nm-tone-blue)]",
  orange: "text-[var(--nm-tone-orange)]",
};

export function StatCard({ label, value, sub, icon: IconCmp, tone = "indigo", className, trend, glow = false }: StatCardProps) {
  return (
    <div role="group" aria-label={`${label}: ${value}`} data-depth={glow ? 2 : 1}
      className={cn("field-meter", className)}>
      <div className="field-meter-label">
        <IconCmp size={17} aria-hidden="true" className={toneColor[tone]} />
        {label}
      </div>
      <div className="field-meter-value">
        {typeof value === "number" ? <NumberFlow value={value} /> : value}
        {trend && (
          <span className={trend.up ? "text-[var(--nm-green)]" : "text-[var(--nm-red)]"} aria-label={`Trend ${trend.value}`}>
            {trend.up ? "▲ " : "▼ "}{trend.value}
          </span>
        )}
      </div>
      {sub && <div className="field-meter-caption">{sub}</div>}
    </div>
  );
}
