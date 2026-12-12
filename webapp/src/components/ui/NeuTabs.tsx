import { memo } from "react";
import { InstrumentTabs } from "./InstrumentTabs";
import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";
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
    <div className={cn("min-w-0", className)}>
      <InstrumentTabs label={resolvedAriaLabel} active={active}>
        {tabs.map((t, i) => {
          const selected = t.id === active;
          const Icon = t.icon;
          return (
            <button
              key={t.id} id={`neu-tab-${t.id}`} role="tab" aria-selected={selected} aria-controls={`neu-tabpanel-${t.id}`} tabIndex={selected ? 0 : -1}
              onClick={() => onChange(t.id)} onKeyDown={(e) => onKey(e, i)}
              type="button"
            >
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
      </InstrumentTabs>
    </div>
  );

}

export const NeuTabs = memo(NeuTabsInner);
