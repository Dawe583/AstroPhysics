import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Drawer } from "vaul";
import { AtlasIcon } from "./AtlasIcon";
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
  const openedFrom = useRef(pathname);

  useEffect(() => {
    if (!open) return;
    // Hiding the drawer with CSS alone leaves the rest of the page inert.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismissOnDesktop = () => { if (desktop.matches) onClose(); };
    dismissOnDesktop();
    desktop.addEventListener("change", dismissOnDesktop);
    return () => desktop.removeEventListener("change", dismissOnDesktop);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    recordDockUsage(pathname);
    document.documentElement.dataset.menuSheetOpen = "true";
    return () => {
      delete document.documentElement.dataset.menuSheetOpen;
    };
  }, [open, pathname]);

  return (
    <Drawer.Root autoFocus open={open} onOpenChange={(next) => { if (!next) onClose(); }} dismissible>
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
          aria-describedby={undefined}
          onKeyDown={(e) => {
            // Search would open beneath the modal and could never receive focus.
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onOpenAutoFocus={() => { openedFrom.current = pathname; }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const main = document.getElementById("main-content");
            const opener = document.getElementById("mobile-menu-opener");
            if (openedFrom.current !== pathname) main?.focus();
            else if (opener?.getClientRects().length) opener.focus();
            else (document.querySelector<HTMLElement>(".atlas-rail [aria-current=page]") ?? main)?.focus();
          }}
          className="nm-glass nm-liquid-panel fixed inset-x-0 bottom-0 mx-auto flex max-h-[calc(100dvh-var(--sat)-44px)] w-full min-w-0 flex-col overflow-clip rounded-t-[var(--r-lg)] border-x border-t border-[color-mix(in_srgb,var(--nm-glass-border)_28%,transparent)] pl-[calc(1rem+var(--sal))] pr-[calc(1rem+var(--sar))] pb-[calc(var(--sp-6)+var(--sab))] pt-2 outline-none lg:hidden"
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
                <AtlasIcon.close size={22} aria-hidden="true" />
              </button>
            </Drawer.Close>
          </div>
          <nav
            aria-label={t("Všechny sekce")}
            className="min-h-0 overflow-y-auto"
            onFocus={(e) => {
              // The focus trap wraps with preventScroll; reveal that link in landscape.
              if (e.target.matches(":focus-visible")) {
                e.target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
              }
            }}
          >
            <ul className="atlas-sheet-links">
              {ALL_SECTIONS.map((item) => {
                const active = pathname === item.to;
                const Icon = item.icon;
                return (
                  <li key={item.to} className="min-w-0">
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      aria-label={t(item.label)}
                      aria-current={active ? "page" : undefined}
                      className="atlas-sheet-link"
                    >
                      <Icon size={21} aria-hidden="true" />
                      <span>{t(item.label)}</span>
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
