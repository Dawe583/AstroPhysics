import { useState } from "react";
import { TelemetryKpi } from "@/components/atlas/TelemetryKpi";
import { SegmentedTabs } from "@/components/atlas/SegmentedTabs";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { evaporationYears, hawkingKelvin, illustrativeBounceYears, MASS_SCALES } from "@/lib/astro/kerrGeometry";
import { useI18n } from "@/lib/i18n/store";

function formatYears(value: number): { display: number; digits: number; caption: string } {
  const safe = Math.max(value, Number.MIN_VALUE);
  return { display: Math.log10(safe), digits: 2, caption: value.toExponential(3) + " yr" };
}

export function EvaporationLab() {
  const { t, language } = useI18n();
  const [scaleId, setScaleId] = useState<(typeof MASS_SCALES)[number]["id"]>("solar");
  const scale = MASS_SCALES.find((item) => item.id === scaleId) ?? MASS_SCALES[3];
  const hawking = evaporationYears(scale.massSolar);
  const bounce = illustrativeBounceYears(scale.massSolar);
  const temp = hawkingKelvin(scale.massSolar);
  const h = formatYears(hawking);
  const b = formatYears(bounce);

  return (
    <div>
      <SegmentedTabs
        layoutId="mass-scale"
        label={t("Měřítko hmotnosti")}
        active={scaleId}
        onChange={(id) => setScaleId(id as typeof scaleId)}
        tabs={MASS_SCALES.map((item) => ({ id: item.id, label: language === "en" ? item.labelEn : item.labelCs }))}
      />
      <div className="science-kpis">
        <TelemetryKpi label={t("Hawkingovo vypařování")} value={h.display} digits={h.digits} unit="log10 yr" icon={AtlasIcon.accretion} caption={h.caption} />
        <TelemetryKpi label={t("Ilustrační odraz")} value={b.display} digits={b.digits} unit="log10 yr" icon={AtlasIcon.whiteHole} caption={b.caption} />
        <TelemetryKpi label={t("Teplota Hawking")} value={Math.log10(Math.max(temp, Number.MIN_VALUE))} digits={2} unit="log10 K" icon={AtlasIcon.accretion} caption={temp.toExponential(3) + " K"} />
      </div>
      <p className="science-note">{t("Hawkingův čas t ∝ M³ je semiklasický. Odraz τ = t_P (M/m_P)² je kreslená škála, ne měření.")}</p>
    </div>
  );
}
