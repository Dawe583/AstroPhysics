import { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Drawer } from "vaul";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { ALL_SECTIONS, recordDockUsage } from "./DockBar";

interface MenuSheetProps {
  open: boolean;
  onClose: () => void;
}

/** Native-feeling mobile drawer. Vaul owns drag, focus trapping and dismissal. */
export default function MenuSheet({ open, onClose }: MenuSheetProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (open) recordDockUsage(pathname);
  }, [open, pathname]);

  return (
    <Drawer.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }} dismissible>
      <Drawer.Portal>
        <Drawer.Overlay
          data-testid="menu-scrim"
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] lg:hidden"
          style={{ zIndex: "var(--z-sheet)" }}
        />
        <Drawer.Content
          id="mobile-menu-sheet"
          data-testid="menu-sheet"
          aria-label="Menu"
          className="nm-glass fixed inset-x-0 bottom-0 mx-auto w-full min-w-0 max-w-[520px] overflow-hidden rounded-t-[28px] border-x border-t border-white/20 px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-2 outline-none lg:hidden"
          style={{ zIndex: "var(--z-sheet)" }}
        >
          <div className="flex items-center justify-center py-2" aria-hidden="true">
            <span className="h-1 w-11 rounded-full bg-[var(--nm-muted)] opacity-35" />
          </div>
          <div className="mb-3 flex items-center justify-between">
            <Drawer.Title className="display text-lg font-bold">Menu</Drawer.Title>
            <Drawer.Close asChild>
              <button
                type="button"
                aria-label="Zavřít menu"
                className="nm-btn nm-btn-ghost flex size-11 items-center justify-center rounded-full text-[var(--nm-muted)]"
              >
                <X size={20} weight="bold" aria-hidden="true" />
              </button>
            </Drawer.Close>
          </div>
          <nav aria-label="Všechny sekce">
            <ul className="grid grid-cols-4 gap-1.5 pb-2">
              {ALL_SECTIONS.map((item) => {
                const active = pathname === item.to;
                const Icon = item.icon;
                return (
                  <li key={item.to} className="min-w-0">
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[72px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] leading-tight transition-[color,background-color,box-shadow] duration-150",
                        active ? "nm-inset text-[var(--nm-accent)]" : "text-[var(--nm-muted)] hover:bg-white/40 dark:hover:bg-white/5"
                      )}
                    >
                      <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" />
                      <span className="text-center">{item.label}</span>
                      <span aria-hidden="true" className={cn("h-1 w-1 rounded-full bg-[var(--nm-accent)]", active ? "opacity-100" : "opacity-0")} />
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
