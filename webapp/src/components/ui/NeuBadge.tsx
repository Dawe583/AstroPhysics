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
  neutral: { dot: "bg-[color-mix(in_srgb,var(--nm-muted)_45%,transparent)]", text: "text-[var(--nm-muted)]" },
  indigo: { dot: "bg-[var(--nm-accent)]", text: "text-[var(--nm-accent-strong)]" },
  green: { dot: "bg-[var(--nm-green)]", text: "text-[var(--nm-tone-green)]" },
  blue: { dot: "bg-[var(--nm-tone-blue)]", text: "text-[var(--nm-tone-blue)]" },
  orange: { dot: "bg-[var(--nm-tone-orange)]", text: "text-[var(--nm-tone-orange)]" },
  red: { dot: "bg-[var(--nm-tone-red)]", text: "text-[var(--nm-tone-red)]" },
};

function NeuBadgeInner({ tone = "neutral", children, dot = true, className }: NeuBadgeProps) {
  const t = toneMap[tone];
  return (
    <span className={cn("nm-pill inline-flex max-w-full min-w-0 items-center gap-1.5 px-3 py-1 text-xs font-medium", className)}>
      {dot && <span className={cn("size-1.5 shrink-0 rounded-nm-full", t.dot)} />}
      <span className={cn("min-w-0 break-words", t.text)}>{children}</span>
    </span>
  );

}

export const NeuBadge = memo(NeuBadgeInner);
