import { GearIcon } from "@/lib/icons";
import { SectionHeader } from "@/components/ui";
import { SettingsBody } from "@/components/SettingsModal";

function SettingsPage() {
  return (
    <div className="settings-page mx-auto w-full min-w-0 max-w-3xl space-y-8">
      <SectionHeader level={1} eyebrow="KONFIGURACE" title="Nastavení" icon={GearIcon} />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
