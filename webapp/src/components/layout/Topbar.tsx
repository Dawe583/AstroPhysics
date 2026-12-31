import { Clock3, Languages, PanelLeft, LibraryBig } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AtlasIcon } from "./AtlasIcon";
import { ObservatoryMark } from "./ObservatoryMark";
import { ThemeToggle, NeuTooltip } from "@/components/ui";
import { useI18n } from "@/lib/i18n";

export function pageTitleFromPath(path: string): string {
  switch (path) {
    case "/": return "Pozorování";
    case "/workspace": return "Výzkumná plocha";
    case "/mission-control": return "Mission Control";
    case "/connections": return "Mapa znalostí";
    case "/signals": return "Vědecká observatoř";
    case "/studio": return "Studio";
    case "/gallery": return "Vesmír ve 3D";
    case "/moon": return "Měsíční observatoř";
    case "/kepler": return "Keplerovy dráhy";
    case "/experiments": return "Atlas experimentů";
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
    default: return path.startsWith("/studio/") ? "Studio" : "Stránka nenalezena";
  }
}

interface TopbarProps { title: string; compact?: boolean; onToggleRail?: () => void }

function openPalette() {
  window.dispatchEvent(new CustomEvent("open-command-palette"));
}

export default function Topbar({ title, compact, onToggleRail }: TopbarProps) {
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
        <div className="title-cluster">
          <button className="rail-switch" aria-label={language==="en"?"Compact navigation":"Kompaktní navigace"} aria-pressed={compact} onClick={onToggleRail}><PanelLeft size={19}/></button>
          <span className="atlas-crumb">{title}</span>
        </div>
        <div className="atlas-head-actions">
          <UtcClock />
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
          <Link className="library-link" to="/materials" title={language==="en"?"Materials":"Materiály"}><LibraryBig size={20}/></Link>
          <button type="button" className="language-toggle" aria-label={language==="en"?"Přepnout do češtiny":"Switch to English"} onClick={()=>useI18n.getState().setLanguage(language==="en"?"cs":"en")}><Languages size={18}/>{language.toUpperCase()}</button>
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

function UtcClock(){
  const [time,setTime]=useState(()=>new Date())
  useEffect(()=>{
    const timer=setInterval(()=>setTime(new Date()),1000)
    return ()=>clearInterval(timer)
  },[])
  return <time className="utc-clock"><Clock3 size={16}/>{time.toISOString().slice(11,19)} UTC</time>
}
