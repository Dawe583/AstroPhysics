import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Sun,
  Download,
  Upload,
  RefreshCw,
  ExternalLink,
  BarChart2,
  GraduationCap,
  Folder,
  NotebookPen,
  Target,
  BookOpen,
  Orbit,
  Settings,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "@/store";
import { cn } from "@/lib/cn";

type Item = {
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const toggleTheme = useDashboard((s) => s.toggleTheme);

  const items = useMemo<Item[]>(
    () => [
      { label: "Overview", group: "Stránky", icon: BarChart2, action: () => navigate("/") },
      { label: "Studies", group: "Stránky", icon: GraduationCap, action: () => navigate("/studies") },
      { label: "Projekty", group: "Stránky", icon: Folder, action: () => navigate("/projects") },
      { label: "Výzkum", group: "Stránky", icon: NotebookPen, action: () => navigate("/research") },
      { label: "Úkoly", group: "Stránky", icon: Target, action: () => navigate("/tasks") },
      { label: "Zdroje", group: "Stránky", icon: BookOpen, action: () => navigate("/resources") },
      { label: "Roadmapa", group: "Stránky", icon: Orbit, action: () => navigate("/roadmap") },
      { label: "Nastavení", group: "Stránky", icon: Settings, action: () => navigate("/settings") },
      { label: "Přepnout motiv", group: "Akce", icon: Sun, action: toggleTheme },
      {
        label: "Exportovat data",
        group: "Akce",
        icon: Download,
        action: () => window.alert("Export připraven v Nastavení"),
      },
      {
        label: "Importovat data",
        group: "Akce",
        icon: Upload,
        action: () => window.alert("Import dat najdete v Nastavení"),
      },
      {
        label: "Resetovat pokrok",
        group: "Akce",
        icon: RefreshCw,
        action: () => window.alert("Reset pokroky byl zrušen"),
      },
      {
        label: "Kepler dataset",
        group: "Zdroje",
        icon: ExternalLink,
        action: () => window.open("https://exoplanetarchive.ipac.caltech.edu", "_blank"),
      },
      {
        label: "NASA Exoplanet Archive",
        group: "Zdroje",
        icon: ExternalLink,
        action: () => window.open("https://exoplanetarchive.ipac.caltech.edu", "_blank"),
      },
      {
        label: "arXiv gr-qc",
        group: "Zdroje",
        icon: ExternalLink,
        action: () => window.open("https://arxiv.org/list/gr-qc/recent", "_blank"),
      },
      {
        label: "Notion akademie",
        group: "Zdroje",
        icon: ExternalLink,
        action: () => window.open("https://app.notion.com/p/3d3320c79bf4813d8e2ff065a0185d2c", "_blank"),
      },
    ],
    [navigate, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.label.toLowerCase().includes(q));
  }, [items, query]);

  const groups = useMemo(() => {
    const order = ["Stránky", "Akce", "Zdroje"];
    return order
      .map((g) => ({ group: g, items: filtered.filter((i) => i.group === g) }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      setQuery("");
      setActiveIndex(0);
    };
    window.addEventListener("open-command-palette", onOpen);
    return () => window.removeEventListener("open-command-palette", onOpen);
  }, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const close = () => setOpen(false);

  const run = (item: Item) => {
    close();
    item.action();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[activeIndex];
      if (item) run(item);
    }
  };

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 bg-[rgba(44,48,64,0.3)] backdrop-blur-sm flex items-start justify-center pt-[15vh]"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18 }}
            className="nm-raised-lg w-[92vw] max-w-lg p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="nm-inset rounded-xl flex items-center gap-2 px-4 py-3">
              <Search className="w-4 h-4 text-[var(--nm-muted)] shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Hledat akce, stránky, zdroje..."
                className="bg-transparent outline-none flex-1 text-sm"
              />
            </div>
            <div className="mt-3 max-h-72 overflow-y-auto">
              {groups.map(({ group, items: groupItems }) => (
                <div key={group} className="mb-2">
                  <div className="px-2 py-1 text-[10px] uppercase tracking-widest text-[var(--nm-muted)]">
                    {group}
                  </div>
                  {groupItems.map((item) => {
                    flatIndex += 1;
                    const idx = flatIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={`${item.group}-${item.label}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => run(item)}
                        className={cn(
                          "w-full rounded-lg px-3 py-2.5 flex items-center gap-3 text-sm text-left",
                          idx === activeIndex && "nm-inset"
                        )}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1">{item.label}</span>
                        {item.group === "Zdroje" && (
                          <ExternalLink className="w-3 h-3 text-[var(--nm-muted)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="px-3 py-6 text-center text-sm text-[var(--nm-muted)]">
                  Nic nenalezeno
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
