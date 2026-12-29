import {AtlasIcon} from "./AtlasIcon";
import {findDestinations,fold,searchGroups} from "./destinations";
import {memo, useEffect, useMemo, useRef, useState} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "@/store";
import { cn } from "@/lib/cn";
import type { IconType } from "@/lib/icons";
import {
  ArrowSquareOut,
  ArrowClockwise,
  BookIcon,
  CrosshairIcon,
  ChartScatter,
  DownloadSimple,
  Flask,
  FolderIcon,
  Gauge,
  GearIcon,
  GraduationCapIcon,
  ListChecks,
  MagnifyingGlass,
  Timer,
  NotePencilIcon,
  Spiral,
  Sun,
  UploadSimple,
} from "@/lib/icons";
import { itemVariants, transitionOpen, useStagger } from "@/lib/motion";
import { isTopOverlay, lockBodyScroll, popOverlay, pushOverlay } from "@/lib/overlayStack";
import { useI18n } from "@/lib/i18n";

type PaletteAction = () => void;

interface PaletteItem {
  label: string;
  group: string;
  icon: IconType;
  action: PaletteAction;
  external?: boolean;
  image?: string;
}

const GROUP_ORDER = ["Stránky", "Akce", "Zdroje", ...searchGroups];
const PALETTE_OVERLAY = Symbol("command-palette");

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getAttribute("aria-hidden") !== "true" && !el.hasAttribute("hidden") && (el.offsetParent !== null || getComputedStyle(el).position === "fixed"),
  );
}

