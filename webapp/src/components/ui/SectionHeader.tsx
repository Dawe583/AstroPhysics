import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  sub?: string;
  icon?: LucideIcon;
  right?: ReactNode;
  className?: string;
}

export function SectionHeader({ eyebrow, title, sub, icon: Icon, right, className }: SectionHeaderProps) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && (
          <div className="mb-1 text-[11px] font-bold uppercase tracking-widest text-indigo-500">
            {eyebrow}
          </div>
        )}
        <h2 className="flex items-center gap-2.5 text-3xl font-bold text-[var(--nm-text)]">
          {Icon && <Icon className="size-6 text-[var(--nm-accent)]" strokeWidth={2} />}
          {title}
        </h2>
        {sub && <p className="mt-1 max-w-2xl text-sm text-[var(--nm-muted)]">{sub}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}
