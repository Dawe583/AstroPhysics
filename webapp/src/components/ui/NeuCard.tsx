import type { ReactNode, CSSProperties, KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { transitionHover, useCanHover } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuCardProps {
  variant?: "raised" | "raised-sm" | "raised-lg" | "inset" | "inset-sm" | "glass" | "glow";
  /** Prepsani vrstvy hloubky L0-L4 (default dle varianty). */
  depth?: 0 | 1 | 2 | 3 | 4;
  /** Zkratka pro depth=2 (aktivni + glow). */
  glow?: boolean;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

const variantMap: Record<string, string> = {
  raised: "nm-raised rounded-[20px]",
  "raised-sm": "nm-raised-sm rounded-[12px]",
  "raised-lg": "nm-raised-lg rounded-[20px]",
  inset: "nm-inset rounded-[16px]",
  "inset-sm": "nm-inset-sm rounded-[12px]",
  glass: "nm-glass-card",
  glow: "nm-glow-card",
};

const variantDepth: Record<string, 0 | 1 | 2 | 3 | 4> = {
  raised: 1,
  "raised-sm": 1,
  "raised-lg": 1,
  inset: 0,
  "inset-sm": 0,
  glass: 3,
  glow: 2,
};

export function NeuCard({
  variant = "raised",
  depth,
  glow = false,
  className,
  children,
  onClick,
  hoverable = false,
  padding,
  style,
  ariaLabel,
}: NeuCardProps) {
  const classes = cn(variantMap[variant] ?? variantMap.raised, onClick && "w-full cursor-pointer text-left", className);
  const mergedStyle: CSSProperties = { ...(padding ? { padding } : {}), ...style };
  const resolvedDepth = depth ?? (glow ? 2 : variantDepth[variant] ?? 1);
  const canHover = useCanHover();

  const inner =
    variant === "raised-lg" ? (
      <div className="rounded-[20px] bg-[rgba(255,255,255,0.25)] p-1.5 ring-1 ring-[rgba(154,166,190,0.25)] dark:bg-[rgba(255,255,255,0.04)]">
        <div className="rounded-[16px] bg-[var(--nm-surface)]" style={{ boxShadow: "var(--shadow-l1)" }}>
          {children}
        </div>
      </div>
    ) : (
      children
    );

  if (onClick) {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); }
    };
    const onClk = () => onClick();
    return (
      <motion.button
        type="button"
        onClick={onClk}
        onKeyDown={onKey}
        aria-label={ariaLabel}
        data-depth={resolvedDepth}
        whileHover={!canHover ? undefined : hoverable ? { scale: 1.015, y: -3 } : { scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
        transition={transitionHover}
        className={classes}
        style={mergedStyle}
      >
        {inner}
      </motion.button>
    );
  }
  return (
    <motion.div
      whileHover={canHover && hoverable ? { y: -3 } : undefined}
      transition={transitionHover}
      className={classes}
      style={mergedStyle}
      data-depth={resolvedDepth}
      aria-label={ariaLabel}
      role={ariaLabel ? "region" : undefined}
    >
      {inner}
    </motion.div>
  );
}
