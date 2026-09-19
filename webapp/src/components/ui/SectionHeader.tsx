import type { ReactNode } from "react";
import { memo } from "react";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  sub?: string;
  /** Alias pro `sub` (pouziva LabPage). */
  subtitle?: string;
  icon?: IconType;
  right?: ReactNode;
  className?: string;
  align?: "left" | "center";
}

function SectionHeaderInner({ eyebrow, title, sub, subtitle, icon: IconCmp, right, className, align = "left" }: SectionHeaderProps) {
  const desc = sub ?? subtitle;
  const centered = align === "center";
  return (
    <motion.div
      variants={fadeUp} initial="hidden" animate="show"
      className={cn("mb-8 flex flex-wrap gap-5 sm:mb-10", centered ? "flex-col items-center text-center" : "items-end justify-between", className)}
    >
      <div className={cn(centered && "flex flex-col items-center")}>
        {eyebrow && (
          <span className="nm-pill mb-3 inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--nm-accent)]">
            <span className="inline-block size-1.5 rounded-full bg-[var(--nm-accent)]" aria-hidden="true" />
            {eyebrow}
          </span>
        )}
        <h2 className="display flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--nm-text)] sm:text-3xl">
          {IconCmp && <IconCmp size={24} weight="duotone" aria-hidden="true" className="text-[var(--nm-accent)]" />}
          {title}
        </h2>
        {desc && <p className="text-balance mt-3 max-w-[65ch] text-sm leading-6 text-[var(--nm-muted)] sm:text-[15px]">{desc}</p>}
      </div>
      {right && <div className="flex shrink-0 flex-wrap items-center gap-3">{right}</div>}
    </motion.div>
  );

}

export const SectionHeader = memo(SectionHeaderInner);
