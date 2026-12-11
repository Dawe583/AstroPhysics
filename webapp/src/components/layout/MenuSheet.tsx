import { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Drawer } from "vaul";
import { X } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { ALL_SECTIONS, recordDockUsage } from "./DockBar";
import { useI18n } from "@/lib/i18n";

interface MenuSheetProps {
  open: boolean;
  onClose: () => void;
}

/** Native-feeling mobile drawer. Vaul owns drag, focus trapping and dismissal. */
export default function MenuSheet({ open, onClose }: MenuSheetProps) {
  const { t } = useI18n();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!open) return;
    recordDockUsage(pathname);
    document.documentElement.dataset.menuSheetOpen = "true";
    return () => {
      delete document.documentElement.dataset.menuSheetOpen;
    };
  }, [open, pathname]);

  return (
    <Drawer.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }} dismissible>
      <Drawer.Portal>
        <Drawer.Overlay
          data-testid="menu-scrim"
          className="fixed inset-0 bg-[var(--nm-scrim)] backdrop-blur-[2px] lg:hidden"
          style={{ zIndex: "var(--z-sheet)" }}
        />
        <Drawer.Content
          id="mobile-menu-sheet"
          data-testid="menu-sheet"
          aria-label={t("Menu")}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            document.querySelector<HTMLElement>('[aria-controls="mobile-menu-sheet"]')?.focus();
          }}
          className="nm-glass nm-liquid-panel fixed inset-x-0 bottom-0 mx-auto flex max-h-[82dvh] w-full min-w-0 flex-col overflow-hidden rounded-t-[var(--r-lg)] border-x border-t border-[color-mix(in_srgb,var(--nm-glass-border)_28%,transparent)] pl-[calc(1rem+var(--sal))] pr-[calc(1rem+var(--sar))] pb-[calc(var(--sp-6)+var(--sab))] pt-2 outline-none lg:hidden"
          style={{ zIndex: "var(--z-sheet)" }}
        >
          <div className="flex items-center justify-center py-3" aria-hidden="true">
            <span className="h-1.5 w-12 rounded-full bg-[var(--nm-muted)] opacity-35" />
          </div>
          <div className="mb-4 flex items-center justify-between">
            <Drawer.Title className="display text-xl font-bold">{t("Menu")}</Drawer.Title>
            <Drawer.Close asChild>
              <button
                type="button"
                aria-label={t("Zavřít menu")}
                className="nm-btn nm-btn-ghost flex size-12 items-center justify-center rounded-full text-[var(--nm-muted)]"
              >
                <X size={22} weight="bold" aria-hidden="true" />
              </button>
            </Drawer.Close>
          </div>
          <nav aria-label={t("Všechny sekce")} className="min-h-0 overflow-y-auto">
            <ul className="grid grid-cols-3 gap-2 pb-1">
              {ALL_SECTIONS.map((item) => {
                const active = pathname === item.to;
                const Icon = item.icon;
                return (
                  <li key={item.to} className="min-w-0 last:col-span-3">
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      aria-label={t(item.label)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[88px] min-w-[44px] flex-col items-center justify-center gap-1.5 rounded-[20px] px-2 py-3 text-xs font-semibold leading-tight transition-[color,background-color,box-shadow,transform] duration-150",
                        active ? "nm-inset text-[var(--nm-accent)] ring-1 ring-[color-mix(in_srgb,var(--nm-accent)_24%,transparent)]" : "nm-raised-sm text-[var(--nm-muted)] hover:-translate-y-0.5"
                      )}
                    >
                      <Icon size={28} weight={active ? "bold" : "regular"} aria-hidden="true" />
                      <span className="text-center">{t(item.label)}</span>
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
