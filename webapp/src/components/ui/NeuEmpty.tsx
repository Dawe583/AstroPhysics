import type { ReactNode } from "react";
import { memo } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuEmptyProps {
  icon?: IconType;
  title: string;
  text?: string;
  action?: ReactNode;
  className?: string;
}

function NeuEmptyInner({ icon: IconCmp, title, text, action, className }: NeuEmptyProps) {
  return (
    <motion.div
      variants={fadeUp} initial="hidden" animate="show"
      role="status"
      className={cn("nm-inset flex flex-col items-center justify-center gap-3 px-6 py-12 text-center sm:py-14", className)}
    >
      {IconCmp && (
        <div className="nm-glow-card flex h-14 w-14 items-center justify-center rounded-full" aria-hidden="true">
          <IconCmp size={24} weight="thin" className="text-[var(--nm-accent)]" />
        </div>
      )}
      <h3 className="display text-lg font-bold text-[var(--nm-text)]">{title}</h3>
      {text && <p className="max-w-[45ch] text-sm text-[var(--nm-muted)]">{text}</p>}
      {action && <div className="mt-1">{action}</div>}
    </motion.div>
  );

}

export const NeuEmpty = memo(NeuEmptyInner);
