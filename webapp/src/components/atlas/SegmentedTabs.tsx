import { motion, useReducedMotion } from "framer-motion";
import type { KeyboardEvent } from "react";
import { springPill } from "@/lib/motion";

export interface SegmentedTab {
  id: string;
  label: string;
}

export function SegmentedTabs({
  tabs,
  active,
  onChange,
  label,
  layoutId,
}: {
  tabs: SegmentedTab[];
  active: string;
  onChange: (id: string) => void;
  label: string;
  layoutId: string;
}) {
  const reduce = useReducedMotion();
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    document.getElementById(`${layoutId}-${tabs[next].id}`)?.focus();
  };

  return (
    <div className="atlas-segmented" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            id={`${layoutId}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKey(event, index)}
          >
            {selected && (
              <motion.span
                layoutId={reduce ? undefined : layoutId}
                className="atlas-segmented-pill"
                transition={reduce ? { duration: 0 } : springPill}
              />
            )}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
