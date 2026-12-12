import type { ReactNode, CSSProperties } from "react";
import { memo } from "react";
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
  raised: "nm-raised rounded-nm-lg",
  "raised-lg": "nm-raised-lg rounded-nm-lg",
  "raised-sm": "nm-raised-sm rounded-nm-sm",
  inset: "nm-inset rounded-nm-md",
  "inset-sm": "nm-inset-sm rounded-nm-sm",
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

  return onClick ? (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={classes} style={mergedStyle}>
      {children}
    </button>
  ) : (
    <div className={classes} style={mergedStyle} aria-label={ariaLabel} role={ariaLabel ? "region" : undefined}>
      {children}
    </div>
  );

}

export const NeuCard = memo(NeuCardInner);
