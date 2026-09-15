import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { fade150, reducedFade, sheetSpring } from "@/lib/motion";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { ALL_SECTIONS, recordDockUsage } from "./DockBar";

interface MenuSheetProps {
  open: boolean;
  onClose: () => void;
}

export default function MenuSheet({ open, onClose }: MenuSheetProps) {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  // Esc zavira + zamknuty scroll pozadi + navrat focusu
  useEffect(() => {
    if (!open) return;
    prevFocus.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Jednoduchy focus-trap: Tab cykluje uvnitr sheetu
      if (e.key === "Tab" && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    // Focus dovnitr po otevreni
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus.current?.focus?.();
    };
  }, [open, onClose]);

  // Navigace ze sheetu: zavrit + zapsat usage
  useEffect(() => {
    if (open) {
      recordDockUsage(pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const sheetMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 24 },
      };
  const sheetTransition = reduceMotion ? reducedFade : sheetSpring;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            data-testid="menu-scrim"
            aria-hidden="true"
            className="fixed inset-0 bg-black/35" style={{ zIndex: "var(--z-sheet)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduceMotion ? reducedFade : fade150}
            onClick={onClose}
          />
          <motion.div
            ref={sheetRef}
            id="mobile-menu-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-testid="menu-sheet"
            className="nm-glass fixed inset-x-0 bottom-0 mx-auto w-full max-w-[480px] rounded-t-3xl px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-2 lg:hidden" style={{ zIndex: "var(--z-sheet)" }}
            {...sheetMotion}
            transition={sheetTransition}
            drag={reduceMotion ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.12}
            onDragEnd={(_, info) => {
              if (info.offset.y > 80 || info.velocity.y > 500) onClose();
            }}
          >
            <div className="flex items-center justify-center py-2" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-[var(--nm-muted)] opacity-40" />
            </div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="display text-lg font-bold">Menu</h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Zavrit menu"
                className="nm-inset-sm flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--nm-muted)]"
              >
                <X size={20} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Vsechny sekce">
              <ul className="grid grid-cols-4 gap-1 pb-2">
                {ALL_SECTIONS.map((item) => {
                  const active = pathname === item.to;
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        aria-label={item.label}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[68px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] leading-tight transition-colors duration-150",
                          active
                            ? "nm-inset text-[var(--nm-accent)]"
                            : "text-[var(--nm-muted)]"
                        )}
                      >
                        <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" />
                        <span className="text-center">{item.label}</span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-1 w-1 rounded-full bg-[var(--nm-accent)]",
                            active ? "opacity-100" : "opacity-0"
                          )}
                        />
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
