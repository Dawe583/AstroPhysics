import type { ReactNode, CSSProperties } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface NeuButtonProps {
  variant?: "default" | "primary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
}

const sizeMap: Record<NonNullable<NeuButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-sm gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-6 py-3 text-base gap-2.5",
};

export function NeuButton({
  variant = "default",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled = false,
  children,
  onClick,
  className,
}: NeuButtonProps) {
  const toneClass =
    variant === "primary"
      ? "text-[var(--nm-accent)]"
      : variant === "danger"
        ? "text-[var(--nm-red)]"
        : "text-[var(--nm-text)]";

  const overrideStyle: CSSProperties =
    variant === "ghost" ? { boxShadow: "none", background: "transparent" } : {};

  return (
    <motion.button
      type="button"
      whileHover={disabled || loading ? undefined : { scale: 1.02 }}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      onClick={disabled || loading ? undefined : onClick}
      disabled={disabled || loading}
      className={cn("nm-btn inline-flex items-center justify-center", sizeMap[size], toneClass, className)}
      style={overrideStyle}
    >
      {loading ? (
        <span
          className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        Icon && <Icon className="size-4 shrink-0" strokeWidth={2} />
      )}
      {children}
      {IconRight && !loading && <IconRight className="size-4 shrink-0" strokeWidth={2} />}
    </motion.button>
  );
}
