import type { ReactNode } from "react";
import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  sub?: string;
  icon?: IconType;
  right?: ReactNode;
  className?: string;
}

export function SectionHeader({ eyebrow, title, sub, icon: IconCmp, right, className }: SectionHeaderProps) {
  return (
    <div className={cn("mb-8 flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && (
          <span className="nm-pill mb-3 inline-block px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#0f766e]">
            {eyebrow}
          </span>
        )}
        <h2 className="display flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[var(--nm-text)]">
          {IconCmp && <IconCmp size={26} weight="duotone" className="text-[var(--nm-accent)]" />}
          {title}
        </h2>
        {sub && (
          <p className="text-balance mt-2 max-w-[65ch] text-[15px] text-[var(--nm-muted)]">{sub}</p>
        )}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}
