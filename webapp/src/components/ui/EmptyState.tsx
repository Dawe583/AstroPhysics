import type { ReactNode } from "react";
import { memo, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  icon?: IconType;
  text: string;
  action?: ReactNode;
  className?: string;
  title?: string;
}

function useDocumentVisible() {
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  return visible;
}

function EmptyStateIcon({ icon: IconCmp }: { icon: IconType }) {
  const reduceMotion = useReducedMotion();
  const visible = useDocumentVisible();
  const breathing = !reduceMotion && visible;
  return (
    <div className="nm-raised-sm flex h-12 w-12 items-center justify-center rounded-nm-full" aria-hidden="true">
      <motion.span
        className="inline-flex"
        animate={breathing ? { scale: [1, 1.03, 1], opacity: [1, 0.82, 1] } : { scale: 1, opacity: 1 }}
        transition={breathing ? { duration: 5, ease: "easeInOut", repeat: Infinity } : { duration: 0.2 }}
      >
        <IconCmp size={20} weight="thin" className="text-[var(--nm-muted)]" />
      </motion.span>
    </div>
  );
}

function EmptyStateInner({ icon: IconCmp, text, action, className, title }: EmptyStateProps) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" role="status"
      className={cn("flex flex-col items-center justify-center gap-4 px-6 py-14 text-center", className)}>
      {IconCmp && <EmptyStateIcon icon={IconCmp} />}
      {title && <h3 className="display text-base font-bold text-[var(--nm-text)]">{title}</h3>}
      <p className="max-w-[45ch] text-sm text-[var(--nm-muted)]">{text}</p>
      {action}
    </motion.div>
  );

}

export const EmptyState = memo(EmptyStateInner);
