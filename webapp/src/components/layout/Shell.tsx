import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import {
  ChartBar, BookIcon, FolderIcon, NotePencilIcon,
  CrosshairIcon, Gauge, Spiral, GearIcon,
  Flask, ChartScatter, ListChecks, GraduationCapIcon,
} from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useDashboard } from "@/store";
import Topbar, { pageTitleFromPath } from "./Topbar";
import CommandPalette from "./CommandPalette";
import { Starfield } from "@/components/ui";

interface NavItem { to: string; label: string; icon: IconType; }

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Přehled", icon: ChartBar },
  { to: "/studies", label: "Studium", icon: BookIcon },
  { to: "/projects", label: "Projekty", icon: FolderIcon },
  { to: "/research", label: "Výzkum", icon: NotePencilIcon },
  { to: "/tasks", label: "Úkoly", icon: CrosshairIcon },
  { to: "/resources", label: "Zdroje", icon: Gauge },
  { to: "/roadmap", label: "Roadmapa", icon: Spiral },
  { to: "/lab", label: "Laboratoř", icon: Flask },
  { to: "/viz", label: "Viz lab", icon: ChartScatter },
  { to: "/ladder", label: "Žebříček", icon: ListChecks },
  { to: "/learn", label: "Učení", icon: GraduationCapIcon },
  { to: "/settings", label: "Nastavení", icon: GearIcon },
];

function navCls(active: boolean) {
  return cn(
    "flex items-center justify-center rounded-full transition-all duration-200",
    active ? "nm-inset text-[var(--nm-accent)]" : "text-[var(--nm-muted)] hover:bg-white/60 dark:hover:bg-white/10"
  );
}

function FloatingNavDesktop() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Hlavní navigace" className="nm-glass fixed left-6 top-1/2 z-40 hidden w-[68px] -translate-y-1/2 flex-col gap-1 rounded-full p-2 lg:flex">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <NavLink key={item.to} to={item.to} title={item.label} aria-label={item.label} aria-current={active ? "page" : undefined} className={cn(navCls(active), "h-11 w-11")}>
            <Icon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" />
          </NavLink>
        );
      })}
    </nav>
  );
}

function FloatingNavMobile() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Hlavní navigace" className="nm-glass fixed bottom-5 left-1/2 z-40 flex max-w-[94vw] -translate-x-1/2 gap-1 overflow-x-auto rounded-full p-1.5 lg:hidden">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <NavLink key={item.to} to={item.to} title={item.label} aria-label={item.label} aria-current={active ? "page" : undefined} className={cn(navCls(active), "h-10 w-10 shrink-0")}>
            <Icon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" />
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function Shell() {
  const { pathname } = useLocation();
  const dark = useDashboard((s) => s.dark);
  const pageTitle = pageTitleFromPath(pathname);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("astrophysics-theme", dark ? "dark" : "light"); } catch { /* ignore */ }
  }, [dark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("open-command-palette"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">Přeskočit na obsah</a>
      <div className="nm-stars" aria-hidden="true" />
      <Starfield />
      <Topbar title={pageTitle} />
      <FloatingNavDesktop />
      <FloatingNavMobile />
      <main id="main-content" tabIndex={-1} className="relative z-10 pb-24 pl-5 pt-2 sm:pl-6 lg:pb-10 lg:pl-24">
        <motion.div key={pathname} initial="hidden" animate="show" variants={fadeUp} custom={0} className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <Outlet />
        </motion.div>
      </main>
      <CommandPalette />
    </div>
  );
}
