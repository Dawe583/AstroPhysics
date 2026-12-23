import { useMemo, useState } from "react";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { TelemetryKpi } from "@/components/atlas/TelemetryKpi";
import { SegmentedTabs } from "@/components/atlas/SegmentedTabs";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import {
  COMPACT_PRESETS,
  ergosphereOverM,
  gravitationalRadiusM,
  kerrIscoOverM,
  outerHorizonOverM,
  photonOrbitOverM,
  schwarzschildShadowUas,
} from "@/lib/astro/kerrGeometry";
import { useI18n } from "@/lib/i18n/store";

export function GeometryLab() {
  const { t } = useI18n();
  const [presetId, setPresetId] = useState("m87");
  const [spin, setSpin] = useState(0.5);
  const preset = COMPACT_PRESETS.find((item) => item.id === presetId) ?? COMPACT_PRESETS[0];
  const gmKm = gravitationalRadiusM(preset.massSolar) / 1000;
  const horizon = outerHorizonOverM(spin) * gmKm;
  const ergo = ergosphereOverM(spin) * gmKm;
  const isco = kerrIscoOverM(spin) * gmKm;
  const photon = photonOrbitOverM(spin) * gmKm;
  const shadow = useMemo(() => schwarzschildShadowUas(preset.massSolar, preset.distancePc), [preset]);
  const scale = 70 / Math.max(isco, 1);

  return (
    <div>
      <SegmentedTabs
        layoutId="compact-preset"
        label={t("Srovnání EHT")}
        active={presetId}
        onChange={setPresetId}
        tabs={COMPACT_PRESETS.map((item) => ({ id: item.id, label: item.name }))}
      />
      <div className="science-lab-grid">
        <div className="science-stage">
          <svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label={t("Geometrie prostoročasu")}>
            <circle cx="110" cy="110" r={isco * scale} fill="none" stroke="var(--nm-blue)" strokeDasharray="4 3" />
            <circle cx="110" cy="110" r={ergo * scale} fill="none" stroke="var(--nm-orange)" />
            <circle cx="110" cy="110" r={photon * scale} fill="none" stroke="var(--trace)" />
            <circle cx="110" cy="110" r={Math.max(horizon * scale, 4)} fill="var(--nm-text)" />
          </svg>
        </div>
        <div className="science-controls">
          <label>{t("Spin a*")} ({spin.toFixed(3)})
            <EtchedRange min={0} max={0.998} step={0.001} value={spin} onChange={(event) => setSpin(Number(event.target.value))} />
          </label>
          <div className="science-kpis">
            <TelemetryKpi label={t("Vnější horizont r+")} value={horizon} unit="km" digits={2} icon={AtlasIcon.accretion} />
            <TelemetryKpi label={t("Ergosféra (rovník)")} value={ergo} unit="km" digits={2} icon={AtlasIcon.accretion} />
            <TelemetryKpi label={t("ISCO")} value={isco} unit="km" digits={2} icon={AtlasIcon.accretion} />
            <TelemetryKpi label={t("Fotonová orbita")} value={photon} unit="km" digits={2} icon={AtlasIcon.accretion} />
            <TelemetryKpi label={t("Modelový průměr stínu")} value={shadow} unit={t("μas")} digits={2} icon={AtlasIcon.interferometer} />
            {preset.publishedRingUas != null && (
              <TelemetryKpi label={t("Publikovaný průměr prstence")} value={preset.publishedRingUas} unit={t("μas")} digits={1} icon={AtlasIcon.interferometer} />
            )}
          </div>
          {preset.publishedRingNote && <p className="science-note">{preset.publishedRingNote}</p>}
          <p className="science-note">{t("EHT měří jasný prstenec, ne přesně kritickou křivku. Srovnání je řádové.")}</p>
        </div>
      </div>
    </div>
  );
}
