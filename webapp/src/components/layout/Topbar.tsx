import { LibraryBig } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AtlasIcon } from "./AtlasIcon";
import { ObservatoryMark } from "./ObservatoryMark";
import { ThemeToggle, NeuTooltip } from "@/components/ui";
import { useI18n } from "@/lib/i18n";

export function pageTitleFromPath(path: string): string {
  switch (path) {
    case "/": return "Pozorování";
    case "/studio": return "Studio";
    case "/gallery": return "Vesmír ve 3D";
    case "/archive": return "Archiv souborů";
    case "/sky": return "Hvězdná mapa";
    case "/materials": return "Materiály";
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
    case "/dark-matter": return "Temná hmota";
    case "/compact-objects": return "Kompaktní objekty";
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
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLButtonElement>(null);

  // Zavřít nabídku při přesunu fokusu nebo kliknutí mimo ni a přes Escape.
  useEffect(() => {
    if (!menuOpen) return;
    panelRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();
    const onOutside = (e: PointerEvent | FocusEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const wide = window.matchMedia("(min-width: 40rem)");
    const onWide = () => {
      if (!wide.matches) return;
      setMenuOpen(false);
      searchRef.current?.focus();
    };
    window.addEventListener("pointerdown", onOutside);
    window.addEventListener("focusin", onOutside);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("focusin", onOutside);
      wide.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  return (
    <header className="atlas-topbar">
      <div className="atlas-head-row">
        <Link className="atlas-brand" to="/" aria-label="AstroPhysics">
          <ObservatoryMark />
          <span>Astro<wbr />Physics</span>
        </Link>
        <span className="atlas-crumb">{title}</span>
        <div className="atlas-head-actions">
          <Link className="atlas-icon-button cosmic-library" to="/materials" aria-label={language === "en" ? "Materials" : "Materiály"}>
            <LibraryBig size={19} /><span>{language === "en" ? "Materials" : "Materiály"}</span>
          </Link>
          <div className="atlas-search-control">
            <NeuTooltip content={t("Hledat (Ctrl+K)")} side="bottom">
              <button ref={searchRef} type="button" onClick={openPalette} aria-label={t("Hledat")}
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
          <div
            ref={menuRef}
            className="relative shrink-0 sm:hidden"
            onKeyDown={(e) => {
              // Restore a stable target before the global search shortcut records focus.
              if (!menuOpen || e.repeat || e.nativeEvent.isComposing) return;
              if (e.key === "Escape" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
                setMenuOpen(false);
                triggerRef.current?.focus();
              }
            }}
          >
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
                className="nm-raised rounded-nm-md absolute right-0 flex flex-col gap-1 p-2"
              >
                <li>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); navigate("/settings"); }}
                    className="flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold"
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
