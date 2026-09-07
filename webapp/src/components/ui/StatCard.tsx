import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp, transitionSmooth } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: IconType;
  tone?: "indigo" | "green" | "blue" | "orange";
  delay?: number;
  className?: string;
}

const toneColor: Record<NonNullable<StatCardProps["tone"]>, string> = {
  indigo: "text-[#0ea5a4]",
  green: "text-[#10b981]",
  blue: "text-[#3b82f6]",
  orange: "text-[#f59e0b]",
};

export function StatCard({ label, value, sub, icon: IconCmp, tone = "indigo", delay = 0, className }: StatCardProps) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      custom={delay}
      transition={{ ...transitionSmooth, delay }}
      className={cn("nm-raised flex flex-col gap-4 p-6", className)}
    >
      <div className="nm-raised-sm flex h-11 w-11 items-center justify-center rounded-[0.9rem]">
        <IconCmp size={20} weight="light" className={toneColor[tone]} />
      </div>
      <div>
        <div className="display tnum text-3xl font-bold tracking-tight text-[var(--nm-text)]">{value}</div>
        <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--nm-muted)]">
          {label}
        </div>
        {sub && <div className="mt-0.5 text-xs text-[var(--nm-muted)]">{sub}</div>}
      </div>
    </motion.div>
  );
}
