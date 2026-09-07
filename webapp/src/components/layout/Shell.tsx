import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import {
  ChartBar,
  BookIcon,
  FolderIcon,
  NotePencilIcon,
  CrosshairIcon,
  Gauge,
  Spiral,
  GearIcon,
} from "@/lib/icons";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";
import Topbar, { pageTitleFromPath } from "./Topbar";
import CommandPalette from "./CommandPalette";

interface NavItem {
  to: string;
  label: string;
  icon: IconType;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Přehled", icon: ChartBar },
  { to: "/studies", label: "Studium", icon: BookIcon },
  { to: "/projects", label: "Projekty", icon: FolderIcon },
  { to: "/research", label: "Výzkum", icon: NotePencilIcon },
  { to: "/tasks", label: "Úkoly", icon: CrosshairIcon },
  { to: "/resources", label: "Zdroje", icon: Gauge },
  { to: "/roadmap", label: "Roadmapa", icon: Spiral },
  { to: "/settings", label: "Nastavení", icon: GearIcon },
];

function FloatingNavDesktop() {
  const { pathname } = useLocation();
  return (
    <nav className="hidden lg:flex flex-col gap-1 fixed left-6 top-1/2 -translate-y-1/2 z-40 nm-raised rounded-full p-2 w-[68px]">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            title={item.label}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-200",
              active
                ? "nm-inset text-[var(--nm-accent)]"
                : "text-[var(--nm-muted)] hover:bg-white/60"
            )}
          >
            <Icon size={20} weight={active ? "fill" : "regular"} />
          </NavLink>
        );
      })}
    </nav>
  );
}

function FloatingNavMobile() {
  const { pathname } = useLocation();
  return (
    <nav className="lg:hidden flex gap-1 fixed bottom-5 left-1/2 -translate-x-1/2 z-40 nm-raised rounded-full p-1.5 max-w-[94vw] overflow-x-auto">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            title={item.label}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-colors duration-200",
              active
                ? "nm-inset text-[var(--nm-accent)]"
                : "text-[var(--nm-muted)] hover:bg-white/60"
            )}
          >
            <Icon size={20} weight={active ? "fill" : "regular"} />
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function Shell() {
  const { pathname } = useLocation();
  const pageTitle = pageTitleFromPath(pathname);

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
      <div className="nm-stars" />
      <Topbar title={pageTitle} />
      <FloatingNavDesktop />
      <FloatingNavMobile />
      <main className="pt-2 pl-5 sm:pl-6 lg:pl-24 pb-24 lg:pb-10">
        <motion.div
          key={pathname}
          initial="hidden"
          animate="show"
          variants={fadeUp}
          custom={0}
          className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10"
        >
          <Outlet />
        </motion.div>
      </main>
      <CommandPalette />
    </div>
  );
}
