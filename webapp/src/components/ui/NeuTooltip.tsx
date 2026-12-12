import { memo } from "react";
import { cloneElement, isValidElement, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fade200 } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuTooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
  side?: "top" | "bottom";
}

function NeuTooltipInner({ content, children, className, side = "top" }: NeuTooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const child = open && isValidElement<{ "aria-describedby"?: string }>(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" "),
      })
    : children;
  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
    >
      {child}
      <AnimatePresence>
        {open && (
          <motion.span
            id={id} role="tooltip"
            initial={{ opacity: 0, y: side === "top" ? 4 : -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={fade200}
            className={cn("nm-tooltip absolute left-1/2 -translate-x-1/2", side === "top" ? "bottom-full mb-2" : "top-full mt-2")}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );

}

export const NeuTooltip = memo(NeuTooltipInner);
