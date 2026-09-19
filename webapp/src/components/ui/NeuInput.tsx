import { memo, useId } from "react";
import type { KeyboardEvent } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { transitionHover } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: IconType;
  type?: string;
  onEnter?: () => void;
  autoFocus?: boolean;
  className?: string;
  label?: string;
  hint?: string;
  error?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

function NeuInputInner({
  value, onChange, placeholder, icon: IconCmp, type = "text",
  onEnter, autoFocus, className, label, hint, error, id, name, disabled, ariaLabel,
}: NeuInputProps) {
  const autoId = useId();
  const inputId = id ?? `neu-input-${autoId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onEnter) onEnter();
  };
  return (
    <div className={cn("w-full", className)} data-depth={0}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-semibold text-[var(--nm-text)]">
          {label}
        </label>
      )}
      <div className={cn("nm-input relative flex items-center gap-2", IconCmp ? "pl-10" : "pl-4", error && "nm-input-error", disabled && "opacity-60")}>
        {IconCmp && <IconCmp size={17} weight="light" aria-hidden="true" className="pointer-events-none absolute left-3.5 text-[var(--nm-muted)]" />}
        <motion.input
          whileFocus={{ scale: 1.005 }}
          transition={transitionHover}
          id={inputId}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-label={ariaLabel ?? label}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[44px] w-full bg-transparent py-2.5 pr-4 text-[16px] text-[var(--nm-text)] outline-none placeholder:text-[var(--nm-muted)] sm:text-sm"
        />
      </div>
      {hint && !error && <p id={hintId} className="mt-1.5 text-xs text-[var(--nm-muted)]">{hint}</p>}
      {error && <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-[var(--nm-red)]">{error}</p>}
    </div>
  );

}

export const NeuInput = memo(NeuInputInner);
