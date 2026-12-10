import { Suspense, lazy, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPreset, defaultRaw, mappedParams, type ParamMap } from "@/lib/studio/presets";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/store";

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
  return (
    <div className="flex flex-col gap-2" role="status" aria-label="Načítání grafu">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function VizPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabId>("orbits");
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
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="display text-2xl font-bold">{t("Vizualizační laboratoř")}</h1>
        <p className="text-sm text-[var(--nm-muted)]">Interaktivní experimenty: dráhy, HR diagram, tranzity, spektra a expanze vesmíru.</p>
      </div>
      <div className="flex gap-2 flex-wrap" role="tablist" aria-label="Vizualizace">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            id={`viz-tab-${t.id}`}
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`viz-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn("nm-btn px-4 py-2 text-sm", tab === t.id && "nm-inset font-bold")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <Suspense fallback={<ChartFallback />}>
        <div role="tabpanel" id="viz-panel-orbits" aria-labelledby="viz-tab-orbits" hidden={tab !== "orbits"} tabIndex={0}>
          {tab === "orbits" && <div className="flex flex-col gap-6"><OrbitPanel /><OrbitSimulator /></div>}
        </div>
        <div role="tabpanel" id="viz-panel-hr" aria-labelledby="viz-tab-hr" hidden={tab !== "hr"} tabIndex={0}>
          {tab === "hr" && <HrDiagram />}
        </div>
        <div role="tabpanel" id="viz-panel-lc" aria-labelledby="viz-tab-lc" hidden={tab !== "lc"} tabIndex={0}>
          {tab === "lc" && <LightCurveAnalyzer />}
        </div>
        <div role="tabpanel" id="viz-panel-spec" aria-labelledby="viz-tab-spec" hidden={tab !== "spec"} tabIndex={0}>
          {tab === "spec" && <SpectrumExplorer />}
        </div>
        <div role="tabpanel" id="viz-panel-cosmo" aria-labelledby="viz-tab-cosmo" hidden={tab !== "cosmo"} tabIndex={0}>
          {tab === "cosmo" && <CosmologyGraph />}
        </div>
        <div role="tabpanel" id="viz-panel-studio" aria-labelledby="viz-tab-studio" hidden={tab !== "studio"} tabIndex={0}>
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
