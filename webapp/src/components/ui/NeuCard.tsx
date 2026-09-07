import type { ReactNode, CSSProperties } from "react";
import { motion } from "framer-motion";
import { transitionSmooth } from "@/lib/motion";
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

const variantMap: Record<Exclude<NonNullable<NeuCardProps["variant"]>, "raised-lg">, string> = {
  raised: "nm-raised rounded-[1.25rem]",
  "raised-sm": "nm-raised-sm rounded-[0.75rem]",
  inset: "nm-inset rounded-[1rem]",
  "inset-sm": "nm-inset-sm rounded-[0.5rem]",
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
    variant !== "raised-lg" && variantMap[variant],
    onClick && "text-left w-full cursor-pointer",
    className
  );
  const mergedStyle: CSSProperties = { ...(padding ? { padding } : {}), ...style };

  const content =
    variant === "raised-lg" ? (
      <div className="rounded-[2rem] bg-[rgba(255,255,255,0.45)] p-1.5 ring-1 ring-[rgba(154,166,190,0.25)]">
        <div
          className="rounded-[calc(2rem_-_0.375rem)] bg-[var(--nm-surface)]"
          style={{ boxShadow: "12px 12px 24px var(--nm-dark), -12px -12px 24px var(--nm-light)" }}
        >
          {children}
        </div>
      </div>
    ) : (
      children
    );

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={hoverable ? { scale: 1.02, y: -3 } : { scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={transitionSmooth}
        className={classes}
        style={mergedStyle}
      >
        {content}
      </motion.button>
    );
  }
  return (
    <motion.div
      whileHover={hoverable ? { y: -3 } : undefined}
      transition={transitionSmooth}
      className={classes}
      style={mergedStyle}
    >
      {content}
    </motion.div>
  );
}
