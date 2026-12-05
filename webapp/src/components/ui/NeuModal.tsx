import { memo, useEffect, useId, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "@/lib/icons";
import { modalEnter, transitionOpen } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NeuModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  wide?: boolean;
}

function NeuModalInner({ open, onClose, title, children, footer, className, wide = false }: NeuModalProps) {
  const titleId = useId();
  const descId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="nm-modal-backdrop fixed inset-0 flex items-end justify-center p-3 sm:items-center sm:p-6"
          style={{ zIndex: "var(--z-modal)" }}
          data-depth="scrim"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={transitionOpen}
          onClick={onClose} role="presentation"
        >
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descId}
            onClick={(e) => e.stopPropagation()}
            data-depth={4}
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={modalEnter}
            className={cn("nm-modal-panel max-h-[88vh] w-full overflow-y-auto p-5 sm:p-7", wide ? "max-w-2xl" : "max-w-lg", className)}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h3 id={titleId} className="display text-xl font-bold text-[var(--nm-text)]">{title}</h3>
              <button type="button" onClick={onClose} aria-label="Zavřít dialog" className="nm-btn shrink-0 p-2">
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <div id={descId}>{children}</div>
            {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

}

export const NeuModal = memo(NeuModalInner);
