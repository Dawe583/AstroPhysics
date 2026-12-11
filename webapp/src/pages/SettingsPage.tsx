import { motion, useReducedMotion } from "framer-motion";
import { GearIcon, Planet } from "@/lib/icons";
import { easeOutExpo } from "@/lib/motion";
import { SectionHeader } from "@/components/ui";
import { SettingsBody } from "@/components/SettingsModal";
import { useI18n } from "@/lib/i18n/store";

function SettingsMark() {
  const reduceMotion = useReducedMotion();
  return (
    <div style={{ perspective: 600 }}>
      <motion.span
        aria-hidden="true"
        className="nm-glow-card flex h-11 w-11 items-center justify-center rounded-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={{ rotateY: 0 }}
        animate={{ rotateY: reduceMotion ? 0 : 360 }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
      >
        <Planet size={22} weight="bold" className="text-[var(--nm-accent)]" />
      </motion.span>
    </div>
  );
}

function SettingsPage() {
  const { t } = useI18n();
  return (
    <div className="settings-page mx-auto w-full min-w-0 max-w-3xl space-y-8">
      <SectionHeader level={1} eyebrow="KONFIGURACE" title={t("Nastavení")} icon={GearIcon} right={<SettingsMark />} />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
