import type { ReactNode, CSSProperties } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { transitionHover, useCanHover } from "@/lib/motion";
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
  ariaLabel?: string;
  type?: "button" | "submit" | "reset";
  title?: string;
}

/* Ikonky jen 17 / 20 / 24. Tlacitka: sm+md 17, lg 20. */
const ICON_SIZE = { sm: 17, md: 17, lg: 20 } as const;

const sizeMap: Record<NonNullable<NeuButtonProps["size"]>, string> = {
  sm: "px-4 py-2 text-[13px] gap-1.5 min-h-[2.75rem]",
  md: "px-5 py-2.5 text-sm gap-2 min-h-[2.75rem]",
  lg: "px-7 py-3.5 text-base gap-2.5 min-h-[3.25rem]",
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
  ariaLabel,
  type = "button",
  title,
}: NeuButtonProps) {
  const isDisabled = disabled || loading;
  const canHover = useCanHover();
  const toneClass =
    variant === "primary" ? "nm-btn-primary font-semibold" : variant === "danger" ? "text-[var(--nm-red)]" : "text-[var(--nm-text)]";
  const shapeClass = variant === "default" || variant === "primary" ? "rounded-full" : "rounded-[12px]";
  const overrideStyle: CSSProperties =
    variant === "ghost" ? { boxShadow: "none", background: "transparent" } : variant === "primary" ? {} : {};
  const iconSize = ICON_SIZE[size];

  return (
    <motion.button
      type={type}
      title={title}
      data-depth={variant === "primary" ? 2 : 1}
      whileHover={isDisabled || !canHover ? undefined : { scale: 1.03, y: -1 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={transitionHover}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      className={cn(
        "nm-btn group inline-flex items-center justify-center font-medium",
        sizeMap[size], shapeClass, toneClass,
        variant === "ghost" && "ring-1 ring-[rgba(154,166,190,0.35)] hover:bg-[rgba(255,255,255,0.5)]",
        className
      )}
      style={overrideStyle}
    >
      {loading ? (
        <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : (
        IconCmp && <IconCmp size={iconSize} weight="bold" className="shrink-0" aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {!loading && IconRight && (
        <span className={cn("flex shrink-0 items-center justify-center", variant === "primary" ? "ml-1.5 h-6 w-6 rounded-full bg-[rgba(255,255,255,0.25)] transition-transform group-hover:translate-x-0.5" : "")}>
          <IconRight size={iconSize} weight="bold" aria-hidden="true" />
        </span>
      )}
      {loading && <span className="sr-only">Načítání…</span>}
    </motion.button>
  );
}
