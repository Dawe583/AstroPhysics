import type { ReactNode, CSSProperties } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { springTap } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuButtonProps {
  variant?: "default" | "primary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: IconType;
  iconRight?: IconType;
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
}

const sizeMap: Record<NonNullable<NeuButtonProps["size"]>, string> = {
  sm: "px-4 py-2 text-[13px] gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-7 py-3.5 text-base gap-2.5",
};

export function NeuButton({
  variant = "default",
  size = "md",
  icon: IconCmp,
  iconRight: IconRight,
  loading = false,
  disabled = false,
  children,
  onClick,
  className,
}: NeuButtonProps) {
  const toneClass =
    variant === "primary"
      ? "text-[#0d9488] font-semibold"
      : variant === "danger"
        ? "text-[var(--nm-red)]"
        : "text-[var(--nm-text)]";

  const overrideStyle: CSSProperties =
    variant === "ghost"
      ? { boxShadow: "none", background: "transparent" }
      : variant === "primary"
        ? { boxShadow: "inset 0 0 0 1px rgba(14,165,164,0.25)" }
        : {};

  const shapeClass =
    variant === "default" || variant === "primary" ? "rounded-full" : "rounded-[0.9rem]";

  return (
    <motion.button
      type="button"
      whileHover={disabled || loading ? undefined : { scale: 1.03, y: -1 }}
      whileTap={
        disabled || loading
          ? undefined
          : { scale: 0.97, ...(variant === "primary" ? { boxShadow: "inset 0 0 0 1px rgba(14,165,164,0.45), inset 2px 2px 6px rgba(154,166,190,0.55), inset -2px -2px 6px rgba(255,255,255,0.9)" } : {}) }
      }
      transition={springTap}
      onClick={disabled || loading ? undefined : onClick}
      disabled={disabled || loading}
      className={cn(
        "nm-btn group inline-flex items-center justify-center",
        sizeMap[size],
        shapeClass,
        toneClass,
        variant === "ghost" &&
          "ring-1 ring-[rgba(154,166,190,0.35)] hover:bg-[rgba(255,255,255,0.5)]",
        className
      )}
      style={overrideStyle}
    >
      {loading ? (
        <span
          className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        IconCmp && <IconCmp size={16} weight="bold" className="shrink-0" />
      )}
      {children}
      {!loading && IconRight && (
        <span
          className={cn(
            "flex shrink-0 items-center justify-center",
            variant === "primary"
              ? "ml-1.5 h-6 w-6 rounded-full bg-[rgba(14,165,164,0.12)] transition-transform group-hover:translate-x-0.5"
              : ""
          )}
        >
          <IconRight size={16} weight="bold" />
        </span>
      )}
    </motion.button>
  );
}
