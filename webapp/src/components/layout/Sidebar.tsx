import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Telescope,
  BarChart2,
  GraduationCap,
  Folder,
  NotebookPen,
  Target,
  BookOpen,
  Orbit,
  Settings,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/cn";

const navItems = [
  { to: "/", label: "Overview", icon: BarChart2 },
  { to: "/studies", label: "Studies", icon: GraduationCap },
  { to: "/projects", label: "Projekty", icon: Folder },
  { to: "/research", label: "Výzkum", icon: NotebookPen },
  { to: "/tasks", label: "Úkoly", icon: Target },
  { to: "/resources", label: "Zdroje", icon: BookOpen },
  { to: "/roadmap", label: "Roadmapa", icon: Orbit },
  { to: "/settings", label: "Nastavení", icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={cn(
        "transition-all flex flex-col border-r border-[rgba(163,177,198,0.25)] min-h-screen",
        collapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div className="flex items-center gap-3 px-4 pt-6">
        <div className="nm-raised-sm rounded-2xl w-11 h-11 flex items-center justify-center shrink-0">
          <Telescope className="w-5 h-5 text-indigo-500" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
            >
              <div className="font-extrabold leading-tight">AstroPhysics</div>
              <div className="text-[10px] uppercase tracking-widest text-[var(--nm-muted)]">
                study lab
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="mt-8 flex-1 space-y-2 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                "rounded-xl px-3 py-2.5 flex items-center gap-3 text-sm text-[var(--nm-text)]",
                collapsed && "w-full justify-center px-0",
                isActive
                  ? "nm-inset text-indigo-600 font-semibold"
                  : "hover:bg-[rgba(163,177,198,0.18)]"
              )
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 flex flex-col gap-2">
        <button
          onClick={onToggleCollapse}
          className="nm-btn p-2 self-center"
          title={collapsed ? "Rozbalit" : "Sbalit"}
        >
          <ChevronLeft
            className={cn(
              "w-5 h-5 transition-transform",
              collapsed && "rotate-180"
            )}
          />
        </button>
        {!collapsed && (
          <div className="text-[10px] text-[var(--nm-muted)] text-center">
            v2.0
          </div>
        )}
      </div>
    </aside>
  );
}
