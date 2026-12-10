import { GearIcon } from "@/lib/icons";
import { SectionHeader } from "@/components/ui";
import { SettingsBody } from "@/components/SettingsModal";
import { useI18n } from "@/lib/i18n/store";

function SettingsPage() {
  const { t } = useI18n();
  return (
    <div className="settings-page mx-auto w-full min-w-0 max-w-3xl space-y-8">
      <SectionHeader level={1} eyebrow="KONFIGURACE" title={t("Nastavení")} icon={GearIcon} />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
