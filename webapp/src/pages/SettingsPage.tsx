import { SettingsBody } from "@/components/SettingsModal";
import { SupportHeader } from "@/components/SupportDesk";
import { useI18n } from "@/lib/i18n/store";
import { useDashboard } from "@/store";

function SettingsPage() {
  const { t, language } = useI18n();
  const dark = useDashboard((s) => s.dark);
  const en = language === "en";
  const finish = dark ? (en ? "Graphite" : "Grafit") : (en ? "Paper" : "Papír");
  return (
    <div className="settings-page support-desk">
      <SupportHeader
        eyebrow={en ? "Preferences" : "Předvolby"}
        edition={`${finish} · ${language.toUpperCase()}`}
        title={t("Nastavení")}
        detail={en ? "Your work is stored in this browser. Account sync is optional." : "Práce se ukládá v tomto prohlížeči. Synchronizace účtu je volitelná."}
        navLabel={en ? "Settings sections" : "Sekce nastavení"}
        links={[
          { id: "settings-appearance", label: t("Vzhled") },
          { id: "settings-notifications", label: t("Notifikace") },
          { id: "settings-account", label: t("Účet") },
          { id: "settings-data", label: t("Data") },
          { id: "settings-about", label: en ? "About" : t("O aplikaci") },
        ]}
      />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
