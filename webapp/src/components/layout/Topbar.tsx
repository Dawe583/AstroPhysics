import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AtlasIcon } from "./AtlasIcon";
import { ObservatoryMark } from "./ObservatoryMark";
import { ThemeToggle, NeuTooltip } from "@/components/ui";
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
  const navigate = useNavigate();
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
    <header className="atlas-topbar">
      <div className="ap-topbar-row atlas-head-row">
        <Link className="atlas-brand" to="/" aria-label="AstroPhysics">
          <ObservatoryMark />
          <span>AstroPhysics</span>
        </Link>
        <span className="atlas-crumb">{title}</span>
        <div className="atlas-head-actions">
          <div className="atlas-search-control">
            <NeuTooltip content={t("Hledat (Ctrl+K)")} side="bottom">
              <button type="button" onClick={openPalette} aria-label={t("Hledat")}
                aria-keyshortcuts="Control+k Meta+k" className="atlas-search">
                <AtlasIcon.search size={19} aria-hidden="true" />
                <span>{t("Hledat")}</span>
              </button>
            </NeuTooltip>
            <kbd aria-hidden="true">Ctrl K</kbd>
          </div>
          <div className="hidden items-center gap-1 sm:flex">
            <NeuTooltip content={t("Notifikace")} side="bottom">
              <button type="button" onClick={() => navigate("/settings")} aria-label={t("Notifikace")} className="atlas-icon-button">
                <AtlasIcon.bell size={20} aria-hidden="true" />
              </button>
            </NeuTooltip>
            <ThemeToggle />
          </div>
          <div ref={menuRef} className="relative shrink-0 sm:hidden">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={t("Další akce")}
              aria-expanded={menuOpen}
              aria-controls="topbar-overflow-menu"
              className="atlas-icon-button"
            >
              <AtlasIcon.more size={22} aria-hidden="true" />
            </button>
            {menuOpen && (
              <ul
                ref={panelRef}
                id="topbar-overflow-menu"
                aria-label={t("Další akce")}
                className="nm-raised rounded-nm-md absolute right-0 top-[calc(100%+8px)] flex w-56 flex-col gap-1 p-2"
              >
                <li>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); navigate("/settings"); }}
                    className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold"
                  >
                    <AtlasIcon.bell size={18} aria-hidden="true" />
                    {t("Notifikace")}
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
