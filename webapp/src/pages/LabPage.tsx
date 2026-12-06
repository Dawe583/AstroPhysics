import { Suspense, lazy, useState } from "react";
import { Atom, ArrowsLeftRight, Calculator, MoonStars, ChartLine } from "@/lib/icons";
import { NeuCard } from "@/components/ui/NeuCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import ConstantsPanel from "@/components/lab/ConstantsPanel";
import UnitConverter from "@/components/lab/UnitConverter";
import { Skeleton } from "@/components/ui/Skeleton";
import { MathFormula } from "@/components/ui/MathFormula";
const BlackbodyChart = lazy(() => import("@/components/lab/BlackbodyChart"));
import { NightPlannerPanel } from "@/components/surge/NightPlannerPanel";
import { EphemerisPanel } from "@/components/surge/EphemerisPanel";
import { SatellitePanel } from "@/components/surge/SatellitePanel";
import { SnrCalculator } from "@/components/surge/SnrCalculator";
import { SpectralLinesPanel } from "@/components/surge/SpectralLinesPanel";
const LightcurveLab = lazy(() => import("@/components/surge/LightcurveLab").then((m) => ({ default: m.LightcurveLab })));
import { KeplerCalc, EscapeCalc, RedshiftCalc, DistModCalc, EddingtonCalc, RocheCalc, WienCalc, KeplerEquationCalc, PlanckSynodicCalc } from "@/components/lab/Calculators";
import WorkbenchCalcs from "@/components/lab/WorkbenchCalcs";
import { cn } from "@/lib/cn";

type Tab = "konstanty" | "prevodnik" | "kalkulacky" | "workbench" | "pozorovani" | "analyza" | "spektrum";

const TABS: { id: Tab; label: string; icon: typeof Atom }[] = [
  { id: "konstanty", label: "Konstanty", icon: Atom },
  { id: "prevodnik", label: "Převodník", icon: ArrowsLeftRight },
  { id: "kalkulacky", label: "Kalkulačky", icon: Calculator },
  { id: "workbench", label: "Workbench", icon: Calculator },
  { id: "pozorovani", label: "Pozorování", icon: MoonStars },
  { id: "analyza", label: "Analýza dat", icon: ChartLine },
  { id: "spektrum", label: "Černé těleso", icon: Atom },
];

export default function LabPage() {
  const [tab, setTab] = useState<Tab>("kalkulacky");
  return (
    <div className="page-stack">
      <SectionHeader level={1}
        title="Laboratoř"
        sub="Denní nástroje astrofyzika — konstanty, převody jednotek, orbitální a kosmologické kalkulačky, Planckův zákon."
      />
      <div className="flex gap-2 flex-wrap" role="tablist" aria-label="Sekce laboratoře">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id} role="tab" aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn("nm-btn px-4 py-2 text-sm font-semibold flex items-center gap-2",
                active && "nm-inset text-[var(--nm-accent)] ring-1 ring-[color-mix(in_srgb,var(--nm-accent)_28%,transparent)]")}
            >
              <Icon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "konstanty" && (
        <NeuCard className="p-5"><ConstantsPanel /></NeuCard>
      )}
      {tab === "prevodnik" && (
        <NeuCard className="p-5"><UnitConverter /></NeuCard>
      )}
      {tab === "kalkulacky" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <KeplerCalc />
          <KeplerEquationCalc />
          <PlanckSynodicCalc />
          <EscapeCalc />
          <RedshiftCalc />
          <DistModCalc />
          <EddingtonCalc />
          <RocheCalc />
          <WienCalc />
        </div>
      )}
      {tab === "workbench" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <WorkbenchCalcs />
        </div>
      )}
      {tab === "pozorovani" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <NightPlannerPanel />
          <EphemerisPanel />
          <SatellitePanel />
          <SnrCalculator />
        </div>
      )}
      {tab === "analyza" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <SpectralLinesPanel />
          <Suspense fallback={<Skeleton className="h-64 w-full" />}><LightcurveLab /></Suspense>
        </div>
      )}
      {tab === "spektrum" && (
        <NeuCard className="p-5 flex flex-col gap-3">
          <h3 className="display font-bold text-base">Planckovo záření černého tělesa</h3>
          <MathFormula
            tex="B(\lambda,T)=\frac{2hc^2}{\lambda^5}\frac{1}{e^{hc/(\lambda kT)}-1}"
            display
            className="text-xs"
            label="Planckův zákon černého tělesa"
          />
          <p className="text-xs text-[var(--nm-muted)]">Posuvníkem měň teplotu 500–40 000 K. Vhodné pro odhad barvy hvězd i prachového kontinua; CMB (2,725 K) leží pod rozsahem posuvníku.</p>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}><BlackbodyChart /></Suspense>
        </NeuCard>
      )}
    </div>
  );
}