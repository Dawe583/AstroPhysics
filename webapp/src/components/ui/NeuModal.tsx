import { memo, useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "@/lib/icons";
import { sheetEnter, transitionOpen } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { isTopOverlay, lockBodyScroll, popOverlay, pushOverlay } from "@/lib/overlayStack";
import { useI18n } from "@/lib/i18n/store";

export interface NeuModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  wide?: boolean;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getAttribute("aria-hidden") !== "true" && !el.hasAttribute("hidden") && (el.offsetParent !== null || getComputedStyle(el).position === "fixed"),
  );
}

function NeuModalInner({ open, onClose, title, children, footer, className, wide = false }: NeuModalProps) {
  const { t } = useI18n();
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const reduceMotion = useReducedMotion();
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const overlayId = Symbol("neu-modal");
    pushOverlay(overlayId);
    const root = document.documentElement;
    root.dataset.neuModalCount = String(Number(root.dataset.neuModalCount ?? 0) + 1);
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    panel?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!isTopOverlay(overlayId)) return;
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = getFocusable(panel);
      if (items.length === 0) { e.preventDefault(); panel.focus(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel || !panel.contains(active))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || active === panel || !panel.contains(active))) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
      popOverlay(overlayId);
      const depth = Number(root.dataset.neuModalCount ?? 1);
      if (depth > 1) root.dataset.neuModalCount = String(depth - 1);
      else delete root.dataset.neuModalCount;
      if (restoreRef.current?.isConnected) restoreRef.current.focus();
      else document.getElementById("main-content")?.focus();
    };
  }, [open]);

  const panelInitial = reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 };
  const panelAnimate = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 };
  const panelExit = reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98, transition: transitionOpen };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="nm-modal-backdrop fixed inset-0 flex items-end justify-center pt-[max(var(--sp-3),var(--sat))] pb-[max(var(--sp-3),var(--sab))] pl-[max(var(--sp-3),var(--sal))] pr-[max(var(--sp-3),var(--sar))] sm:items-center sm:pt-[max(var(--sp-6),var(--sat))] sm:pb-[max(var(--sp-6),var(--sab))] sm:pl-[max(var(--sp-6),var(--sal))] sm:pr-[max(var(--sp-6),var(--sar))]"
          style={{ zIndex: "var(--z-modal)" }}
          data-depth="scrim"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={transitionOpen}
          onClick={onClose} role="presentation"
        >
          <motion.div
            ref={panelRef}
            role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descId}
            onClick={(e) => e.stopPropagation()}
            tabIndex={-1}
            data-depth={4}
            initial={panelInitial} animate={panelAnimate} exit={panelExit}
            transition={reduceMotion ? transitionOpen : sheetEnter}
            className={cn("nm-modal-panel max-h-[min(88dvh,calc(100dvh-var(--sat)-var(--sab)))] w-full overflow-y-auto p-5 sm:p-7", wide ? "max-w-2xl" : "max-w-lg", className)}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h3 id={titleId} className="display text-xl font-bold text-[var(--nm-text)]">{title}</h3>
              <button type="button" onClick={onClose} aria-label={t("Zavřít dialog")} className="nm-btn shrink-0 p-2">
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <div id={descId}>{children}</div>
            {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );

}

export const NeuModal = memo(NeuModalInner);
