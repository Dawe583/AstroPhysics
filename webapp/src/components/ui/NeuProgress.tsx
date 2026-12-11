import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { easeOutExpo } from "@/lib/motion";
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

const fillTransition = { duration: 0.35, ease: easeOutExpo };

interface DigitRevealProps {
  value: number;
  suffix?: string;
}

export function DigitReveal({ value, suffix = "" }: DigitRevealProps) {
  const reduceMotion = useReducedMotion();
  const text = `${Math.round(value)}${suffix}`;
  return (
    <span className="inline-flex">
      {Array.from(text).map((char, index) => (
        <motion.span
          key={`${index}-${char}`}
          className="inline-block"
          initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.82 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.2, delay: index * 0.017, ease: easeOutExpo }
          }
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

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
          className="h-full origin-left rounded-nm-full"
          style={{ background: toneGradient[tone] }}
          initial={reduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: clamped / 100 }}
          transition={reduceMotion ? { duration: 0 } : fillTransition}
        />
      </div>
      {showLabel && (
        <span className="tnum mono shrink-0 text-[11px] font-medium text-[var(--nm-muted)]">
          <DigitReveal value={clamped} suffix={"\u00a0%"} />
        </span>
      )}
    </div>
  );
}

export const NeuProgress = memo(NeuProgressInner);
