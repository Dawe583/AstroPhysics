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
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("instrument-switch", className)}
    >
      <span className="nm-toggle-track" aria-hidden="true">
        <span className="nm-toggle-thumb" />
      </span>
    </button>
  );
}
