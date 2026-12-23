import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";
import Topbar, { pageTitleFromPath } from "./Topbar";
import DockBar, { ALL_SECTIONS } from "./DockBar";
import { AmbientBackdrop } from "@/components/atlas/AmbientBackdrop";
import { motion, useReducedMotion } from "framer-motion";

const MenuSheet = lazy(() => import("./MenuSheet"));
const CommandPalette = lazy(() => import("./CommandPalette"));

function PaletteMountReplay() {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  }, []);
  return <CommandPalette />;
}

const GROUPS = [
  { cs: "Observatoř", en: "Observatory", items: ALL_SECTIONS.slice(0, 6) },
  { cs: "Studovna", en: "Study", items: ALL_SECTIONS.slice(6, 13) },
  { cs: "Aplikace", en: "Application", items: ALL_SECTIONS.slice(13) },
];

function AtlasRail() {
  const { language, t } = useI18n();
  return (
    <nav aria-label={t("Hlavní navigace")} className="atlas-rail">
      {GROUPS.map(group => (
        <div key={group.en} className="atlas-rail-group">
          <div className="atlas-rail-label">{group[language]}</div>
          {group.items.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end aria-label={t(label)}>
              <Icon size={20} aria-hidden="true" />
              <span>{t(label)}</span>
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

export default function Shell() {
  const { pathname } = useLocation();
  const dark = useDashboard((s) => s.dark);
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const pageTitle = t(pageTitleFromPath(pathname));
  const reduceMotion = useReducedMotion();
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
    const themeColor = dark ? "#0e151d" : "#f3f2ed";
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
      <AmbientBackdrop />
      <a href="#main-content" className="skip-link">{t("Přeskočit na obsah")}</a>
      <Topbar title={pageTitle} />
      <AtlasRail />
      <DockBar open={menuOpen} onToggle={toggleMenu} />
      {menuMounted && (
        <Suspense fallback={null}>
          <MenuSheet open={menuOpen} onClose={closeMenu} />
        </Suspense>
      )}
      <main ref={mainRef} id="main-content" tabIndex={-1} className="atlas-main">
        <motion.div
          key={pathname}
          data-route={pathname}
          className="page-transition mx-auto w-full min-w-0 max-w-[var(--page-max)]"
          initial={reduceMotion ? false : { opacity: 0.2, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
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
