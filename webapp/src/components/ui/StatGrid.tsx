import { memo } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";
import NumberFlow from "@number-flow/react";

export interface StatGridItem {
  id: string;
  label: string;
  value: string | number;
  sub?: string;
  icon?: IconType;
  tone?: "indigo" | "green" | "blue" | "orange" | "violet" | "red";
  trend?: { value: string; up?: boolean };
  glow?: boolean;
}

export interface StatGridProps {
  items: StatGridItem[];
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  gap?: number;
}

const toneGradients: Record<NonNullable<StatGridItem["tone"]>, string> = {
  indigo: "linear-gradient(135deg, var(--nm-accent), var(--nm-accent-2))",
  green: "linear-gradient(135deg, var(--nm-green), #a78bfa)",
  blue: "linear-gradient(135deg, var(--nm-blue), #60a5fa)",
  orange: "linear-gradient(135deg, var(--nm-orange), #fbbf24)",
  violet: "linear-gradient(135deg, var(--nm-violet), #a78bfa)",
  red: "linear-gradient(135deg, var(--nm-red), #f87171)",
};

function StatGridInner({ items, className, columns = 3, gap = 4 }: StatGridProps) {
  const colClasses: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div
      className={cn(
        "nm-card-group grid",
        colClasses[columns],
        className
      )}
      style={{ gap: `${gap * 4}px` }}
      role="list"
      aria-label="Statistics"
    >
      {items.map((item, index) => {
        const gradient = toneGradients[item.tone || "indigo"];
        return (
          <motion.article
            key={item.id}
            variants={fadeUp}
            custom={index * 50}
            className={cn(
              "nm-card-hover nm-raised relative overflow-hidden p-5",
              item.glow && "hover:shadow-[var(--shadow-l2)] hover:-translate-y-1"
            )}
            role="listitem"
          >
            {/* Gradient top accent */}
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{ background: gradient }}
              aria-hidden="true"
            />
            <div className="relative flex items-start gap-4">
              {item.icon && (
                <div
                  className="flex-shrink-0 p-3 rounded-xl"
                  style={{ background: `${gradient}20` }}
                >
                  <item.icon
                    className="h-6 w-6"
                    style={{ color: gradient.split(",")[0].replace("linear-gradient(135deg, ", "") }}
                    aria-hidden="true"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--nm-muted)] truncate">{item.label}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <NumberFlow
                    value={typeof item.value === "number" ? item.value : parseFloat(item.value.toString().replace(/[^0-9.-]/g, "")) || 0}
                    className="font-display text-2xl font-bold text-[var(--nm-text)] tnum"
                    format={{ maximumFractionDigits: 0 }}
                  />
                  {item.trend && (
                    <span
                      className={cn(
                        "text-sm font-semibold flex items-center gap-1",
                        item.trend.up ? "text-[var(--nm-green)]" : "text-[var(--nm-red)]"
                      )}
                    >
                      {item.trend.up ? "▲" : "▼"}
                      {item.trend.value}
                    </span>
                  )}
                </div>
                {item.sub && (
                  <p className="mt-1 text-xs text-[var(--nm-muted)] truncate">{item.sub}</p>
                )}
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

export const StatGrid = memo(StatGridInner);
StatGrid.displayName = "StatGrid";
