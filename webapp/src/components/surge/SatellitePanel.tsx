import { OrbitTrack } from "./OrbitTrack";
import { memo, useState } from "react";
import { NeuCard } from "@/components/ui";
import { ISS_PRESET, EXTRA_PRESETS, orbitalPeriodMin, orbitalVelocityKmS, orbitsPerDay } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

const ALL = [ISS_PRESET, ...EXTRA_PRESETS];

function SatellitePanelInner() {
  const { t,language } = useI18n();
  const [idx, setIdx] = useState(0);
  const sat = ALL[idx];
  const period = orbitalPeriodMin(sat.altitudeKm);
  const vel = orbitalVelocityKmS(sat.altitudeKm);
  const perDay = orbitsPerDay(sat.altitudeKm);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("DRUŽICE LITE")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("Družice: model kruhové dráhy")}</h2>
      <label className="mt-3 block max-w-sm text-sm">{t("Družice")}<select className="nm-inset mt-1 w-full rounded-xl px-3 py-2" value={idx} onChange={(e) => setIdx(Number(e.target.value))}>{ALL.map((s, i) => <option key={s.noradId} value={i}>{s.name} (NORAD {s.noradId})</option>)}</select></label>
      <OrbitTrack id={sat.noradId} key={sat.noradId} en={language==="en"}/>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4 text-sm">
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">{t("Doba oběhu")}</p><p className="text-lg font-extrabold">{period.toFixed(1)}&nbsp;min</p></div>
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">{t("Rychlost")}</p><p className="text-lg font-extrabold">{vel.toFixed(2)}&nbsp;km/s</p></div>
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">{t("Oběhů / den")}</p><p className="text-lg font-extrabold">{perDay.toFixed(1)}</p></div>
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">{t("Sklon dráhy")}</p><p className="text-lg font-extrabold">{sat.inclinationDeg.toFixed(1)}°</p></div>
      </div>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">{language==="en"?"The plot uses orbital elements, not direct telemetry. The four tiles use a circular approximation. Visibility depends on location and illumination.":"Graf vychází z orbitálních prvků. Čtyři dlaždice používají zjednodušenou kruhovou dráhu. Viditelnost závisí na poloze a osvětlení."}</p>
    </NeuCard>
  );

}

export const SatellitePanel = memo(SatellitePanelInner);
