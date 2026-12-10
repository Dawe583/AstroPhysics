import type { ReactNode } from "react";
import { memo } from "react";
import { motion } from "framer-motion";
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

function EmptyStateInner({ icon: IconCmp, text, action, className, title }: EmptyStateProps) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" role="status"
      className={cn("flex flex-col items-center justify-center gap-4 px-6 py-14 text-center", className)}>
      {IconCmp && (
        <div className="nm-raised-sm flex h-12 w-12 items-center justify-center rounded-nm-full" aria-hidden="true">
          <IconCmp size={20} weight="thin" className="text-[var(--nm-muted)]" />
        </div>
      )}
      {title && <h3 className="display text-base font-bold text-[var(--nm-text)]">{title}</h3>}
      <p className="max-w-[45ch] text-sm text-[var(--nm-muted)]">{text}</p>
      {action}
    </motion.div>
  );

}

export const EmptyState = memo(EmptyStateInner);
