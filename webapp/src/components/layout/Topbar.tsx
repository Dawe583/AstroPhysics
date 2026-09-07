import { Bell, MagnifyingGlass, Planet, Sun } from "@/lib/icons";
import { useDashboard } from "@/store";

export function pageTitleFromPath(path: string): string {
  switch (path) {
    case "/":
      return "Přehled";
    case "/studies":
      return "Studium";
    case "/projects":
      return "Projekty";
    case "/research":
      return "Výzkum";
    case "/tasks":
      return "Úkoly";
    case "/resources":
      return "Zdroje";
    case "/roadmap":
      return "Roadmapa";
    case "/settings":
      return "Nastavení";
    default:
      return "AstroPhysics";
  }
}

interface TopbarProps {
  title: string;
}

export default function Topbar({ title }: TopbarProps) {
  const toggleTheme = useDashboard((s) => s.toggleTheme);

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-[rgba(232,235,242,0.75)] border-b border-[rgba(154,166,190,0.25)]">
      <div className="flex items-center justify-between px-6 lg:px-10 py-4">
        <div className="flex items-center gap-2.5">
          <Planet size={24} weight="bold" className="text-[var(--nm-accent)]" />
          <span className="display font-bold text-lg leading-none">AstroPhysics</span>
          <span className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--nm-muted)] hidden sm:block">
            study lab
          </span>
        </div>
        <div className="hidden lg:block display text-sm font-semibold text-[var(--nm-muted)]">
          {title}
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
            title="Hledat"
            aria-label="Hledat"
            className="nm-btn p-2.5"
          >
            <MagnifyingGlass size={17} />
          </button>
          <button
            title="Notifikace"
            aria-label="Notifikace"
            className="nm-btn p-2.5 relative"
          >
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--nm-accent)]" />
          </button>
          <button onClick={toggleTheme} title="Přepnout motiv" aria-label="Přepnout motiv" className="nm-btn p-2.5">
            <Sun size={17} />
          </button>
          <div className="flex items-center gap-2 pl-1">
            <div className="nm-raised-sm rounded-full w-9 h-9 flex items-center justify-center text-xs font-bold">
              DW
            </div>
            <span className="text-sm font-semibold hidden sm:block">Dawe</span>
          </div>
        </div>
      </div>
    </header>
  );
}
