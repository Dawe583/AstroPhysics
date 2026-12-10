import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import {
  BookIcon, FolderIcon, NotePencilIcon,
  CrosshairIcon, Gauge, Spiral, GearIcon,
  Flask, ChartScatter, ListChecks, GraduationCapIcon, DownloadSimple,
} from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";
import Topbar, { pageTitleFromPath } from "./Topbar";
import DockBar from "./DockBar";
import { Starfield } from "@/components/ui";

const MenuSheet = lazy(() => import("./MenuSheet"));
const CommandPalette = lazy(() => import("./CommandPalette"));

function PaletteMountReplay() {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  }, []);
  return <CommandPalette />;
}

interface NavItem { to: string; label: string; icon: IconType; }

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Pozorování", icon: CrosshairIcon },
  { to: "/lab", label: "Laboratoř", icon: Flask },
  { to: "/viz", label: "Vizualizace", icon: ChartScatter },
  { to: "/research", label: "Výzkum", icon: NotePencilIcon },
  { to: "/learn", label: "Učení", icon: GraduationCapIcon },
  { to: "/ladder", label: "Žebříček", icon: ListChecks },
  { to: "/studies", label: "Studium", icon: BookIcon },
  { to: "/projects", label: "Projekty", icon: FolderIcon },
  { to: "/tasks", label: "Úkoly", icon: Gauge },
  { to: "/resources", label: "Zdroje", icon: Spiral },
  { to: "/roadmap", label: "Roadmapa", icon: Gauge },
  { to: "/settings", label: "Nastavení", icon: GearIcon },
  { to: "/install", label: "Instalace", icon: DownloadSimple },
];

function navCls(active: boolean) {
  return cn(
    "relative flex items-center justify-center rounded-full transition-[transform,opacity,background-color] duration-200",
    active ? "nm-inset text-[var(--nm-accent)] ring-1 ring-[color-mix(in_srgb,var(--nm-accent)_22%,transparent)]" : "text-[var(--nm-muted)] hover:bg-white/60 dark:hover:bg-white/10"
  );
}

function ActiveDot({ visible }: { visible: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute bottom-1 h-1 w-1 rounded-full bg-[var(--nm-accent)] transition-opacity duration-150",
        visible ? "opacity-100" : "opacity-0"
      )}
    />
  );
}

function FloatingNavDesktop() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  return (
    <nav aria-label={t("Hlavní navigace")} data-depth={3} style={{ zIndex: "var(--z-dock)" }} className="nm-glass nm-liquid-nav fixed left-[calc(1.5rem+var(--sal))] top-1/2 hidden w-[68px] max-h-[calc(100dvh-2rem)] -translate-y-1/2 flex-col gap-1 overflow-y-auto rounded-full p-2 [scrollbar-width:none] lg:flex [&::-webkit-scrollbar]:hidden">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <NavLink key={item.to} to={item.to} title={t(item.label)} aria-label={t(item.label)} aria-current={active ? "page" : undefined} className={cn(navCls(active), "h-11 w-11 flex-col")}>
            <Icon size={22} weight={active ? "bold" : "regular"} aria-hidden="true" />
            <ActiveDot visible={active} />
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function Shell() {
  const { pathname } = useLocation();
  const dark = useDashboard((s) => s.dark);
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const pageTitle = t(pageTitleFromPath(pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const toggleMenu = useCallback(() => {
    setMenuMounted(true);
    setMenuOpen((v) => !v);
  }, []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const applyDepth = () => {
      try {
        const show = localStorage.getItem("nm-show-depth") === "1";
        document.documentElement.dataset.showDepth = show ? "true" : "false";
      } catch { /* ignore */ }
    };
    applyDepth();
    window.addEventListener("storage", applyDepth);
    window.addEventListener("nm-depth-changed", applyDepth);
    return () => {
      window.removeEventListener("storage", applyDepth);
      window.removeEventListener("nm-depth-changed", applyDepth);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.classList.toggle("dark", dark);
    const themeColor = dark ? "#05080f" : "#e5e7eb";
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
      meta.content = themeColor;
    });
    try { localStorage.setItem("astrophysics-theme", dark ? "dark" : "light"); } catch { /* ignore */ }
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = "ltr";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta) meta.content = t("AstroLab — reálná TESS fotometrie, exoplanety a výpočty v jedné offline-first aplikaci.");
  }, [language, t]);

  useEffect(() => {
    const onOpen = () => setPaletteMounted(true);
    window.addEventListener("open-command-palette", onOpen);
    return () => window.removeEventListener("open-command-palette", onOpen);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k" || e.repeat || e.isComposing) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      const editable =
        !!target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (editable && !target?.closest("[data-command-palette]")) return;
      e.preventDefault();
      setPaletteMounted(true);
      window.dispatchEvent(new CustomEvent("toggle-command-palette"));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Zavri sheet pri navigaci (mobil)
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.title = `${pageTitle} · AstroLab`;
  }, [pageTitle]);

  const mainRef = useRef<HTMLElement>(null);
  const prevPath = useRef(pathname);
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    mainRef.current?.focus();
  }, [pathname]);

  return (
    <div className="min-h-[100dvh] min-w-0">
      <a href="#main-content" className="skip-link">{t("Přeskočit na obsah")}</a>
      <div className="nm-stars" aria-hidden="true" />
      <Starfield />
      <Topbar title={pageTitle} />
      <FloatingNavDesktop />
      <DockBar open={menuOpen} onToggle={toggleMenu} />
      {menuMounted && (
        <Suspense fallback={null}>
          <MenuSheet open={menuOpen} onClose={closeMenu} />
        </Suspense>
      )}
      <main ref={mainRef} id="main-content" tabIndex={-1} className="relative min-w-0 pl-[calc(1rem+var(--sal))] pr-[calc(1rem+var(--sar))] pt-3 sm:pl-[calc(2rem+var(--sal))] sm:pr-[calc(2rem+var(--sar))] sm:pt-4 lg:pl-[calc(6rem+var(--sal))] lg:pr-[calc(2.5rem+var(--sar))]" style={{ zIndex: "var(--z-content)" }}>
        <motion.div key={pathname} data-route={pathname} initial="hidden" animate="show" variants={fadeUp} custom={0} className="page-transition mx-auto w-full min-w-0 max-w-[var(--page-max)]">
          <Outlet />
        </motion.div>
      </main>
      {paletteMounted && (
        <Suspense fallback={null}>
          <PaletteMountReplay />
        </Suspense>
      )}
    </div>
  );
}