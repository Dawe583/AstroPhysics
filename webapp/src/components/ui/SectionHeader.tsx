import { Readout } from "@/components/space/Readout";
import { Scene } from "@/components/space/Scene";
import type { ReactNode } from "react";
import { memo } from "react";
import type { IconType } from "@/lib/icons";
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
  level?: 1 | 2;
}

function SectionHeaderInner({ eyebrow, title, sub, subtitle, icon: IconCmp, right, className, align = "left", level = 2 }: SectionHeaderProps) {
  const desc = sub ?? subtitle;
  const centered = align === "center";
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div
      className={cn("section-heading mb-6 flex flex-wrap gap-x-6 gap-y-3", level === 1 && "section-heading--page", centered ? "flex-col items-center text-center" : "items-end justify-between", className)}
    >
      <div className={cn(centered && "flex flex-col items-center")}>
        {eyebrow && (
          <span className="section-heading__eyebrow">
            {eyebrow}
          </span>
        )}
        <Heading className="section-heading__title display flex items-center gap-2.5 text-2xl font-medium tracking-tight text-[var(--nm-text)]">
          {IconCmp && <IconCmp size={24} weight="duotone" aria-hidden="true" className="text-[var(--nm-accent)]" />}
          {title}
        </Heading>
        {desc && <p className="mt-2 max-w-[63ch] text-base leading-relaxed text-[var(--nm-muted)]">{desc}</p>}
        {level === 1 && <Readout />}
      </div>
      {level === 1 && <Scene />}
      {right && <div className="flex shrink-0 flex-wrap items-center gap-3">{right}</div>}
    </div>
  );

}

export const SectionHeader = memo(SectionHeaderInner);
