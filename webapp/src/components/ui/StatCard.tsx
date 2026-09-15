import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp, transitionHover, useCanHover } from "@/lib/motion";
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
  indigo: "text-[#0ea5a4] dark:text-[#2dd4bf]",
  green: "text-[#10b981]",
  blue: "text-[#3b82f6]",
  orange: "text-[#f59e0b]",
};

const toneBg: Record<NonNullable<StatCardProps["tone"]>, string> = {
  indigo: "bg-[rgba(14,165,164,0.1)]",
  green: "bg-[rgba(16,185,129,0.1)]",
  blue: "bg-[rgba(59,130,246,0.1)]",
  orange: "bg-[rgba(245,158,11,0.12)]",
};

export function StatCard({ label, value, sub, icon: IconCmp, tone = "indigo", delay = 0, className, trend, glow = false }: StatCardProps) {
  const canHover = useCanHover();
  return (
    <motion.div
      variants={fadeUp} initial="hidden" animate="show" custom={delay}
      whileHover={canHover ? { y: -3 } : undefined}
      transition={transitionHover}
      role="group" aria-label={`${label}: ${value}`}
      data-depth={glow ? 2 : 1}
      className={cn(glow ? "nm-glow-card" : "nm-raised", "flex flex-col gap-4 p-6", className)}
    >
      <div className="flex items-center justify-between">
        <div className={cn("nm-raised-sm flex h-11 w-11 items-center justify-center rounded-[12px]", toneBg[tone])}>
          <IconCmp size={20} weight="light" aria-hidden="true" className={toneColor[tone]} />
        </div>
        {trend && (
          <span className={cn("tnum mono rounded-full px-2.5 py-1 text-[11px] font-bold", trend.up ? "bg-[rgba(16,185,129,0.12)] text-[#10b981]" : "bg-[rgba(239,68,68,0.1)] text-[var(--nm-red)]")} aria-label={`Trend ${trend.value}`}>
            {trend.up ? "▲ " : "▼ "}{trend.value}
          </span>
        )}
      </div>
      <div>
        <div className="display tnum text-3xl font-bold tracking-tight text-[var(--nm-text)]">
          {typeof value === "number" ? <NumberFlow value={value} /> : value}
        </div>
        <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--nm-muted)]">{label}</div>
        {sub && <div className="mt-0.5 text-xs text-[var(--nm-muted)]">{sub}</div>}
      </div>
    </motion.div>
  );
}
