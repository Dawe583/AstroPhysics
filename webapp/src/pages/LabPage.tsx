import {Fits} from "@/components/lab/Fits";
import { Trend } from "@/components/lab/Trend";
import { Link } from "react-router-dom";
import { Suspense, lazy, type KeyboardEvent as ReactKeyboardEvent } from "react";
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
const TessTrend = lazy(()=>import("@/components/lab/TessTrend"));
const LightcurveLab = lazy(() => import("@/components/surge/LightcurveLab").then((m) => ({ default: m.LightcurveLab })));
import { KeplerCalc, EscapeCalc, RedshiftCalc, DistModCalc, EddingtonCalc, RocheCalc, WienCalc, KeplerEquationCalc, PlanckSynodicCalc } from "@/components/lab/Calculators";
import WorkbenchCalcs from "@/components/lab/WorkbenchCalcs";
import { useSearchParams } from "react-router-dom";
import { InstrumentTabs } from "@/components/ui/InstrumentTabs";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import "@/styles/laboratory.css";
const SurfaceLab = lazy(() => import("@/components/lab/SurfaceLab"));
import { useI18n } from "@/lib/i18n/store";

type Tab = "star" | "konstanty" | "prevodnik" | "kalkulacky" | "workbench" | "pozorovani" | "analyza" | "spektrum";

const TABS: { id: Tab; label: string; icon: typeof Atom }[] = [
  { id: "kalkulacky", label: "Kalkulačky", icon: Calculator },
  { id: "star", label: "Neutronová hvězda", icon: AtlasIcon.scope },
  { id: "konstanty", label: "Konstanty", icon: Atom },
  { id: "prevodnik", label: "Převodník", icon: ArrowsLeftRight },
  { id: "workbench", label: "Workbench", icon: Calculator },
  { id: "pozorovani", label: "Pozorování", icon: MoonStars },
  { id: "analyza", label: "Analýza dat", icon: ChartLine },
  { id: "spektrum", label: "Černé těleso", icon: Atom },
];

export default function LabPage() {
  const { t, language } = useI18n();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find(item => item.id === params.get("tab"))?.id ?? "kalkulacky";
  const setTab = (next: Tab) => {
    const updated = new URLSearchParams(params);
    if (next === "kalkulacky") updated.delete("tab");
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
    document.getElementById(`lab-tab-${next.id}`)?.focus();
  };
  return (
    <div className="instrument-page">
      <SectionHeader level={1} title={t("Laboratoř")} />
      <Link className="atlas-action" to="/materials?group=1">{language==="en"?"Equation library":"Knihovna vzorců"} →</Link>
      <InstrumentTabs label={t("Sekce laboratoře")} active={tab}>
        {TABS.map((tabDef, idx) => {
          const Icon = tabDef.icon;
          const active = tab === tabDef.id;
          return (
            <button
              key={tabDef.id} id={`lab-tab-${tabDef.id}`} role="tab" aria-selected={active} aria-controls={`lab-panel-${tabDef.id}`} tabIndex={active ? 0 : -1}
              onClick={() => setTab(tabDef.id)} onKeyDown={(e) => onTabKey(e, idx)}
            >
              <Icon size={17} aria-hidden="true" /> {tabDef.id === "star" && language === "en" ? "Neutron star" : t(tabDef.label)}
            </button>
          );
        })}
      </InstrumentTabs>

      <div role="tabpanel" id="lab-panel-star" aria-labelledby="lab-tab-star" hidden={tab !== "star"} tabIndex={0}>
        {tab === "star" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání…")} />}>
            <SurfaceLab />
          </Suspense>
        )}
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
        <div className="calc-grid content-grid">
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
          {/^[012]$/.test(params.get("tess")??"")?<Suspense fallback="…"><TessTrend index={Number(params.get("tess"))} en={language==="en"}/></Suspense>:<Trend en={language==="en"}/>}
          <Fits en={language==="en"}/>
          <SpectralLinesPanel />
          <Suspense fallback={<Skeleton className="h-64 w-full" />}><LightcurveLab /></Suspense>
        </div>
      )}
      </div>
      <div role="tabpanel" id="lab-panel-spektrum" aria-labelledby="lab-tab-spektrum" hidden={tab !== "spektrum"} tabIndex={0}>
        <h2 className="sr-only">{t("Černé těleso")}</h2>
        {tab === "spektrum" && (
        <NeuCard className="lab-blackbody">
          <h3>{t("Planckovo záření černého tělesa")}</h3>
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
