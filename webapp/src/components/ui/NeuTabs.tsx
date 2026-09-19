import { memo } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";

export interface NeuTabItem {
  id: string;
  label: string;
  icon?: IconType;
  count?: number;
}

export interface NeuTabsProps {
  tabs: NeuTabItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}

function NeuTabsInner({ tabs, active, onChange, className, ariaLabel = "Záložky" }: NeuTabsProps) {
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(idx + dir + tabs.length) % tabs.length];
      onChange(next.id);
      document.getElementById(`neu-tab-${next.id}`)?.focus();
    }
  };
  return (
    <div role="tablist" aria-label={ariaLabel} data-local-scroll className={cn("nm-tabs inline-flex max-w-full gap-1.5 overflow-x-auto", className)}>
      {tabs.map((t, i) => {
        const selected = t.id === active;
        const Icon = t.icon;
        return (
          <button
            key={t.id} id={`neu-tab-${t.id}`} role="tab" aria-selected={selected} tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)} onKeyDown={(e) => onKey(e, i)}
            className="nm-tab relative flex min-h-[44px] shrink-0 items-center gap-2 px-4 py-2 text-sm font-medium"
          >
            {selected && <motion.span layoutId="neu-tab-pill" className="absolute inset-0 rounded-full bg-[var(--nm-surface)]" style={{ boxShadow: "4px 4px 9px var(--nm-dark), -4px -4px 9px var(--nm-light)" }} transition={{ type: "spring", stiffness: 480, damping: 38 }} />}
            <span className="relative flex items-center gap-1.5">
              {Icon && <Icon size={15} weight={selected ? "fill" : "regular"} aria-hidden="true" />}
              {t.label}
              {typeof t.count === "number" && (
                <span className="tnum mono rounded-full bg-[var(--nm-accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--nm-accent)]">{t.count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );

}

export const NeuTabs = memo(NeuTabsInner);
