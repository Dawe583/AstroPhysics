import { Suspense, lazy, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPreset, defaultRaw, mappedParams, type ParamMap } from "@/lib/studio/presets";
import { Atom, Flask, Globe, Planet, Star, Waveform } from "@/lib/icons";
import { cn } from "@/lib/cn";

const OrbitSimulator = lazy(() => import("@/components/viz/OrbitSimulator"));
const HrDiagram = lazy(() => import("@/components/viz/HrDiagram"));
const LightCurveAnalyzer = lazy(() => import("@/components/viz/LightCurveAnalyzer"));
const SpectrumExplorer = lazy(() => import("@/components/viz/SpectrumExplorer"));
const CosmologyGraph = lazy(() => import("@/components/viz/CosmologyGraph"));
const StudioPanel = lazy(() => import("@/components/viz/StudioPanel"));
const StudioCharts = lazy(() => import("@/components/viz/StudioCharts"));

const TABS = [
  { id: "orbits", label: "Dráhy", icon: Planet },
  { id: "hr", label: "HR diagram", icon: Star },
  { id: "lc", label: "Světelné křivky", icon: Waveform },
  { id: "spec", label: "Spektrum", icon: Atom },
  { id: "cosmo", label: "Kosmologie", icon: Globe },
  { id: "studio", label: "Studio", icon: Flask },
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
    <div className="viz-lab">
      <section className="viz-hero" aria-labelledby="viz-title">
        <div className="viz-hero__halo" aria-hidden="true" />
        <p className="viz-hero__eyebrow mono">interactive physics engine · local computation</p>
        <div className="viz-hero__row">
          <div>
            <h1 id="viz-title" className="display viz-hero__title">Vizualizační laboratoř</h1>
            <p className="viz-hero__sub">Interaktivní experimenty: dráhy, HR diagram, tranzity, spektra a expanze vesmíru.</p>
          </div>
          <div className="viz-hero__stats" aria-label="Dostupné moduly">
            <strong className="tnum">6</strong>
            <span>experimentálních modulů</span>
          </div>
        </div>
      </section>

      <div className="viz-tabs" role="tablist" aria-label="Vizualizace">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn("viz-tab", active && "viz-tab--active")}
            >
              <Icon size={17} weight={active ? "bold" : "regular"} aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      <section className="viz-stage" aria-live="polite">
        <Suspense fallback={<ChartFallback />}>
          {tab === "orbits" && <OrbitSimulator />}
          {tab === "hr" && <HrDiagram />}
          {tab === "lc" && <LightCurveAnalyzer />}
          {tab === "spec" && <SpectrumExplorer />}
          {tab === "cosmo" && <CosmologyGraph />}
          {tab === "studio" && <StudioTab />}
        </Suspense>
      </section>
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
