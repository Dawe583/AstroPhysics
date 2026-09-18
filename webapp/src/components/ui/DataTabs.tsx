import { memo } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { transitionOpen } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface DataTabItem {
  id: string;
  label: string;
  icon?: IconType;
  count?: number;
  badge?: string;
  disabled?: boolean;
}

export interface DataTabsProps {
  tabs: DataTabItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
  variant?: "pills" | "tabs";
  size?: "sm" | "md";
}

const sizeMap = {
  sm: "min-h-[38px] px-3 py-1.5 text-[12px] gap-1",
  md: "min-h-[44px] px-4 py-2 text-sm gap-1.5",
};

function DataTabsInner({
  tabs,
  active,
  onChange,
  className,
  ariaLabel = "Záložky",
  variant = "pills",
  size = "md",
}: DataTabsProps) {
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(idx + dir + tabs.length) % tabs.length];
      onChange(next.id);
      document.getElementById(`data-tab-${next.id}`)?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      data-depth={0}
      className={cn(
        "inline-flex items-center gap-1 overflow-x-auto",
        variant === "pills" ? "nm-inset-sm p-1" : "border-b border-[var(--nm-ring)]",
        className
      )}
    >
      {tabs.map((t, i) => {
        const selected = t.id === active;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            id={`data-tab-${t.id}`}
            role="tab"
            aria-selected={selected}
            aria-disabled={t.disabled}
            tabIndex={selected ? 0 : -1}
            disabled={t.disabled}
            onClick={() => !t.disabled && onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            data-depth={selected ? 2 : undefined}
            className={cn(
              "relative flex shrink-0 items-center justify-center font-medium transition-colors",
              sizeMap[size],
              variant === "pills"
                ? cn("rounded-lg", selected ? "text-[var(--nm-text)]" : "text-[var(--nm-muted)] hover:text-[var(--nm-text)]")
                : cn("border-b-2 -mb-px", selected ? "border-[var(--nm-accent)] text-[var(--nm-text)]" : "border-transparent text-[var(--nm-muted)] hover:text-[var(--nm-text)]")
            )}
          >
            {variant === "pills" && selected && (
              <motion.span
                layoutId="data-tab-pill"
                className="absolute inset-0 rounded-lg bg-[var(--nm-surface)]"
                style={{ boxShadow: "var(--shadow-l1-sm)" }}
                transition={transitionOpen}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {Icon && <Icon size={16} weight={selected ? "fill" : "regular"} aria-hidden="true" />}
              {t.label}
              {typeof t.count === "number" && (
                <span className="tnum mono rounded-full bg-[var(--nm-accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--nm-accent)]">
                  {t.count}
                </span>
              )}
              {t.badge && (
                <span className="rounded-full bg-[var(--nm-accent)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {t.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const DataTabs = memo(DataTabsInner);
