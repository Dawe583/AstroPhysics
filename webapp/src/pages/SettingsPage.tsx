import { SectionHeader } from "@/components/ui";
import { SettingsBody } from "@/components/SettingsModal";
import { useI18n } from "@/lib/i18n/store";

function SettingsPage() {
  const { t, language } = useI18n();
  return (
    <div className="settings-page mx-auto w-full min-w-0 max-w-3xl space-y-8">
      <SectionHeader level={1} eyebrow={language === "en" ? "Preferences" : "Předvolby"} title={t("Nastavení")} />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