function CommandPalette() {
  const { t, language } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const stagger = useStagger();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();
  const toggleTheme = useDashboard((s) => s.toggleTheme);

  const items = useMemo<PaletteItem[]>(
    () => [
      { label: "Pozorování", group: "Stránky", icon: CrosshairIcon, action: () => navigate("/") },
      { label: "Archiv souborů", group: "Stránky", icon: BookIcon, action: () => navigate("/archive") },
      { label: "Studio", group: "Stránky", icon: Spiral, action: () => navigate("/studio") },
      { label: "Vesmír ve 3D", group: "Stránky", icon: Spiral, action: () => navigate("/gallery") },
      { label: "Měsíční observatoř", group: "Stránky", icon: AtlasIcon.lunar, action: () => navigate("/moon") },
      { label: "Keplerovy dráhy", group: "Stránky", icon: Gauge, action: () => navigate("/kepler") },
      { label: "Atlas experimentů", group: "Stránky", icon: ChartScatter, action: () => navigate("/experiments") },
      { label: "Hvězdná mapa", group: "Stránky", icon: CrosshairIcon, action: () => navigate("/sky") },
      { label: "Materiály", group: "Stránky", icon: ChartScatter, action: () => navigate("/materials") },
      { label: "Přehled", group: "Stránky", icon: ChartScatter, action: () => navigate("/prehled") },
      { label: "Systémy", group: "Stránky", icon: Gauge, action: () => navigate("/systems") },
      { label: "Gravitační vlny", group: "Stránky", icon: Spiral, action: () => navigate("/gw") },
      { label: "Laboratoř", group: "Stránky", icon: Flask, action: () => navigate("/lab") },
      { label: "Vizualizace", group: "Stránky", icon: ChartScatter, action: () => navigate("/viz") },
      { label: "Temná hmota", group: "Stránky", icon: Gauge, action: () => navigate("/dark-matter") },
      { label: "Kompaktní objekty", group: "Stránky", icon: Spiral, action: () => navigate("/compact-objects") },
      { label: "Výzkum", group: "Stránky", icon: NotePencilIcon, action: () => navigate("/research") },
      { label: "Úkoly", group: "Stránky", icon: CrosshairIcon, action: () => navigate("/tasks") },
      { label: "Zdroje", group: "Stránky", icon: Gauge, action: () => navigate("/resources") },
      { label: "Roadmapa", group: "Stránky", icon: Spiral, action: () => navigate("/roadmap") },
      { label: "Žebříček", group: "Stránky", icon: ListChecks, action: () => navigate("/ladder") },
      { label: "Učení", group: "Stránky", icon: GraduationCapIcon, action: () => navigate("/learn") },
      { label: "Studium", group: "Stránky", icon: BookIcon, action: () => navigate("/studies") },
      { label: "Projekty", group: "Stránky", icon: FolderIcon, action: () => navigate("/projects") },
      { label: "Nastavení", group: "Stránky", icon: GearIcon, action: () => navigate("/settings") },
      { label: "Instalace", group: "Stránky", icon: DownloadSimple, action: () => navigate("/install") },
      { label: "Přepnout motiv", group: "Akce", icon: Sun, action: toggleTheme },
      {
        label: "Začít fokus (25\u00A0min)",
        group: "Akce",
        icon: Timer,
        action: () => window.dispatchEvent(new Event("planner-focus-start")),
      },
      {
        label: "Exportovat data",
        group: "Akce",
        icon: DownloadSimple,
        action: () => navigate("/settings"),
      },
      {
        label: "Importovat data",
        group: "Akce",
        icon: UploadSimple,
        action: () => navigate("/settings"),
      },
      {
        label: "Resetovat pokrok",
        group: "Akce",
        icon: ArrowClockwise,
        action: () => navigate("/settings"),
      },
      {
        label: "Kepler dataset",
        group: "Zdroje",
        icon: ArrowSquareOut,
        external: true,
        action: () => window.open("https://archive.stsci.edu/kepler/", "_blank"),
      },
      {
        label: "NASA Exoplanet Archive",
        group: "Zdroje",
        icon: ArrowSquareOut,
        external: true,
        action: () => window.open("https://exoplanetarchive.ipac.caltech.edu/", "_blank"),
      },
      {
        label: "arXiv gr-qc",
        group: "Zdroje",
        icon: ArrowSquareOut,
        external: true,
        action: () => window.open("https://arxiv.org/list/gr-qc/recent", "_blank"),
      },
      {
        label: "Notion akademie",
        group: "Zdroje",
        icon: ArrowSquareOut,
        external: true,
        action: () => window.open("https://app.notion.com/p/3d3320c79bf4813d8e2ff065a0185d2c", "_blank"),
      },
    ],
    [navigate, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return items;
    const matching = items.filter((i) => fold(i.label).includes(q) || fold(t(i.label)).includes(q));
    const links = findDestinations(q).map(hit => ({
      label: hit[language], group: hit.group, icon: Spiral, image: hit.image,
      action: () => navigate(hit.to),
    }));
    return matching.concat(links);
  }, [items, query, t, language, navigate]);

  const groups = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: filtered.filter((i) => i.group === group),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  useEffect(() => {
    const onOpen = () => {
      if (!isTopOverlay(PALETTE_OVERLAY)) return;
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== inputRef.current) {
        restoreRef.current = active;
      }
      setOpen(true);
      setQuery("");
      setActiveIndex(0);
    };
    const onToggle = () => {
      if (!isTopOverlay(PALETTE_OVERLAY)) return;
      if (open) {
        setOpen(false);
        return;
      }
      onOpen();
    };
    window.addEventListener("open-command-palette", onOpen);
    window.addEventListener("toggle-command-palette", onToggle);
    return () => {
      window.removeEventListener("open-command-palette", onOpen);
      window.removeEventListener("toggle-command-palette", onToggle);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const option = panelRef.current?.querySelector<HTMLElement>(`#cmdk-opt-${activeIndex}`);
    option?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    pushOverlay(PALETTE_OVERLAY);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!isTopOverlay(PALETTE_OVERLAY)) return;
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        return;
      }
      const panel = panelRef.current;
      if (e.key !== "Tab" || !panel) return;
      const focusables = getFocusable(panel).filter((el) => el.tabIndex >= 0);
      if (focusables.length === 0) { e.preventDefault(); panel.focus(); return; }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      const inList = active instanceof HTMLElement && focusables.includes(active);
      if (e.shiftKey && (active === first || active === panel || !inList)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || active === panel || !inList)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
      popOverlay(PALETTE_OVERLAY);
      if (restoreRef.current?.isConnected) restoreRef.current.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  const run = (item: PaletteItem) => {
    close();
    item.action();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(Math.max(filtered.length - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[activeIndex];
      if (item) run(item);
    }
  };

  const groupOffsets = useMemo(() => {
    let offset = 0;
    const offsets: number[] = [];
    for (const { items: groupItems } of groups) {
      offsets.push(offset);
      offset += groupItems.length;
    }
    return offsets;
  }, [groups]);

  const activeId = filtered[activeIndex] ? `cmdk-opt-${activeIndex}` : undefined;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transitionOpen}
          onClick={close}
          data-depth="scrim" className="fixed inset-0 z-[var(--z-palette)] backdrop-blur-md flex items-start justify-center pt-[14vh]"
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={t("Hledat")}
            data-command-palette=""
            initial={{ y: -18, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -14, opacity: 0, scale: 0.98 }}
            transition={transitionOpen}
            onClick={(e) => e.stopPropagation()}
            data-depth={4} className="nm-raised-lg flex max-h-[calc(100dvh-14vh-var(--sab)-var(--sp-2))] w-[calc(92vw-var(--sal)-var(--sar))] max-w-xl flex-col p-2"
          >
            <div className="nm-inset rounded-2xl flex shrink-0 items-center gap-3 px-4 py-3.5">
              <MagnifyingGlass size={17} className="text-[var(--nm-muted)] shrink-0" />
              <input
                ref={inputRef}
                role="combobox"
                aria-label={t("Hledat akce, stránky a zdroje")}
                aria-expanded={filtered.length > 0}
                aria-controls="cmdk-listbox"
                aria-activedescendant={activeId}
                aria-autocomplete="list"
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onKeyDown}
                placeholder={t("Hledat akce, stránky, zdroje…")}
                className="min-w-0 flex-1 bg-transparent text-[15px]"
              />
              <kbd className="nm-inset-sm rounded-lg px-2 py-0.5 text-[10px] mono text-[var(--nm-muted)]">
                ESC
              </kbd>
            </div>
            <motion.div
              role="listbox"
              id="cmdk-listbox"
              tabIndex={-1}
              aria-label={t("Výsledky hledání")}
              initial="hidden"
              animate="show"
              variants={stagger}
              className="mt-2 max-h-72 min-h-0 overflow-y-auto p-1"
            >
              {groups.map(({ group, items: groupItems }, groupIdx) => {
                const baseIdx = groupOffsets[groupIdx] ?? 0;
                return (
                <div key={group} role="group" aria-label={t(group)} className="mb-2 last:mb-0">
                  <div className="px-3 py-1.5 mono text-[10px] uppercase tracking-[0.18em] text-[var(--nm-muted)]">
                    {t(group)}
                  </div>
                  {groupItems.map((item, itemIdx) => {
                    const idx = baseIdx + itemIdx;
                    const Icon = item.icon;
                    const active = idx === activeIndex;
                    return (
                      <motion.button
                        key={`${item.group}-${item.label}-${idx}`}
                        id={`cmdk-opt-${idx}`}
                        role="option"
                        aria-selected={active}
                        tabIndex={-1}
                        variants={itemVariants}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => run(item)}
                        className={cn(
                          "w-full rounded-xl px-3 py-2.5 flex items-center gap-3 text-sm text-left",
                          active ? "nm-inset" : ""
                        )}
                      >
                        {item.image ? <img alt="" width="32" height="32" loading="lazy" className="size-8 object-contain" src={item.image} /> : <Icon
                          size={17}
                          className={cn(
                            "shrink-0",
                            active ? "text-[var(--nm-accent)]" : "text-[var(--nm-muted)]"
                          )}
                        />}
                        <span className="flex-1 wrap-anywhere">{searchGroups.includes(item.group) ? item.label : t(item.label)}</span>
                        {item.external && (
                          <ArrowSquareOut size={13} className="text-[var(--nm-muted)]" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="px-3 py-6 text-center text-sm text-[var(--nm-muted)]">
                  {t("Nic nenalezeno")}
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default memo(CommandPalette);
