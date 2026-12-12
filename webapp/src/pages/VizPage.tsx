import { Suspense, lazy, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPreset, defaultRaw, mappedParams, type ParamMap } from "@/lib/studio/presets";
import { InstrumentTabs } from "@/components/ui/InstrumentTabs";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/trace-reader.css";

const OrbitSimulator = lazy(() => import("@/components/viz/OrbitSimulator"));
const OrbitPanel = lazy(() => import("@/components/viz/OrbitPanel"));
const HrDiagram = lazy(() => import("@/components/viz/HrDiagram"));
const LightCurveAnalyzer = lazy(() => import("@/components/viz/LightCurveAnalyzer"));
const SpectrumExplorer = lazy(() => import("@/components/viz/SpectrumExplorer"));
const CosmologyGraph = lazy(() => import("@/components/viz/CosmologyGraph"));
const StudioPanel = lazy(() => import("@/components/viz/StudioPanel"));
const StudioCharts = lazy(() => import("@/components/viz/StudioCharts"));

const TABS = [
  { id: "orbits", label: "Dráhy" },
  { id: "hr", label: "HR diagram" },
  { id: "lc", label: "Světelné křivky" },
  { id: "spec", label: "Spektrum" },
  { id: "cosmo", label: "Kosmologie" },
  { id: "studio", label: "Studio" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function ChartFallback() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-2" role="status" aria-label={t("Načítání grafu")}>
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function VizPage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find(item => item.id === params.get("tab"))?.id ?? "orbits";
  const setTab = (next: TabId) => {
    const updated = new URLSearchParams(params);
    if (next === "orbits") updated.delete("tab");
    else updated.set("tab", next);
    setParams(updated, { replace: true, preventScrollReset: true });
  };
  const onTabKey = (e: ReactKeyboardEvent, idx: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIndex = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    const next = TABS[nextIndex];
    setTab(next.id);
    document.getElementById(`viz-tab-${next.id}`)?.focus();
  };
  return (
    <div className="instrument-page viz-page">
      <SectionHeader level={1} title={t("Vizualizační laboratoř")}
        sub={t("Interaktivní experimenty: dráhy, HR diagram, tranzity, spektra a expanze vesmíru.")} />
      <InstrumentTabs label={t("Vizualizace")} active={tab}>
        {TABS.map((tabDef, i) => (
          <button
            key={tabDef.id}
            id={`viz-tab-${tabDef.id}`}
            role="tab"
            aria-selected={tab === tabDef.id}
            aria-controls={`viz-panel-${tabDef.id}`}
            tabIndex={tab === tabDef.id ? 0 : -1}
            onClick={() => setTab(tabDef.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            type="button"
          >
            {t(tabDef.label)}
          </button>
        ))}
      </InstrumentTabs>
      <Suspense fallback={<ChartFallback />}>
        <div role="tabpanel" id="viz-panel-orbits" aria-labelledby="viz-tab-orbits" hidden={tab !== "orbits"} tabIndex={0}>
          <h2 className="sr-only">{t("Dráhy")}</h2>
          {tab === "orbits" && <div className="flex flex-col gap-6"><OrbitPanel /><OrbitSimulator /></div>}
        </div>
        <div role="tabpanel" id="viz-panel-hr" aria-labelledby="viz-tab-hr" hidden={tab !== "hr"} tabIndex={0}>
          <h2 className="sr-only">{t("HR diagram")}</h2>
          {tab === "hr" && <HrDiagram />}
        </div>
        <div role="tabpanel" id="viz-panel-lc" aria-labelledby="viz-tab-lc" hidden={tab !== "lc"} tabIndex={0}>
          <h2 className="sr-only">{t("Světelné křivky")}</h2>
          {tab === "lc" && <LightCurveAnalyzer />}
        </div>
        <div role="tabpanel" id="viz-panel-spec" aria-labelledby="viz-tab-spec" hidden={tab !== "spec"} tabIndex={0}>
          <h2 className="sr-only">{t("Spektrum")}</h2>
          {tab === "spec" && <SpectrumExplorer />}
        </div>
        <div role="tabpanel" id="viz-panel-cosmo" aria-labelledby="viz-tab-cosmo" hidden={tab !== "cosmo"} tabIndex={0}>
          <h2 className="sr-only">{t("Kosmologie")}</h2>
          {tab === "cosmo" && <CosmologyGraph />}
        </div>
        <div role="tabpanel" id="viz-panel-studio" aria-labelledby="viz-tab-studio" hidden={tab !== "studio"} tabIndex={0}>
          <h2 className="sr-only">{t("Studio")}</h2>
          {tab === "studio" && <StudioTab />}
        </div>
      </Suspense>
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
