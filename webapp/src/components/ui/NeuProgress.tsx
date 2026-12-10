import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { transitionSmooth } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/store";

export interface NeuProgressProps {
  value: number;
  size?: "sm" | "md";
  tone?: "indigo" | "green" | "blue" | "orange";
  showLabel?: boolean;
  className?: string;
  ariaLabel?: string;
}

const toneGradient: Record<NonNullable<NeuProgressProps["tone"]>, string> = {
  indigo: "linear-gradient(90deg, var(--nm-accent), var(--nm-accent-2))",
  green: "var(--nm-green)",
  blue: "linear-gradient(90deg, var(--nm-blue), var(--nm-accent))",
  orange: "linear-gradient(90deg, var(--nm-orange), var(--nm-red))",
};

function NeuProgressInner({
  value,
  size = "md",
  tone = "indigo",
  showLabel = false,
  className,
  ariaLabel,
}: NeuProgressProps) {
  const { t } = useI18n();
  const clamped = Math.min(100, Math.max(0, value));
  const reduceMotion = useReducedMotion();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel ?? t("Průběh")}
        className={cn(
          "nm-inset-sm w-full overflow-hidden",
          size === "sm" ? "h-2" : "h-3"
        )}
      >
        <motion.div
          className="h-full rounded-nm-full"
          style={{ background: toneGradient[tone] }}
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={reduceMotion ? { duration: 0 } : transitionSmooth}
        />
      </div>
      {showLabel && (
        <span className="tnum mono shrink-0 text-[11px] font-medium text-[var(--nm-muted)]">
          {Math.round(clamped)}&nbsp;%
        </span>
      )}
    </div>
  );

}

export const NeuProgress = memo(NeuProgressInner);
