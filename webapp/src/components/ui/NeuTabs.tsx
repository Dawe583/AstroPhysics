import { memo, useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { springPill } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";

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

function NeuTabsInner({ tabs, active, onChange, className, ariaLabel }: NeuTabsProps) {
  const { t } = useI18n();
  const resolvedAriaLabel = ariaLabel ?? t("Záložky");
  const pillId = useId();
  const reduceMotion = useReducedMotion();
  const pillTransition = reduceMotion ? { duration: 0 } : springPill;
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIndex = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    const next = tabs[nextIndex];
    onChange(next.id);
    document.getElementById(`neu-tab-${next.id}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={resolvedAriaLabel} aria-orientation="horizontal" data-local-scroll className={cn("nm-tabs inline-flex max-w-full gap-1.5 overflow-x-auto", className)}>
      {tabs.map((t, i) => {
        const selected = t.id === active;
        const Icon = t.icon;
        return (
          <button
            key={t.id} id={`neu-tab-${t.id}`} role="tab" aria-selected={selected} aria-controls={`neu-tabpanel-${t.id}`} tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)} onKeyDown={(e) => onKey(e, i)}
            className="nm-tab relative flex min-h-[44px] shrink-0 items-center gap-2 px-4 py-2 text-sm font-medium"
          >
            {selected && <motion.span layoutId={`neu-tab-pill-${pillId}`} className="absolute inset-0 rounded-nm-sm bg-[var(--nm-surface)] ring-1 ring-[var(--nm-glass-border)]" transition={pillTransition} />}
            <span className="relative flex items-center gap-1.5">
              {Icon && <Icon size={15} weight={selected ? "fill" : "regular"} aria-hidden="true" />}
              {t.label}
              {typeof t.count === "number" && (
                <span className="tnum mono rounded-nm-full bg-[var(--nm-accent-soft)] px-1.5 py-0.5 text-xs font-bold text-[var(--nm-accent)]" aria-label={`${t.count}`}>{t.count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );

}

export const NeuTabs = memo(NeuTabsInner);
