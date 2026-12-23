import { useSearchParams } from "react-router-dom";
import type { KeyboardEvent } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { InstrumentTabs } from "@/components/ui/InstrumentTabs";
import { GeometryLab } from "@/components/science/GeometryLab";
import { BounceLab } from "@/components/science/BounceLab";
import { EvaporationLab } from "@/components/science/EvaporationLab";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/science-labs.css";

type Tab = "geometry" | "bounce" | "evap";
const TABS: { id: Tab; label: string }[] = [
  { id: "geometry", label: "Geometrie prostoročasu" },
  { id: "bounce", label: "Odraz bílé díry" },
  { id: "evap", label: "Vypařování a odraz" },
];

export default function CompactObjectsPage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((item) => item.id === params.get("tab"))?.id ?? "geometry";
  const setTab = (next: Tab) => {
    const updated = new URLSearchParams(params);
    if (next === "geometry") updated.delete("tab");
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
    document.getElementById(`co-tab-${TABS[next].id}`)?.focus();
  };

  return (
    <div className="instrument-page science-lab">
      <SectionHeader
        level={1}
        title={t("Kompaktní objekty")}
        sub={t("Schwarzschildova a Kerrova geometrie, srovnání stínu EHT a teoretický odraz. Bílá díra není pozorovaný objekt.")}
        icon={AtlasIcon.accretion}
      />
      <InstrumentTabs label={t("Sekce kompaktních objektů")} active={tab}>
        {TABS.map((item, index) => (
          <button
            key={item.id}
            id={`co-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`co-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => onTabKey(event, index)}
          >
            {t(item.label)}
          </button>
        ))}
      </InstrumentTabs>
      <div role="tabpanel" id="co-panel-geometry" hidden={tab !== "geometry"}>{tab === "geometry" && <GeometryLab />}</div>
      <div role="tabpanel" id="co-panel-bounce" hidden={tab !== "bounce"}>{tab === "bounce" && <BounceLab />}</div>
      <div role="tabpanel" id="co-panel-evap" hidden={tab !== "evap"}>{tab === "evap" && <EvaporationLab />}</div>
    </div>
  );
}
