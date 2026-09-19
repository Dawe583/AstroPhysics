import { memo, useEffect, useId, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "@/lib/icons";
import { modalEnter, transitionOpen } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  hideClose?: boolean;
}

const sizeClasses: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  full: "max-w-4xl",
};

function ModalInner({ open, onClose, title, description, children, footer, className, size = "md", hideClose }: ModalProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 pointer-events-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-[var(--nm-scrim)] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transitionOpen}
          onClick={onClose}
          aria-hidden="true"
        />
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={modalEnter}
          className={cn(
            "relative w-full nm-raised-lg overflow-hidden pointer-events-auto",
            sizeClasses[size],
            className
          )}
        >
          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-[var(--nm-glass-border)]">
            <div>
              <h2 id={titleId} className="font-display text-lg font-semibold text-[var(--nm-text)]">
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-1 text-sm text-[var(--nm-muted)]">
                  {description}
                </p>
              )}
            </div>
            {!hideClose && (
              <button
                onClick={onClose}
                className="nm-btn p-2 rounded-full flex-shrink-0"
                aria-label="Zavřít"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          {/* Content */}
          <div className="p-6 max-h-[60vh] overflow-y-auto">
            {children}
          </div>
          {/* Footer */}
          {footer && (
            <div className="flex items-center justify-end gap-3 p-6 border-t border-[var(--nm-glass-border)] bg-[var(--nm-surface-2)]">
              {footer}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export const Modal = memo(ModalInner);
Modal.displayName = "Modal";
