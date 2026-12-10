import { useEffect, useRef, useState } from "react";
import { Bell, DotsThree, MagnifyingGlass, Planet } from "@/lib/icons";
import { NeuAvatar, ThemeToggle, NeuTooltip } from "@/components/ui";
import { useI18n } from "@/lib/i18n";

export function pageTitleFromPath(path: string): string {
  switch (path) {
    case "/": return "Pozorování";
    case "/systems": return "Systémy";
    case "/gw": return "Gravitační vlny";
    case "/prehled": return "Přehled";
    case "/studies": return "Studium";
    case "/projects": return "Projekty";
    case "/research": return "Výzkum";
    case "/tasks": return "Úkoly";
    case "/resources": return "Zdroje";
    case "/roadmap": return "Roadmapa";
    case "/settings": return "Nastavení";
    case "/lab": return "Laboratoř";
    case "/viz": return "Vizualizace";
    case "/ladder": return "Žebříček vzdáleností";
    case "/learn": return "Učení";
    case "/install": return "Instalace";
    default: return "Stránka nenalezena";
  }
}

interface TopbarProps { title: string; }

function openPalette() {
  window.dispatchEvent(new CustomEvent("open-command-palette"));
}

export default function Topbar({ title }: TopbarProps) {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Zavri overflow menu klikem mimo / Esc
  useEffect(() => {
    if (!menuOpen) return;
    panelRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();
    const onPointer = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); triggerRef.current?.focus(); }
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header data-depth={3} style={{ zIndex: "var(--z-topbar)", paddingTop: "var(--sat)" }} className="nm-glass sticky top-0 border-b border-[color-mix(in_srgb,var(--nm-muted)_16%,transparent)]">
      {/* Jeden nowrap radek — nikdy 2 radky. Mobil: logo + hledat + avatar.
          Notifikace + motiv jsou na mobilu v overflow menu, od sm primo v liste. */}
      <div className="ap-topbar-row pl-[calc(1rem+var(--sal))] pr-[calc(1rem+var(--sar))] py-2.5 sm:pl-[calc(1.5rem+var(--sal))] sm:pr-[calc(1.5rem+var(--sar))] lg:pl-[calc(2.5rem+var(--sal))] lg:pr-[calc(2.5rem+var(--sar))] lg:py-3">
        <div className="ap-truncate flex min-w-0 items-center gap-2.5">
          <span className="nm-glow-card flex h-9 w-9 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
            <Planet size={20} weight="bold" className="text-[var(--nm-accent)]" />
          </span>
          <span className="ap-truncate display text-lg font-bold leading-none">AstroPhysics</span>
          <span className="mono hidden text-[10px] uppercase tracking-[0.2em] text-[var(--nm-muted)] md:block">{t("study lab")}</span>
        </div>
        <div className="display hidden shrink-0 text-sm font-semibold text-[var(--nm-muted)] lg:block">{title}</div>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
          <NeuTooltip content={t("Hledat (Ctrl+K)")}>
            <button type="button" onClick={openPalette} title={t("Hledat")} aria-label={t("Hledat")} className="nm-btn min-h-[44px] min-w-[44px] p-2.5">
              <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
            </button>
          </NeuTooltip>
          {/* Desktop: notifikace + motiv primo */}
          <span className="hidden shrink-0 items-center gap-2 sm:contents">
            <NeuTooltip content={t("Notifikace")}>
              <button type="button" title={t("Notifikace")} aria-label={t("Notifikace")} className="nm-btn relative min-h-[44px] min-w-[44px] p-2.5">
                <Bell size={18} weight="bold" aria-hidden="true" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--nm-accent)]" aria-hidden="true" />
              </button>
            </NeuTooltip>
            <ThemeToggle />
          </span>
          <span className="flex shrink-0 items-center gap-2 pl-1">
            <NeuAvatar name="Dawe Ervine" size="md" online className="h-10 w-10" />
            <span className="hidden text-sm font-semibold sm:block">Dawe</span>
          </span>
          {/* Mobil: overflow menu pro notifikace + motiv */}
          <div ref={menuRef} className="relative shrink-0 sm:hidden">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={t("Další akce")}
              aria-expanded={menuOpen}
              aria-controls="topbar-overflow-menu"
              className="nm-btn min-h-[44px] min-w-[44px] p-2.5"
            >
              <DotsThree size={18} weight="bold" aria-hidden="true" />
            </button>
            {menuOpen && (
              <ul
                ref={panelRef}
                id="topbar-overflow-menu"
                aria-label={t("Další akce")}
                className="nm-raised absolute right-0 top-[calc(100%+8px)] flex w-56 flex-col gap-1 p-2"
              >
                <li>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); triggerRef.current?.focus(); }}
                    className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold"
                  >
                    <Bell size={17} aria-hidden="true" />
                    {t("Notifikace")}
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--nm-accent)]" aria-hidden="true" />
                  </button>
                </li>
                <li className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold">
                  <ThemeToggle />
                  {t("Motiv")}
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
