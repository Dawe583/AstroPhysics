import { memo } from "react";
import { motion } from "framer-motion";
import { springTap } from "@/lib/motion";
import { DownloadSimple, UploadSimple, Sun, GearIcon } from "@/lib/icons";
import type { IconType } from "@/lib/icons";

interface QuickActionsProps {
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

function QuickActionsInner({ onToggleTheme, onOpenSettings }: QuickActionsProps) {
  const actions: { label: string; icon: IconType; onClick: () => void }[] = [
    {
      label: "Exportovat",
      icon: DownloadSimple,
      onClick: () => window.alert("Export dat najdeš v Nastavení"),
    },
    {
      label: "Importovat",
      icon: UploadSimple,
      onClick: () => window.alert("Import dat najdeš v Nastavení"),
    },
    { label: "Motiv", icon: Sun, onClick: onToggleTheme },
    { label: "Nástroje", icon: GearIcon, onClick: onOpenSettings },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((action) => (
        <motion.button
          key={action.label}
          type="button"
          className="nm-btn flex flex-col items-center gap-2 rounded-2xl p-4 text-xs font-semibold"
          onClick={action.onClick}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={springTap}
        >
          <action.icon size={20} weight="light" color="var(--nm-accent)" />
          {action.label}
        </motion.button>
      ))}
    </div>
  );

}

export const QuickActions = memo(QuickActionsInner);
