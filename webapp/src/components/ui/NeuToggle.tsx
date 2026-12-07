import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { transitionHover } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  describedBy?: string;
}

export function NeuToggle({ checked, onChange, label, disabled = false, className, describedBy }: NeuToggleProps) {
  const trackStyle: CSSProperties = checked ? { backgroundColor: "color-mix(in srgb, var(--nm-accent) 22%, transparent)" } : {};
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("inline-flex items-center gap-3", className)}
    >
      <span
        className="nm-toggle-track relative inline-flex h-6 w-11 shrink-0 items-center px-0.5 transition-colors"
        style={trackStyle}
      >
        <motion.span
          className="nm-toggle-thumb block size-5"
          animate={{ x: checked ? 20 : 0 }}
          transition={transitionHover}
        />
      </span>
      {label && <span className="text-sm text-[var(--nm-text)]">{label}</span>}
    </button>
  );
}
