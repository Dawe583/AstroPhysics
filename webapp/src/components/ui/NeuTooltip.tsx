import type { ReactNode } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/cn";

export interface NeuTooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
  side?: "top" | "bottom";
}

/** Accessible hover, focus and long-press tooltip powered by Radix UI. */
export function NeuTooltip({ content, children, className, side = "top" }: NeuTooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={260} skipDelayDuration={120}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          <span className={cn("inline-flex", className)}>{children}</span>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={8}
            collisionPadding={12}
            data-depth={4}
            className="nm-tooltip z-[var(--z-tooltip)] animate-in fade-in-0 zoom-in-95"
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-[var(--nm-surface)]" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
