import type { KeyboardEvent } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface NeuInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: LucideIcon;
  type?: string;
  onEnter?: () => void;
  autoFocus?: boolean;
  className?: string;
}

export function NeuInput({
  value,
  onChange,
  placeholder,
  icon: Icon,
  type = "text",
  onEnter,
  autoFocus,
  className,
}: NeuInputProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onEnter) onEnter();
  };
  return (
    <div className={cn("nm-input relative flex items-center gap-2", Icon ? "pl-10" : "pl-4", className)}>
      {Icon && (
        <Icon className="pointer-events-none absolute left-3.5 size-4 text-[var(--nm-muted)]" strokeWidth={2} />
      )}
      <motion.input
        whileFocus={{ scale: 1.01 }}
        type={type}
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full bg-transparent py-2.5 pr-4 text-sm text-[var(--nm-text)] outline-none placeholder:text-[var(--nm-muted)]"
      />
    </div>
  );
}
