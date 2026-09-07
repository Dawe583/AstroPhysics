import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  icon?: LucideIcon;
  text: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, text, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="nm-raised-sm flex size-14 items-center justify-center rounded-full">
          <Icon className="size-6 text-[var(--nm-muted)]" strokeWidth={1.8} />
        </div>
      )}
      <p className="text-sm text-[var(--nm-muted)]">{text}</p>
      {action}
    </div>
  );
}
