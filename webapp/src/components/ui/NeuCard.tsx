import type { ReactNode, CSSProperties, KeyboardEvent } from "react";
import { memo } from "react";
import { motion } from "framer-motion";
import { transitionSmooth } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuCardProps {
  variant?: "raised" | "raised-sm" | "raised-lg" | "inset" | "inset-sm" | "glass" | "glow";
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

const variantMap: Record<string, string> = {
  raised: "nm-raised rounded-[1.25rem]",
  "raised-sm": "nm-raised-sm rounded-[0.75rem]",
  inset: "nm-inset rounded-[1rem]",
  "inset-sm": "nm-inset-sm rounded-[0.5rem]",
  glass: "nm-glass-card",
  glow: "nm-glow-card",
};

function NeuCardInner({
  variant = "raised",
  className,
  children,
  onClick,
  hoverable = false,
  padding,
  style,
  ariaLabel,
}: NeuCardProps) {
  const classes = cn(variantMap[variant] ?? variantMap.raised, (onClick || hoverable) && "nm-card-hover", onClick && "w-full cursor-pointer text-left", className);
  const mergedStyle: CSSProperties = { ...(padding ? { padding } : {}), ...style };

  const inner =
    variant === "raised-lg" ? (
      <div className="rounded-[var(--r-lg)] bg-[color-mix(in_srgb,var(--nm-light)_30%,transparent)] p-1.5 ring-1 ring-[var(--nm-glass-border)]">
        <div className="rounded-[calc(var(--r-md)_+_2px)] bg-[var(--nm-surface)]" style={{ boxShadow: "12px 12px 24px var(--nm-dark), -12px -12px 24px var(--nm-light)" }}>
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
        whileHover={hoverable ? { scale: 1.015, y: -3 } : { scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
        whileFocus={{ scale: 1.01 }}
        transition={transitionSmooth}
        className={classes}
        style={mergedStyle}
      >
        {inner}
      </motion.button>
    );
  }
  return (
    <motion.div whileHover={hoverable ? { y: -3 } : undefined} transition={transitionSmooth} className={classes} style={mergedStyle} aria-label={ariaLabel} role={ariaLabel ? "region" : undefined}>
      {inner}
    </motion.div>
  );

}

export const NeuCard = memo(NeuCardInner);
