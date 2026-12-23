import { useSearchParams } from "react-router-dom";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { InstrumentTabs } from "@/components/ui/InstrumentTabs";
import { RotationCurveLab } from "@/components/science/RotationCurveLab";
import { LensingLab } from "@/components/science/LensingLab";
import { DetectionLab } from "@/components/science/DetectionLab";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/science-labs.css";
import type { KeyboardEvent } from "react";

type Tab = "curve" | "lens" | "detect";
const TABS: { id: Tab; label: string }[] = [
  { id: "curve", label: "Rotační křivka" },
  { id: "lens", label: "Čočkování" },
  { id: "detect", label: "Přímá detekce" },
];

export default function DarkMatterPage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((item) => item.id === params.get("tab"))?.id ?? "curve";
  const setTab = (next: Tab) => {
    const updated = new URLSearchParams(params);
    if (next === "curve") updated.delete("tab");
    else updated.set("tab", next);
    setParams(updated, { replace: true, preventScrollReset: true });
  };
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next === null) return;
    event.preventDefault();
    setTab(TABS[next].id);
    document.getElementById(`dm-tab-${TABS[next].id}`)?.focus();
  };

  return (
    <div className="instrument-page science-lab">
      <SectionHeader
        level={1}
        title={t("Laboratoř temné hmoty")}
        sub={t("Rotační křivky, Einsteinovy prstence a publikované limity přímé detekce. Modely jsou ilustrační, nikoli fity konkrétní galaxie.")}
        icon={AtlasIcon.halo}
      />
      <InstrumentTabs label={t("Sekce laboratoře temné hmoty")} active={tab}>
        {TABS.map((item, index) => (
          <button
            key={item.id}
            id={`dm-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`dm-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => onTabKey(event, index)}
          >
            {t(item.label)}
          </button>
        ))}
      </InstrumentTabs>
      <div role="tabpanel" id="dm-panel-curve" hidden={tab !== "curve"}>{tab === "curve" && <RotationCurveLab />}</div>
      <div role="tabpanel" id="dm-panel-lens" hidden={tab !== "lens"}>{tab === "lens" && <LensingLab />}</div>
      <div role="tabpanel" id="dm-panel-detect" hidden={tab !== "detect"}>{tab === "detect" && <DetectionLab />}</div>
    </div>
  );
}
