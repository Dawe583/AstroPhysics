import { Settings } from "lucide-react";
import { SectionHeader } from "@/components/ui";
import { SettingsBody } from "@/components/SettingsModal";

function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <SectionHeader eyebrow="KONFIGURACE" title="Nastavení" icon={Settings} />
      <SettingsBody />
    </div>
  );
}

export default SettingsPage;
