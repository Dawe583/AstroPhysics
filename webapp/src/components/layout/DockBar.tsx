import { useEffect, useId, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import type { IconType } from "@/lib/icons";
import {
  BookIcon, FolderIcon, NotePencilIcon,
  CrosshairIcon, Gauge, Spiral, GearIcon,
  Flask, ChartScatter, ListChecks, GraduationCapIcon, DownloadSimple, SquaresFour, X,
} from "@/lib/icons";
import { dockMorph, dockMorphClosed, dockMorphOpen, springPill } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n";

export interface DockNavItem { to: string; label: string; icon: IconType; }

/** Vsech 13 sekci — jeden zdroj pravdy pro dock i sheet. */
export const ALL_SECTIONS: DockNavItem[] = [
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
  { to: "/roadmap", label: "Roadmapa", icon: Spiral },
  { to: "/settings", label: "Nastavení", icon: GearIcon },
  { to: "/install", label: "Instalace", icon: DownloadSimple },
];

const DEFAULT_DOCK = ["/", "/studies", "/tasks", "/lab"];
const USAGE_KEY = "astrophysics-dock-usage";
const PICKS_KEY = "astrophysics-dock-picks";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function readUsage(): Record<string, number> {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch { return {}; }
}

function readCachedPicks(): { date: string; picks: string[] } | null {
  try {
    const raw = localStorage.getItem(PICKS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && typeof p.date === "string" && Array.isArray(p.picks)) return p;
    return null;
  } catch { return null; }
}

/** Chytry vyber 4: default, pak top-3 + 4. slot. Nastaveni nikdy v docku. */
function pickSmartDock(randomMode: boolean): string[] {
  const cached = readCachedPicks();
  if (cached && cached.date === todayKey() && cached.picks.length === 4) {
    // I pri randomMode drzime denni stabilitu (svalova pamet + testy).
    return cached.picks;
  }
  const usage = readUsage();
  const candidates = ALL_SECTIONS.map((s) => s.to).filter((p) => p !== "/settings");
  let picks: string[];
  if (Object.keys(usage).length === 0) {
    picks = [...DEFAULT_DOCK];
  } else {
    const ranked = candidates
      .map((p) => ({ p, t: usage[p] ?? 0 }))
      .sort((a, b) => b.t - a.t || DEFAULT_DOCK.indexOf(a.p) - DEFAULT_DOCK.indexOf(b.p));
    // Top-3 nejpouzivanejsi + 4. slot:
    const top3 = ranked.slice(0, 3).map((r) => r.p);
    let fourth: string;
    if (randomMode) {
      const rest = candidates.filter((p) => !top3.includes(p));
      fourth = rest[Math.floor(Math.random() * rest.length)] ?? DEFAULT_DOCK[3];
    } else {
      fourth = ranked.find((r) => !top3.includes(r.p))?.p ?? DEFAULT_DOCK[3];
    }
    picks = [...top3, fourth];
    // Fallback: kdyby top3 neobsahoval zaklad, drz alespon platne cesty
    picks = picks.filter((p) => candidates.includes(p));
    while (picks.length < 4) {
      const fill = DEFAULT_DOCK.find((d) => !picks.includes(d));
      if (!fill) break;
      picks.push(fill);
    }
  }
  if (randomMode && picks.length === 4) {
    // Rotace 4. slotu: nahodne, ale stabilne na 1 den.
    const rest = candidates.filter((p) => !picks.slice(0, 3).includes(p) && p !== "/settings");
    picks[3] = rest[Math.floor(Math.random() * rest.length)] ?? picks[3];
  }
  picks = picks.filter((p) => p !== "/settings").slice(0, 4);
  try { localStorage.setItem(PICKS_KEY, JSON.stringify({ date: todayKey(), picks })); } catch { /* ignore */ }
  return picks;
}

export function recordDockUsage(path: string) {
  try {
    const usage = readUsage();
    usage[path] = Date.now();
    // Udrz max ~30 zaznamu
    const entries = Object.entries(usage).sort((a, b) => b[1] - a[1]).slice(0, 30);
    localStorage.setItem(USAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch { /* ignore */ }
}

interface DockBarProps {
  open: boolean;
  onToggle: () => void;
  randomMode?: boolean;
}

export default function DockBar({ open, onToggle, randomMode = false }: DockBarProps) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const pillId = useId();
  const reduceMotion = useReducedMotion();
  const pillTransition = reduceMotion ? { duration: 0 } : springPill;
  const [dockPaths, setDockPaths] = useState<string[]>(DEFAULT_DOCK);

  // Vypocet max 1x denne (cache + pouze pri mountu / zmene dne / randomMode).
  useEffect(() => {
    try { setDockPaths(pickSmartDock(randomMode)); } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [randomMode]);

  // Uci se z pouzivani: zapis last-used pri kazde navigaci (mimo otvirace).
  useEffect(() => {
    recordDockUsage(pathname);
  }, [pathname]);

  const items = useMemo(
    () => dockPaths.map((p) => ALL_SECTIONS.find((s) => s.to === p)!).filter(Boolean),
    [dockPaths]
  );
  const left = items.slice(0, 2);
  const right = items.slice(2, 4);

  const renderItem = (item: DockNavItem) => {
    const active = pathname === item.to;
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        aria-label={t(item.label)}
        aria-current={active ? "page" : undefined}
        title={t(item.label)}
        className={cn(
          "relative flex h-12 w-12 min-h-[44px] min-w-[44px] flex-col items-center justify-center rounded-full transition-colors duration-150",
          active ? "text-[var(--nm-accent)]" : "text-[var(--nm-muted)]"
        )}
      >
        {active && (
          <motion.span
            layoutId={`dock-active-pill-${pillId}`}
            aria-hidden="true"
            className="nm-inset absolute inset-0 rounded-full ring-1 ring-[color-mix(in_srgb,var(--nm-accent)_24%,transparent)]"
            transition={pillTransition}
          />
        )}
        <span className="relative flex flex-col items-center">
          <Icon size={22} weight={active ? "bold" : "regular"} aria-hidden="true" />
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 h-1 w-1 rounded-full transition-opacity duration-150 motion-reduce:transition-none",
              active ? "bg-[var(--nm-accent)] opacity-100" : "opacity-0"
            )}
          />
        </span>
      </NavLink>
    );
  };

  return (
    <nav
      aria-label={t("Mobilní navigace")}
      data-testid="dock-bar"
      className="nm-glass nm-liquid-nav fixed bottom-[calc(var(--sp-3)+var(--sab))] left-1/2 flex w-[max-content] max-w-[calc(100vw-var(--sp-4)-var(--sal)-var(--sar))] -translate-x-1/2 items-center justify-center gap-1 rounded-full px-2.5 py-2 lg:hidden"
      style={{ zIndex: "var(--z-dock)", boxShadow: "var(--shadow-l3), var(--nm-glow-soft)" }}
    >
      {left.map(renderItem)}
      {/* Středový otvírač — dominantní dostupný FAB. */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? t("Zavřít menu") : t("Otevřít menu")}
        aria-controls="mobile-menu-sheet"
        data-testid="dock-opener"
        className="nm-btn nm-btn-primary relative -top-2 mx-1 flex h-[60px] w-[60px] items-center justify-center rounded-full"
      >
        <motion.span
          aria-hidden="true"
          className="flex items-center justify-center"
          initial={false}
          animate={open ? dockMorphOpen : dockMorphClosed}
          transition={dockMorph}
        >
          {open ? <X size={24} weight="bold" /> : <SquaresFour size={24} weight="fill" />}
        </motion.span>
      </button>
      {right.map(renderItem)}
    </nav>
  );
}
