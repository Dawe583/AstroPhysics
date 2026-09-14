import { Bell, MagnifyingGlass, Planet } from "@/lib/icons";
import { NeuAvatar, ThemeToggle, NeuTooltip } from "@/components/ui";

export function pageTitleFromPath(path: string): string {
  switch (path) {
    case "/": return "Přehled";
    case "/studies": return "Studium";
    case "/projects": return "Projekty";
    case "/research": return "Výzkum";
    case "/tasks": return "Úkoly";
    case "/resources": return "Zdroje";
    case "/roadmap": return "Roadmapa";
    case "/settings": return "Nastavení";
    case "/lab": return "Laboratoř";
    case "/viz": return "Viz lab";
    case "/ladder": return "Žebříček vzdáleností";
    case "/learn": return "Učení";
    default: return "AstroPhysics";
  }
}

interface TopbarProps { title: string; }

export default function Topbar({ title }: TopbarProps) {
  return (
    <header className="nm-glass sticky top-0 z-30 border-b border-[rgba(154,166,190,0.25)]">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10 lg:py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="nm-glow-card flex h-9 w-9 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
            <Planet size={20} weight="bold" className="text-[var(--nm-accent)]" />
          </span>
          <span className="display truncate text-lg font-bold leading-none">AstroPhysics</span>
          <span className="mono hidden text-[10px] uppercase tracking-[0.2em] text-[var(--nm-muted)] sm:block">study lab</span>
        </div>
        <div className="display hidden text-sm font-semibold text-[var(--nm-muted)] lg:block" role="status" aria-live="polite">{title}</div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <NeuTooltip content="Hledat (Ctrl+K)">
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))} title="Hledat" aria-label="Hledat" className="nm-btn p-2.5">
              <MagnifyingGlass size={17} aria-hidden="true" />
            </button>
          </NeuTooltip>
          <NeuTooltip content="Notifikace">
            <button type="button" title="Notifikace" aria-label="Notifikace" className="nm-btn relative p-2.5">
              <Bell size={17} aria-hidden="true" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--nm-accent)]" aria-hidden="true" />
            </button>
          </NeuTooltip>
          <ThemeToggle />
          <div className="flex items-center gap-2 pl-1">
            <NeuAvatar name="Dawe Ervine" size="md" online />
            <span className="hidden text-sm font-semibold sm:block">Dawe</span>
          </div>
        </div>
      </div>
    </header>
  );
}
