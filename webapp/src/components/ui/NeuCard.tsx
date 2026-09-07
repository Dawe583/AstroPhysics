import type { ReactNode, CSSProperties } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface NeuCardProps {
  variant?: "raised" | "raised-sm" | "raised-lg" | "inset" | "inset-sm";
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  padding?: string;
  style?: CSSProperties;
}

const variantMap: Record<NonNullable<NeuCardProps["variant"]>, string> = {
  raised: "nm-raised",
  "raised-sm": "nm-raised-sm",
  "raised-lg": "nm-raised-lg",
  inset: "nm-inset",
  "inset-sm": "nm-inset-sm",
};

export function NeuCard({
  variant = "raised",
  className,
  children,
  onClick,
  hoverable = false,
  padding,
  style,
}: NeuCardProps) {
  const classes = cn(
    variantMap[variant],
    onClick && "text-left w-full cursor-pointer",
    className
  );
  const mergedStyle: CSSProperties = { ...(padding ? { padding } : {}), ...style };
  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={hoverable ? { scale: 1.02, y: -4 } : { scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className={classes}
        style={mergedStyle}
      >
        {children}
      </motion.button>
    );
  }
  return (
    <motion.div
      whileHover={hoverable ? { y: -4 } : undefined}
      className={classes}
      style={mergedStyle}
    >
      {children}
    </motion.div>
  );
}
