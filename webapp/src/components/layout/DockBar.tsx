import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useDockSlide } from "./useDockSlide";
import { Orb } from "./Orb";
import { DockGlass } from "./DockGlass";
import { AtlasIcon } from "./AtlasIcon";
import { useI18n } from "@/lib/i18n";
import {
  DEFAULT_DOCK,
  ALL_SECTIONS,
  SHORT_LABELS,
  recordDockUsage,
  pickSmartDock,
  type DockNavItem,
} from "./navigation";

interface DockBarProps {
  open: boolean;
  onToggle: () => void;
  custom?: string[] | null;
  randomMode?: boolean;
}

export default function DockBar({
  open,
  onToggle,
  custom,
  randomMode = false,
}: DockBarProps) {
  const { t, language } = useI18n();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const { preview, handlers } = useDockSlide();
  const [dockPaths, setDockPaths] = useState<string[]>(DEFAULT_DOCK);

  // Vypocet max 1x denne (cache + pouze pri mountu / zmene dne / randomMode).
  useEffect(() => {
    try {
      setDockPaths(pickSmartDock(randomMode));
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [randomMode]);

  // Uci se z pouzivani: zapis last-used pri kazde navigaci (mimo otvirace).
  useEffect(() => {
    recordDockUsage(pathname);
  }, [pathname]);

  const items = useMemo(
    () =>
      (custom ?? dockPaths)
        .map((p) => ALL_SECTIONS.find((s) => s.to === p)!)
        .filter(Boolean),
    [custom, dockPaths],
  );
  const left = items.slice(0, 2);
  const right = items.slice(2, 4);

  const renderItem = ({ to, label, icon: Icon }: DockNavItem) => (
    <NavLink
      data-dock-to={to}
      data-preview={preview === to || undefined}
      key={to}
      to={to}
      end={to !== "/studio"}
      title={t(label)}
    >
      {({ isActive }) => (
        <>
          {(preview ? preview === to : isActive) && (
            <motion.i
              aria-hidden="true"
              className="dock-lens"
              layoutId={reduced ? undefined : "dock-lens"}
              transition={{ duration: 0.26, ease: [0.2, 0.72, 0.25, 1] }}
            />
          )}
          <Icon size={23} aria-hidden="true" />
          <span>{SHORT_LABELS[to]?.[language] ?? t(label)}</span>
        </>
      )}
    </NavLink>
  );

  return (
    <nav
      aria-label={t("Mobilní navigace")}
      data-testid="dock-bar"
      className="atlas-dock"
      {...handlers}
      onClickCapture={(e) => {
        if (
          !navigator.vibrate ||
          !(e.target as Element).closest("[data-dock-to]")
        )
          return;
        try {
          if (localStorage.getItem("astro-dock-touch") === "on")
            navigator.vibrate(8);
        } catch {
          /* Optional system feedback. */
        }
      }}
      onPointerMove={(e) => {
        handlers.onPointerMove(e);
        if (!reduced)
          e.currentTarget.style.setProperty(
            "--glint",
            e.clientX - e.currentTarget.getBoundingClientRect().left + "px",
          );
      }}
    >
      <DockGlass />
      {left.map(renderItem)}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={open ? t("Zavřít menu") : t("Otevřít menu")}
        id="mobile-menu-opener"
        data-testid="dock-opener"
        data-dock-to="menu"
        data-preview={preview === "menu" || undefined}
        aria-controls={open ? "mobile-menu-sheet" : undefined}
      >
        {open ? <AtlasIcon.close size={23} /> : <AtlasIcon.menu size={23} />}
        <i className="dock-crown" aria-hidden="true">
          <Orb menu />
        </i>
        <span>{t("Menu")}</span>
      </button>
      {right.map(renderItem)}
    </nav>
  );
}
