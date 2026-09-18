import { memo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface ProgressRingProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg" | "xl";
  strokeWidth?: number;
  tone?: "indigo" | "green" | "blue" | "orange" | "violet";
  showValue?: boolean;
  showLabel?: boolean;
  label?: string;
  subLabel?: string;
  animated?: boolean;
  className?: string;
}

const sizeMap: Record<NonNullable<ProgressRingProps["size"]>, number> = {
  sm: 48,
  md: 72,
  lg: 96,
  xl: 128,
};

const toneColors: Record<NonNullable<ProgressRingProps["tone"]>, string> = {
  indigo: "var(--nm-accent)",
  green: "var(--nm-green)",
  blue: "var(--nm-blue)",
  orange: "var(--nm-orange)",
  violet: "var(--nm-violet)",
};

function ProgressRingInner({ 
  value, 
  max = 100, 
  size = "md", 
  strokeWidth = 6, 
  tone = "indigo", 
  showValue = true, 
  showLabel = false,
  label,
  subLabel,
  animated = true,
  className 
}: ProgressRingProps) {
  const diameter = sizeMap[size];
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(value / max, 0), 1);
  const offset = circumference * (1 - progress);
  const color = toneColors[tone];

  return (
    <div className={cn("nm-progress-ring flex flex-col items-center gap-3", className)}>
      <div className="relative" style={{ width: diameter, height: diameter }}>
        {/* Background track */}
        <svg width={diameter} height={diameter} className="transform -rotate-90">
          <circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            fill="none"
            stroke="var(--nm-bg)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <motion.circle
            cx={diameter / 2}
            cy={diameter / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={animated ? offset : circumference}
            style={{ 
              transition: animated ? "stroke-dashoffset 1s ease-out-expo" : "none",
              filter: progress === 1 ? "drop-shadow(0 0 8px " + color + "80)" : "none"
            }}
            animate={{ strokeDashoffset: animated ? offset : circumference }}
            initial={{ strokeDashoffset: circumference }}
            transition={{ duration: 1, ease: "easeOutExpo" }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {showValue && (
            <motion.span
              className="font-display font-bold tnum"
              style={{ fontSize: diameter * 0.18 }}
              animate={{ scale: [0.8, 1] }}
              transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
            >
              {Math.round(progress * 100)}%
            </motion.span>
          )}
          {showLabel && label && (
            <span className="text-xs text-[var(--nm-muted)] mt-1">{label}</span>
          )}
        </div>
      </div>
      {showLabel && subLabel && (
        <p className="text-sm text-[var(--nm-muted)] text-center">{subLabel}</p>
      )}
    </div>
  );
}

export const ProgressRing = memo(ProgressRingInner);
ProgressRing.displayName = "ProgressRing";
