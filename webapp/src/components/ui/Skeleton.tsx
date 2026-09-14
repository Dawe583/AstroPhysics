import { cn } from "@/lib/cn";

export interface SkeletonProps {
  className?: string;
  label?: string;
}

export function Skeleton({ className, label = "Načítání…" }: SkeletonProps) {
  return <div role="status" aria-label={label} className={cn("nm-inset-sm nm-skeleton animate-pulse rounded-xl min-h-[1rem]", className)} />;
}
