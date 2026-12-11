import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "@/lib/icons";
import { easeOutExpo } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface SuccessBurstProps {
  active: boolean;
  className?: string;
  mark?: boolean;
}

export function SuccessBurst({ active, className, mark = true }: SuccessBurstProps) {
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const wasActive = useRef(active);
  useEffect(() => {
    if (active && !wasActive.current) setRun((n) => n + 1);
    wasActive.current = active;
  }, [active]);
  if (!active) return null;
  if (reduceMotion) {
    return mark ? (
      <Check size={14} weight="bold" aria-hidden className={cn("text-[var(--nm-accent)]", className)} />
    ) : null;
  }
  if (run === 0) return null;
  return (
    <span aria-hidden className={cn("pointer-events-none absolute grid h-6 w-6 place-items-center", className)}>
      <motion.span
        key={run}
        className="absolute inset-0 rounded-full border-2 border-[var(--nm-accent)]"
        initial={{ scale: 0.5, opacity: 0.5 }}
        animate={{ scale: 1.8, opacity: 0 }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
      />
      {mark && (
        <motion.span
          key={`mark-${run}`}
          className="grid h-5 w-5 place-items-center rounded-full bg-[var(--nm-accent)] text-white"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 0.6, ease: easeOutExpo, times: [0, 0.5, 1] }}
        >
          <Check size={12} weight="bold" />
        </motion.span>
      )}
    </span>
  );
}
