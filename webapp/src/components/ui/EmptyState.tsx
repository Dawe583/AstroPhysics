import type { ReactNode } from "react";
import type { IconType } from "@/lib/icons";
import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  icon?: IconType;
  text: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: IconCmp, text, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4 px-6 py-14 text-center", className)}>
      {IconCmp && (
        <div className="nm-raised-sm flex h-12 w-12 items-center justify-center rounded-full">
          <IconCmp size={22} weight="thin" className="text-[var(--nm-muted)]" />
        </div>
      )}
      <p className="max-w-[45ch] text-sm text-[var(--nm-muted)]">{text}</p>
      {action}
    </div>
  );
}
