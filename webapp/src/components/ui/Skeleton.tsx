import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/store";

export interface SkeletonProps {
  className?: string;
  label?: string;
}

export function Skeleton({ className, label }: SkeletonProps) {
  const { t } = useI18n();
  return <div role="status" aria-label={label ?? t("Načítání…")} className={cn("nm-inset-sm nm-skeleton animate-pulse motion-reduce:animate-none rounded-xl min-h-[1rem]", className)} />;
}
