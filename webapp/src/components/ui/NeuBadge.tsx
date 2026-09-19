import { memo } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface NeuBadgeProps {
  tone?: "neutral" | "indigo" | "green" | "blue" | "orange" | "red";
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

const toneMap: Record<NonNullable<NeuBadgeProps["tone"]>, { dot: string; text: string }> = {
  neutral: { dot: "bg-[#7b8194]", text: "text-slate-500" },
  indigo: { dot: "bg-[#6366f1]", text: "text-indigo-700" },
  green: { dot: "bg-[#8b5cf6]", text: "text-violet-600" },
  blue: { dot: "bg-[#3b82f6]", text: "text-blue-500" },
  orange: { dot: "bg-[#f59e0b]", text: "text-amber-500" },
  red: { dot: "bg-[#ef4444]", text: "text-red-500" },
};

function NeuBadgeInner({ tone = "neutral", children, dot = true, className }: NeuBadgeProps) {
  const t = toneMap[tone];
  return (
    <span className={cn("nm-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium", className)}>
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} />}
      <span className={t.text}>{children}</span>
    </span>
  );

}

export const NeuBadge = memo(NeuBadgeInner);
