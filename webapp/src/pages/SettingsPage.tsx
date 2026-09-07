import { GearIcon } from "@/lib/icons";
import { SectionHeader } from "@/components/ui";
import { SettingsBody } from "@/components/SettingsModal";

function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <SectionHeader eyebrow="KONFIGURACE" title="Nastavení" icon={GearIcon} />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
