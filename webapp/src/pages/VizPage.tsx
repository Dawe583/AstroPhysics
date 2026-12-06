import { Suspense, lazy, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPreset, defaultRaw, mappedParams, type ParamMap } from "@/lib/studio/presets";
import { cn } from "@/lib/cn";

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
      <Suspense fallback={<ChartFallback />}>
        {tab === "orbits" && <div className="flex flex-col gap-6"><OrbitPanel /><OrbitSimulator /></div>}
        {tab === "hr" && <HrDiagram />}
        {tab === "lc" && <LightCurveAnalyzer />}
        {tab === "spec" && <SpectrumExplorer />}
        {tab === "cosmo" && <CosmologyGraph />}
        {tab === "studio" && <StudioTab />}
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
