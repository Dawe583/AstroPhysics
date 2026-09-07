import { motion } from "framer-motion";
import { Download, Settings, Sun, Upload } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface QuickActionsProps {
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function QuickActions({ onToggleTheme, onOpenSettings }: QuickActionsProps) {
  const actions: { label: string; icon: LucideIcon; onClick: () => void }[] = [
    {
      label: "Exportovat",
      icon: Download,
      onClick: () => window.alert("Export dat najdeš v Nastavení"),
    },
    {
      label: "Importovat",
      icon: Upload,
      onClick: () => window.alert("Import dat najdeš v Nastavení"),
    },
    { label: "Motiv", icon: Sun, onClick: onToggleTheme },
    { label: "Nástroje", icon: Settings, onClick: onOpenSettings },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((action) => (
        <motion.button
          key={action.label}
          className="nm-btn flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold"
          onClick={action.onClick}
          whileHover={{ scale: 1.02 }}
        >
          <action.icon size={18} />
          {action.label}
        </motion.button>
      ))}
    </div>
  );
}
