import { useMemo, useState } from "react";
import OrbitSimulator from "@/components/viz/OrbitSimulator";
import HrDiagram from "@/components/viz/HrDiagram";
import LightCurveAnalyzer from "@/components/viz/LightCurveAnalyzer";
import SpectrumExplorer from "@/components/viz/SpectrumExplorer";
import CosmologyGraph from "@/components/viz/CosmologyGraph";
import StudioPanel from "@/components/viz/StudioPanel";
import StudioCharts from "@/components/viz/StudioCharts";
import { getPreset, defaultRaw, mappedParams, type ParamMap } from "@/lib/studio/presets";
import { cn } from "@/lib/cn";

const TABS = [
  { id: "orbits", label: "Dráhy" },
  { id: "hr", label: "HR diagram" },
  { id: "lc", label: "Světelné křivky" },
  { id: "spec", label: "Spektrum" },
  { id: "cosmo", label: "Kosmologie" },
  { id: "studio", label: "Studio" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function VizPage() {
  const [tab, setTab] = useState<TabId>("orbits");
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="display text-2xl font-bold">Vizualizační laboratoř</h1>
        <p className="text-sm text-[var(--nm-muted)]">Interaktivní experimenty: dráhy, HR diagram, tranzity, spektra a expanze vesmíru.</p>
      </div>
      <div className="flex gap-2 flex-wrap" role="tablist" aria-label="Vizualizace">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn("nm-btn px-4 py-2 text-sm", tab === t.id && "nm-inset font-bold")}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "orbits" && <OrbitSimulator />}
      {tab === "hr" && <HrDiagram />}
      {tab === "lc" && <LightCurveAnalyzer />}
      {tab === "spec" && <SpectrumExplorer />}
      {tab === "cosmo" && <CosmologyGraph />}
      {tab === "studio" && <StudioTab />}
    </div>
  );
}

function StudioTab() {
  const first = getPreset("black-hole");
  const [sel, setSel] = useState("black-hole");
  const [mapped, setMapped] = useState<ParamMap>(() => mappedParams(first, defaultRaw(first)));
  const key = useMemo(() => sel, [sel]);
  return (
    <div className="flex flex-col gap-4">
      <StudioPanel onParams={(id, mm) => { setSel(id); setMapped(mm); }} />
      <StudioCharts key={key} id={sel} mapped={mapped} />
    </div>
  );
}
