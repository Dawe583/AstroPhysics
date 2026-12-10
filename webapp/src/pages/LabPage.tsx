import { Suspense, lazy, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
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
import { useI18n } from "@/lib/i18n/store";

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
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("kalkulacky");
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
    document.getElementById(`lab-tab-${next.id}`)?.focus();
  };
  return (
    <div className="page-stack">
      <SectionHeader level={1}
        title={t("Laboratoř")}
        sub={t("Denní nástroje astrofyzika — konstanty, převody jednotek, orbitální a kosmologické kalkulačky, Planckův zákon.")}
      />
      <div className="flex gap-2 flex-wrap" role="tablist" aria-label={t("Sekce laboratoře")}>
        {TABS.map((tabDef, idx) => {
          const Icon = tabDef.icon;
          const active = tab === tabDef.id;
          return (
            <button
              key={tabDef.id} id={`lab-tab-${tabDef.id}`} role="tab" aria-selected={active} aria-controls={`lab-panel-${tabDef.id}`} tabIndex={active ? 0 : -1}
              onClick={() => setTab(tabDef.id)} onKeyDown={(e) => onTabKey(e, idx)}
              className={cn("nm-btn px-4 py-2 text-sm font-semibold flex items-center gap-2",
                active && "nm-inset text-[var(--nm-accent)] ring-1 ring-[color-mix(in_srgb,var(--nm-accent)_28%,transparent)]")}
            >
              <Icon size={16} aria-hidden="true" /> {t(tabDef.label)}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="lab-panel-konstanty" aria-labelledby="lab-tab-konstanty" hidden={tab !== "konstanty"} tabIndex={0}>
        <h2 className="sr-only">{t("Konstanty")}</h2>
        {tab === "konstanty" && (
        <NeuCard className="p-5"><ConstantsPanel /></NeuCard>
      )}
      </div>
      <div role="tabpanel" id="lab-panel-prevodnik" aria-labelledby="lab-tab-prevodnik" hidden={tab !== "prevodnik"} tabIndex={0}>
        <h2 className="sr-only">{t("Převodník")}</h2>
        {tab === "prevodnik" && (
        <NeuCard className="p-5"><UnitConverter /></NeuCard>
      )}
      </div>
      <div role="tabpanel" id="lab-panel-kalkulacky" aria-labelledby="lab-tab-kalkulacky" hidden={tab !== "kalkulacky"} tabIndex={0}>
        <h2 className="sr-only">{t("Kalkulačky")}</h2>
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
      </div>
      <div role="tabpanel" id="lab-panel-workbench" aria-labelledby="lab-tab-workbench" hidden={tab !== "workbench"} tabIndex={0}>
        <h2 className="sr-only">{t("Workbench")}</h2>
        {tab === "workbench" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <WorkbenchCalcs />
        </div>
      )}
      </div>
      <div role="tabpanel" id="lab-panel-pozorovani" aria-labelledby="lab-tab-pozorovani" hidden={tab !== "pozorovani"} tabIndex={0}>
        <h2 className="sr-only">{t("Pozorování")}</h2>
        {tab === "pozorovani" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <NightPlannerPanel />
          <EphemerisPanel />
          <SatellitePanel />
          <SnrCalculator />
        </div>
      )}
      </div>
      <div role="tabpanel" id="lab-panel-analyza" aria-labelledby="lab-tab-analyza" hidden={tab !== "analyza"} tabIndex={0}>
        <h2 className="sr-only">{t("Analýza dat")}</h2>
        {tab === "analyza" && (
        <div className="content-grid grid grid-cols-1 gap-4 md:grid-cols-2">
          <SpectralLinesPanel />
          <Suspense fallback={<Skeleton className="h-64 w-full" />}><LightcurveLab /></Suspense>
        </div>
      )}
      </div>
      <div role="tabpanel" id="lab-panel-spektrum" aria-labelledby="lab-tab-spektrum" hidden={tab !== "spektrum"} tabIndex={0}>
        <h2 className="sr-only">{t("Černé těleso")}</h2>
        {tab === "spektrum" && (
        <NeuCard className="p-5 flex flex-col gap-3">
          <h3 className="display font-bold text-base">{t("Planckovo záření černého tělesa")}</h3>
          <MathFormula
            tex="B(\lambda,T)=\frac{2hc^2}{\lambda^5}\frac{1}{e^{hc/(\lambda kT)}-1}"
            display
            className="text-xs"
            label={t("Planckův zákon černého tělesa")}
          />
          <p className="text-xs text-[var(--nm-muted)]">{t("Posuvníkem měň teplotu 500–40 000\u00A0K. Vhodné pro odhad barvy hvězd i prachového kontinua; CMB (2,725\u00A0K) leží pod rozsahem posuvníku.")}</p>
          <Suspense fallback={<Skeleton className="h-64 w-full" />}><BlackbodyChart /></Suspense>
        </NeuCard>
      )}
      </div>
    </div>
  );
}
