import { memo } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface TimelineItem {
  id: string;
  timestamp: Date | string | number;
  title: string;
  description?: string;
  icon?: IconType;
  tone?: "indigo" | "green" | "blue" | "orange" | "red" | "violet" | "neutral";
  action?: React.ReactNode;
  meta?: string;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
  reverse?: boolean;
  showTime?: boolean;
  size?: "sm" | "md" | "lg";
}

const toneDot: Record<NonNullable<TimelineItem["tone"]>, string> = {
  indigo: "bg-[#0ea5a4]",
  green: "bg-[#10b981]",
  blue: "bg-[#3b82f6]",
  orange: "bg-[#f59e0b]",
  red: "bg-[#ef4444]",
  violet: "bg-[#a855f7]",
  neutral: "bg-[var(--nm-muted)]",
};

const toneRing: Record<NonNullable<TimelineItem["tone"]>, string> = {
  indigo: "border-[#0ea5a4]",
  green: "border-[#10b981]",
  blue: "border-[#3b82f6]",
  orange: "border-[#f59e0b]",
  red: "border-[#ef4444]",
  violet: "border-[#a855f7]",
  neutral: "border-[var(--nm-ring)]",
};

const sizeMap = {
  sm: { dot: "size-2", line: "w-[2px]", gap: "gap-2.5", pad: "pl-3", text: "text-xs" },
  md: { dot: "size-3", line: "w-[3px]", gap: "gap-3", pad: "pl-4", text: "text-sm" },
  lg: { dot: "size-4", line: "w-[4px]", gap: "gap-4", pad: "pl-5", text: "text-base" },
};

function formatTime(ts: Date | string | number, showTime: boolean): string {
  const date = new Date(ts);
  return showTime
    ? date.toLocaleString("cs-CZ", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("cs-CZ", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function TimelineInner({
  items,
  className,
  reverse = false,
  showTime = true,
  size = "md",
}: TimelineProps) {
  const s = sizeMap[size];
  const ordered = [...items].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const display = reverse ? ordered.reverse() : ordered;

  return (
    <ol
      role="list"
      aria-label="Časová osa"
      className={cn("flex flex-col", s.gap, className)}
    >
      {display.map((item, i) => (
        <motion.li
          key={item.id}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={i * 0.05}
        >
          <div className="flex gap-3">
            {/* Timeline line & dot */}
            <div className="flex flex-col items-center shrink-0">
              <div
                className={cn(
                  "relative flex h-full items-start",
                  i < display.length - 1 ? "" : "hidden"
                )}
              >
                <div className={cn("absolute top-0 left-1/2 -translate-x-1/2", s.line, "bg-[var(--nm-ring)] h-full")} />
              </div>
              <div
                className={cn(
                  "relative flex shrink-0 items-center justify-center rounded-full border-2",
                  s.dot,
                  toneDot[item.tone ?? "indigo"],
                  toneRing[item.tone ?? "indigo"],
                  item.icon ? "bg-[var(--nm-surface)]" : ""
                )}
              >
                {item.icon && (
                  <item.icon size={size === "sm" ? 10 : size === "md" ? 12 : 14} weight="bold" aria-hidden="true" className={toneDot[item.tone ?? "indigo"]} />
                )}
              </div>
            </div>

            {/* Content */}
            <div className={cn("flex-1 min-w-0", s.pad, s.text)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-semibold text-[var(--nm-text)] truncate">{item.title}</h4>
                  {item.description && (
                    <p className="mt-1 text-[var(--nm-muted)] line-clamp-3">{item.description}</p>
                  )}
                  <time className="mt-1 block tnum text-[var(--nm-muted)]" dateTime={new Date(item.timestamp).toISOString()}>
                    {formatTime(item.timestamp, showTime)}
                  </time>
                </div>
                {item.meta && (
                  <span className="shrink-0 nm-pill px-2 py-0.5 text-[10px] font-medium text-[var(--nm-muted)]">
                    {item.meta}
                  </span>
                )}
              </div>
              {item.action && <div className="mt-2">{item.action}</div>}
            </div>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

export const Timeline = memo(TimelineInner);
