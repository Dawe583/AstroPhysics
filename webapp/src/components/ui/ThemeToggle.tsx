import { memo } from "react";
import { motion } from "framer-motion";
import { MoonStars, Sun } from "@/lib/icons";
import { useDashboard } from "@/store";
import { easeOutExpo } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";
import { NeuTooltip } from "./NeuTooltip";

function ThemeToggleInner() {
  const dark = useDashboard((s) => s.dark);
  const toggleTheme = useDashboard((s) => s.toggleTheme);
  const { t } = useI18n();
  const modeLabel = dark ? t("Přepnout na světlý režim") : t("Přepnout na tmavý režim");
  return (
    <NeuTooltip content={modeLabel}>
      <motion.button
        type="button"
        onClick={toggleTheme}
        title={t("Přepnout motiv")}
        aria-label={modeLabel}
        aria-pressed={dark}
        whileTap={{ scale: 0.9, rotate: 12 }}
        transition={{ duration: 0.15, ease: easeOutExpo }}
        className="nm-btn p-2.5 text-[var(--nm-text)]"
      >
        <motion.span key={dark ? "moon" : "sun"} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.2, ease: easeOutExpo }} className="block">
          {dark ? <MoonStars size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
        </motion.span>
      </motion.button>
    </NeuTooltip>
  );

}

export const ThemeToggle = memo(ThemeToggleInner);
