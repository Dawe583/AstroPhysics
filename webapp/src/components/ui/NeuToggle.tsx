import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface NeuToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  className?: string;
}

export function NeuToggle({ checked, onChange, label, className }: NeuToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("inline-flex items-center gap-3", className)}
    >
      <span className="nm-toggle-track relative inline-flex h-6 w-11 shrink-0 items-center px-0.5">
        <motion.span
          className="nm-toggle-thumb block size-5"
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </span>
      {label && <span className="text-sm text-[var(--nm-text)]">{label}</span>}
    </button>
  );
}
