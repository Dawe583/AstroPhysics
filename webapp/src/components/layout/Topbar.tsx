import { Search, Bell, Sun } from "lucide-react";
import { useDashboard } from "@/store";

interface TopbarProps {
  title: string;
}

export default function Topbar({ title }: TopbarProps) {
  const toggleTheme = useDashboard((s) => s.toggleTheme);

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-[rgba(232,235,242,0.85)] border-b border-[rgba(163,177,198,0.25)] flex items-center justify-between px-6 py-4">
      <h1 className="text-xl font-bold">{title}</h1>
      <div className="flex items-center gap-3">
        <button
          onClick={() =>
            window.dispatchEvent(new CustomEvent("open-command-palette"))
          }
          className="nm-btn px-4 py-2 flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          <span className="text-sm hidden sm:block">Hledat</span>
          <kbd className="nm-inset-sm px-2 py-0.5 text-[10px]">⌘K</kbd>
        </button>
        <button className="nm-btn p-2.5 relative" title="Notifikace">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-orange-400" />
        </button>
        <button
          onClick={toggleTheme}
          className="nm-btn p-2.5"
          title="Přepnout motiv"
        >
          <Sun className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <div className="nm-raised-sm rounded-full w-9 h-9 flex items-center justify-center text-xs font-bold">
            DW
          </div>
          <span className="text-sm font-semibold hidden sm:block">Dawe</span>
        </div>
      </div>
    </header>
  );
}
