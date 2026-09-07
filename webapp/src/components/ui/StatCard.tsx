import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  tone?: "indigo" | "green" | "blue" | "orange";
  delay?: number;
  className?: string;
}

const toneColor: Record<NonNullable<StatCardProps["tone"]>, string> = {
  indigo: "text-[var(--nm-accent)]",
  green: "text-[var(--nm-green)]",
  blue: "text-[var(--nm-blue)]",
  orange: "text-[var(--nm-orange)]",
};

export function StatCard({ label, value, sub, icon: Icon, tone = "indigo", delay = 0, className }: StatCardProps) {
  return (
    <motion.div
      initial={{ y: 14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, type: "spring", stiffness: 160, damping: 20 }}
      className={cn("nm-raised flex flex-col gap-3 p-5", className)}
    >
      <div className="nm-raised-sm flex size-11 items-center justify-center rounded-xl">
        <Icon className={cn("size-5", toneColor[tone])} strokeWidth={2} />
      </div>
      <div>
        <div className="text-3xl font-bold tracking-tight text-[var(--nm-text)]">{value}</div>
        <div className="text-sm text-[var(--nm-muted)]">{label}</div>
        {sub && <div className="mt-0.5 text-xs text-[var(--nm-muted)]">{sub}</div>}
      </div>
    </motion.div>
  );
}
